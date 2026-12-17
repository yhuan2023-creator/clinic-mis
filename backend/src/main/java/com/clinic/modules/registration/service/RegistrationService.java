package com.clinic.modules.registration.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.clinic.common.api.PageResult;
import com.clinic.common.audit.Audit;
import com.clinic.common.exception.BizException;
import com.clinic.common.util.SecurityUtils;
import com.clinic.crypto.CryptoService;
import com.clinic.crypto.MaskUtil;
import com.clinic.modules.common.Views;
import com.clinic.modules.patient.entity.Patient;
import com.clinic.modules.patient.mapper.PatientMapper;
import com.clinic.modules.registration.dto.RegistrationDtos;
import com.clinic.modules.registration.entity.Registration;
import com.clinic.modules.registration.mapper.RegistrationMapper;
import com.clinic.modules.system.entity.Department;
import com.clinic.modules.system.entity.SysUser;
import com.clinic.modules.system.mapper.DepartmentMapper;
import com.clinic.modules.system.mapper.SysUserMapper;
import com.clinic.modules.system.service.ConfigService;
import com.clinic.modules.triage.entity.TriageRecord;
import com.clinic.modules.triage.mapper.TriageRecordMapper;
import com.clinic.security.LoginUser;
import com.clinic.seq.BizNoService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Period;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class RegistrationService {

    private final RegistrationMapper mapper;
    private final PatientMapper patientMapper;
    private final DepartmentMapper departmentMapper;
    private final SysUserMapper userMapper;
    private final TriageRecordMapper triageMapper;
    private final CryptoService crypto;
    private final ConfigService configService;
    private final BizNoService bizNoService;

    public RegistrationService(RegistrationMapper mapper, PatientMapper patientMapper,
                               DepartmentMapper departmentMapper, SysUserMapper userMapper,
                               TriageRecordMapper triageMapper, CryptoService crypto,
                               ConfigService configService, BizNoService bizNoService) {
        this.mapper = mapper;
        this.patientMapper = patientMapper;
        this.departmentMapper = departmentMapper;
        this.userMapper = userMapper;
        this.triageMapper = triageMapper;
        this.crypto = crypto;
        this.configService = configService;
        this.bizNoService = bizNoService;
    }

    public PageResult<Views.Registration> page(int page, int size, LocalDate date, Long deptId,
                                               String status, Long doctorId, String keyword) {
        LocalDate visitDate = date == null ? LocalDate.now() : date;
        LambdaQueryWrapper<Registration> wrapper = new LambdaQueryWrapper<Registration>()
                .eq(Registration::getVisitDate, visitDate)
                .orderByAsc(Registration::getQueueNo)
                .orderByDesc(Registration::getCreatedAt);
        if (deptId != null) {
            wrapper.eq(Registration::getDeptId, deptId);
        }
        if (StringUtils.hasText(status)) {
            wrapper.eq(Registration::getStatus, status);
        }
        if (doctorId != null) {
            wrapper.eq(Registration::getDoctorId, doctorId);
        }
        LoginUser user = SecurityUtils.current();
        if ("DEPT".equals(user.getDataScope()) && user.getDeptId() != null) {
            wrapper.eq(Registration::getDeptId, user.getDeptId());
        }
        if (StringUtils.hasText(keyword)) {
            String key = keyword.trim();
            String hash = crypto.blindIndex(key);
            List<Long> patientIds = patientMapper.selectList(new LambdaQueryWrapper<Patient>()
                            .select(Patient::getId)
                            .like(Patient::getName, key)
                            .or().eq(Patient::getPatientNo, key)
                            .or().eq(Patient::getPhoneHash, hash)
                            .or().eq(Patient::getIdCardHash, hash))
                    .stream().map(Patient::getId).toList();
            wrapper.and(w -> {
                w.like(Registration::getRegNo, key);
                if (!patientIds.isEmpty()) {
                    w.or().in(Registration::getPatientId, patientIds);
                }
            });
        }
        Page<Registration> result = mapper.selectPage(new Page<>(page, size), wrapper);
        return PageResult.of(toViews(result.getRecords()), result.getTotal(), page, size);
    }

    public List<Views.Registration> queue(Long deptId) {
        LocalDate today = LocalDate.now();
        LambdaQueryWrapper<Registration> wrapper = new LambdaQueryWrapper<Registration>()
                .eq(Registration::getVisitDate, today)
                .in(Registration::getStatus, List.of("WAITING", "IN_TREATMENT"))
                .orderByAsc(Registration::getQueueNo);
        if (deptId != null) {
            wrapper.eq(Registration::getDeptId, deptId);
        }
        LoginUser user = SecurityUtils.current();
        if ("DEPT".equals(user.getDataScope()) && user.getDeptId() != null) {
            wrapper.eq(Registration::getDeptId, user.getDeptId());
        }
        return toViews(mapper.selectList(wrapper));
    }

    public Registration getRequired(Long id) {
        Registration registration = mapper.selectById(id);
        if (registration == null) {
            throw new BizException(404, "挂号记录不存在");
        }
        return registration;
    }

    public Views.Registration view(Long id) {
        return toViews(List.of(getRequired(id))).get(0);
    }

    @Transactional
    @Audit(action = "REGISTRATION_CREATE", module = "registration", bizType = "REGISTRATION")
    public Views.Registration create(RegistrationDtos.CreateReq req) {
        Patient patient = patientMapper.selectById(req.patientId());
        if (patient == null || patient.getStatus() == null || patient.getStatus() != 1) {
            throw new BizException(404, "患者不存在，请先建档");
        }
        Department dept = departmentMapper.selectById(req.deptId());
        if (dept == null || dept.getStatus() == null || dept.getStatus() != 1) {
            throw new BizException(404, "科室不存在或已停用");
        }
        LocalDate today = LocalDate.now();
        long waiting = mapper.selectCount(new LambdaQueryWrapper<Registration>()
                .eq(Registration::getVisitDate, today)
                .eq(Registration::getDeptId, req.deptId())
                .ne(Registration::getStatus, "CANCELLED"));

        String feeKey = "EXPERT".equals(req.visitType()) ? "registration.fee.expert" : "registration.fee";
        BigDecimal fee = new BigDecimal(configService.get(feeKey, "10.00"));

        Registration registration = new Registration();
        registration.setRegNo(bizNoService.next("R"));
        registration.setPatientId(req.patientId());
        registration.setDeptId(req.deptId());
        registration.setDoctorId(req.doctorId());
        registration.setVisitType(req.visitType());
        registration.setVisitDate(today);
        registration.setQueueNo((int) waiting + 1);
        registration.setStatus("WAITING");
        registration.setRegFee(fee);
        registration.setRegPaid(1);
        registration.setRegRefunded(0);
        registration.setChiefComplaint(req.chiefComplaint());
        registration.setCreatedBy(SecurityUtils.userId());
        mapper.insert(registration);
        return toViews(List.of(registration)).get(0);
    }

    @Transactional
    @Audit(action = "REGISTRATION_START", module = "registration", bizType = "REGISTRATION")
    public Views.Registration start(Long id) {
        Registration registration = getRequired(id);
        if (!"WAITING".equals(registration.getStatus())) {
            throw new BizException("只有候诊患者可以开始接诊");
        }
        LoginUser user = SecurityUtils.current();
        if (registration.getDoctorId() != null && !registration.getDoctorId().equals(user.getId())
                && !user.hasRole("ADMIN")) {
            throw new BizException(403, "该患者已由其他医师接诊");
        }
        registration.setDoctorId(user.getId());
        registration.setStatus("IN_TREATMENT");
        mapper.updateById(registration);
        return toViews(List.of(registration)).get(0);
    }

    @Transactional
    @Audit(action = "REGISTRATION_CANCEL", module = "registration", bizType = "REGISTRATION")
    public Views.Registration cancel(Long id) {
        Registration registration = getRequired(id);
        if (!"WAITING".equals(registration.getStatus())) {
            throw new BizException("只有候诊状态的挂号可以退号");
        }
        registration.setStatus("CANCELLED");
        if (registration.getRegPaid() != null && registration.getRegPaid() == 1) {
            registration.setRegRefunded(1);
        }
        mapper.updateById(registration);
        return toViews(List.of(registration)).get(0);
    }

    public List<Views.Registration> toViews(List<Registration> registrations) {
        if (registrations.isEmpty()) {
            return List.of();
        }
        List<Long> patientIds = registrations.stream().map(Registration::getPatientId).distinct().toList();
        List<Long> deptIds = registrations.stream().map(Registration::getDeptId).distinct().toList();
        List<Long> doctorIds = registrations.stream().map(Registration::getDoctorId)
                .filter(java.util.Objects::nonNull).distinct().toList();
        Map<Long, Patient> patients = patientMapper.selectBatchIds(patientIds).stream()
                .collect(Collectors.toMap(Patient::getId, Function.identity()));
        Map<Long, Department> depts = departmentMapper.selectBatchIds(deptIds).stream()
                .collect(Collectors.toMap(Department::getId, Function.identity()));
        Map<Long, SysUser> doctors = doctorIds.isEmpty() ? Collections.emptyMap()
                : userMapper.selectBatchIds(doctorIds).stream()
                .collect(Collectors.toMap(SysUser::getId, Function.identity()));
        Map<Long, String> triageLevels = triageMapper.selectList(new LambdaQueryWrapper<TriageRecord>()
                        .in(TriageRecord::getRegistrationId, registrations.stream().map(Registration::getId).toList()))
                .stream().collect(Collectors.toMap(TriageRecord::getRegistrationId, TriageRecord::getTriageLevel));

        return registrations.stream().map(reg -> {
            Patient patient = patients.get(reg.getPatientId());
            Department dept = depts.get(reg.getDeptId());
            SysUser doctor = reg.getDoctorId() == null ? null : doctors.get(reg.getDoctorId());
            Integer age = patient == null || patient.getBirthDate() == null ? null
                    : Period.between(patient.getBirthDate(), LocalDate.now()).getYears();
            return new Views.Registration(reg.getId(), reg.getRegNo(), reg.getPatientId(),
                    patient == null ? null : patient.getName(), patient == null ? null : patient.getGender(),
                    age, reg.getDeptId(), dept == null ? null : dept.getName(), reg.getDoctorId(),
                    doctor == null ? null : doctor.getRealName(), reg.getVisitType(), reg.getVisitDate(),
                    reg.getQueueNo(), reg.getStatus(), reg.getRegFee(), reg.getRegPaid() != null && reg.getRegPaid() == 1,
                    reg.getChiefComplaint(), triageLevels.get(reg.getId()),
                    patient == null ? null : MaskUtil.idCard(crypto.decrypt(patient.getIdCardCipher())),
                    patient == null ? null : MaskUtil.phone(crypto.decrypt(patient.getPhoneCipher())),
                    reg.getCreatedAt());
        }).toList();
    }
}
