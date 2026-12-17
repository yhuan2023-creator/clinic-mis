package com.clinic.modules.doctor.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.clinic.common.audit.Audit;
import com.clinic.common.exception.BizException;
import com.clinic.common.util.SecurityUtils;
import com.clinic.crypto.CryptoService;
import com.clinic.modules.common.Views;
import com.clinic.modules.doctor.dto.DoctorDtos;
import com.clinic.modules.doctor.entity.Diagnosis;
import com.clinic.modules.doctor.entity.Drug;
import com.clinic.modules.doctor.entity.LabItemCatalog;
import com.clinic.modules.doctor.entity.LabOrder;
import com.clinic.modules.doctor.entity.LabOrderItem;
import com.clinic.modules.doctor.entity.LabResult;
import com.clinic.modules.doctor.entity.Prescription;
import com.clinic.modules.doctor.entity.PrescriptionItem;
import com.clinic.modules.doctor.mapper.DiagnosisMapper;
import com.clinic.modules.doctor.mapper.DrugMapper;
import com.clinic.modules.doctor.mapper.LabItemCatalogMapper;
import com.clinic.modules.doctor.mapper.LabOrderItemMapper;
import com.clinic.modules.doctor.mapper.LabOrderMapper;
import com.clinic.modules.doctor.mapper.LabResultMapper;
import com.clinic.modules.doctor.mapper.PrescriptionItemMapper;
import com.clinic.modules.doctor.mapper.PrescriptionMapper;
import com.clinic.modules.patient.entity.Patient;
import com.clinic.modules.patient.mapper.PatientMapper;
import com.clinic.modules.registration.entity.Registration;
import com.clinic.modules.registration.service.RegistrationService;
import com.clinic.modules.system.entity.SysUser;
import com.clinic.modules.system.mapper.SysUserMapper;
import com.clinic.modules.triage.entity.TriageRecord;
import com.clinic.modules.triage.mapper.TriageRecordMapper;
import com.clinic.security.LoginUser;
import com.clinic.seq.BizNoService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class DoctorService {

    private final RegistrationService registrationService;
    private final com.clinic.modules.registration.mapper.RegistrationMapper registrationMapper;
    private final PatientMapper patientMapper;
    private final SysUserMapper userMapper;
    private final TriageRecordMapper triageMapper;
    private final DiagnosisMapper diagnosisMapper;
    private final PrescriptionMapper prescriptionMapper;
    private final PrescriptionItemMapper prescriptionItemMapper;
    private final LabOrderMapper labOrderMapper;
    private final LabOrderItemMapper labOrderItemMapper;
    private final LabResultMapper labResultMapper;
    private final DrugMapper drugMapper;
    private final LabItemCatalogMapper labItemMapper;
    private final CryptoService crypto;
    private final BizNoService bizNoService;

    public DoctorService(RegistrationService registrationService,
                         com.clinic.modules.registration.mapper.RegistrationMapper registrationMapper,
                         PatientMapper patientMapper,
                         SysUserMapper userMapper, TriageRecordMapper triageMapper,
                         DiagnosisMapper diagnosisMapper, PrescriptionMapper prescriptionMapper,
                         PrescriptionItemMapper prescriptionItemMapper, LabOrderMapper labOrderMapper,
                         LabOrderItemMapper labOrderItemMapper, LabResultMapper labResultMapper,
                         DrugMapper drugMapper, LabItemCatalogMapper labItemMapper,
                         CryptoService crypto, BizNoService bizNoService) {
        this.registrationService = registrationService;
        this.registrationMapper = registrationMapper;
        this.patientMapper = patientMapper;
        this.userMapper = userMapper;
        this.triageMapper = triageMapper;
        this.diagnosisMapper = diagnosisMapper;
        this.prescriptionMapper = prescriptionMapper;
        this.prescriptionItemMapper = prescriptionItemMapper;
        this.labOrderMapper = labOrderMapper;
        this.labOrderItemMapper = labOrderItemMapper;
        this.labResultMapper = labResultMapper;
        this.drugMapper = drugMapper;
        this.labItemMapper = labItemMapper;
        this.crypto = crypto;
        this.bizNoService = bizNoService;
    }

    public List<Views.Registration> worklist() {
        return registrationService.queue(null);
    }

    public com.clinic.common.api.PageResult<Views.Registration> history(LocalDate date, int page, int size) {
        return registrationService.page(page, size, date, null, null,
                SecurityUtils.current().getId(), null);
    }

    public Views.MedicalRecord record(Long registrationId) {
        Registration registration = requireReadable(registrationId);
        List<Diagnosis> diagnoses = diagnosisMapper.selectList(new LambdaQueryWrapper<Diagnosis>()
                .eq(Diagnosis::getRegistrationId, registrationId)
                .orderByAsc(Diagnosis::getId));
        Map<Long, String> doctorNames = userNames(diagnoses.stream().map(Diagnosis::getDoctorId).toList());
        List<Views.Diagnosis> diagnosisViews = diagnoses.stream()
                .map(d -> new Views.Diagnosis(d.getId(), d.getIcdCode(), d.getIcdName(),
                        crypto.decrypt(d.getDiagnosisTextCipher()),
                        doctorNames.get(d.getDoctorId()), d.getCreatedAt()))
                .toList();

        List<Prescription> prescriptions = prescriptionMapper.selectList(new LambdaQueryWrapper<Prescription>()
                .eq(Prescription::getRegistrationId, registrationId)
                .orderByDesc(Prescription::getId));
        List<Views.Prescription> prescriptionViews = prescriptions.stream().map(this::toPrescriptionView).toList();

        List<LabOrder> labOrders = labOrderMapper.selectList(new LambdaQueryWrapper<LabOrder>()
                .eq(LabOrder::getRegistrationId, registrationId)
                .orderByDesc(LabOrder::getId));
        List<Views.LabOrder> labViews = labOrders.stream().map(this::toLabOrderView).toList();

        TriageRecord triage = triageMapper.selectOne(new LambdaQueryWrapper<TriageRecord>()
                .eq(TriageRecord::getRegistrationId, registrationId).last("LIMIT 1"));
        Views.Triage triageView = null;
        if (triage != null) {
            SysUser nurse = triage.getNurseId() == null ? null : userMapper.selectById(triage.getNurseId());
            triageView = new Views.Triage(triage.getId(), triage.getRegistrationId(), triage.getTriageLevel(),
                    triage.getChiefComplaint(), triage.getTemperature(), triage.getPulse(),
                    triage.getBreathing(), triage.getBloodPressure(),
                    nurse == null ? null : nurse.getRealName(), triage.getCreatedAt());
        }
        return new Views.MedicalRecord(registrationService.view(registrationId), diagnosisViews,
                prescriptionViews, labViews, triageView);
    }

    public Views.Registration start(Long registrationId) {
        return registrationService.start(registrationId);
    }

    @Transactional
    @Audit(action = "VISIT_FINISH", module = "doctor", bizType = "REGISTRATION")
    public Views.Registration finish(Long registrationId) {
        Registration registration = requireActive(registrationId);
        Long unpaidPrescriptions = prescriptionMapper.selectCount(new LambdaQueryWrapper<Prescription>()
                .eq(Prescription::getRegistrationId, registrationId)
                .eq(Prescription::getStatus, "UNPAID"));
        Long unpaidLabs = labOrderMapper.selectCount(new LambdaQueryWrapper<LabOrder>()
                .eq(LabOrder::getRegistrationId, registrationId)
                .eq(LabOrder::getPaid, 0)
                .ne(LabOrder::getStatus, "CANCELLED"));
        if (unpaidPrescriptions > 0 || unpaidLabs > 0) {
            throw new BizException("仍有未结算的处方或检验申请，请先到收费窗口结算");
        }
        registration.setStatus("FINISHED");
        registrationMapper.updateById(registration);
        return registrationService.view(registrationId);
    }

    @Transactional
    @Audit(action = "DIAGNOSIS_CREATE", module = "doctor", bizType = "DIAGNOSIS")
    public Views.Diagnosis addDiagnosis(Long registrationId, DoctorDtos.DiagnosisReq req) {
        Registration registration = requireActive(registrationId);
        LoginUser user = SecurityUtils.current();
        Diagnosis diagnosis = new Diagnosis();
        diagnosis.setRegistrationId(registrationId);
        diagnosis.setPatientId(registration.getPatientId());
        diagnosis.setDoctorId(user.getId());
        diagnosis.setIcdCode(trim(req.icdCode()));
        diagnosis.setIcdName(trim(req.icdName()));
        diagnosis.setDiagnosisTextCipher(crypto.encrypt(req.text().trim()));
        diagnosisMapper.insert(diagnosis);
        return new Views.Diagnosis(diagnosis.getId(), diagnosis.getIcdCode(), diagnosis.getIcdName(),
                req.text().trim(), user.getRealName(), diagnosis.getCreatedAt());
    }

    @Transactional
    @Audit(action = "PRESCRIPTION_CREATE", module = "doctor", bizType = "PRESCRIPTION")
    public Views.Prescription createPrescription(Long registrationId, DoctorDtos.PrescriptionReq req) {
        Registration registration = requireActive(registrationId);
        LoginUser user = SecurityUtils.current();

        List<Long> drugIds = req.items().stream().map(DoctorDtos.PrescriptionItemReq::drugId).distinct().toList();
        Map<Long, Drug> drugs = drugMapper.selectBatchIds(drugIds).stream()
                .collect(Collectors.toMap(Drug::getId, Function.identity()));
        if (drugs.size() != drugIds.size()) {
            throw new BizException("部分药品不存在，请刷新药品目录");
        }

        BigDecimal total = BigDecimal.ZERO;
        List<PrescriptionItem> items = new ArrayList<>();
        for (DoctorDtos.PrescriptionItemReq itemReq : req.items()) {
            Drug drug = drugs.get(itemReq.drugId());
            if (drug.getStatus() == null || drug.getStatus() != 1) {
                throw new BizException(drug.getName() + " 已停用");
            }
            BigDecimal amount = drug.getPrice().multiply(BigDecimal.valueOf(itemReq.quantity()))
                    .setScale(2, RoundingMode.HALF_UP);
            PrescriptionItem item = new PrescriptionItem();
            item.setDrugId(drug.getId());
            item.setDrugName(drug.getName());
            item.setSpec(drug.getSpec());
            item.setUnit(drug.getUnit());
            item.setPrice(drug.getPrice());
            item.setQuantity(itemReq.quantity());
            item.setAmount(amount);
            item.setUsageText(trim(itemReq.usageText()));
            item.setDosage(trim(itemReq.dosage()));
            item.setDays(itemReq.days());
            items.add(item);
            total = total.add(amount);
        }

        Prescription prescription = new Prescription();
        prescription.setPrescriptionNo(bizNoService.next("CF"));
        prescription.setRegistrationId(registrationId);
        prescription.setPatientId(registration.getPatientId());
        prescription.setDoctorId(user.getId());
        prescription.setPrescriptionType(req.type());
        prescription.setStatus("UNPAID");
        prescription.setTotalAmount(total);
        prescription.setInsuranceAmount(BigDecimal.ZERO);
        prescription.setSelfAmount(BigDecimal.ZERO);
        prescription.setRemarkCipher(crypto.encrypt(trim(req.remark())));
        prescriptionMapper.insert(prescription);

        for (PrescriptionItem item : items) {
            item.setPrescriptionId(prescription.getId());
            prescriptionItemMapper.insert(item);
        }
        return toPrescriptionView(prescription);
    }

    @Transactional
    @Audit(action = "PRESCRIPTION_CANCEL", module = "doctor", bizType = "PRESCRIPTION")
    public Views.Prescription cancelPrescription(Long prescriptionId) {
        Prescription prescription = prescriptionMapper.selectById(prescriptionId);
        if (prescription == null) {
            throw new BizException(404, "处方不存在");
        }
        LoginUser user = SecurityUtils.current();
        if (!user.hasRole("ADMIN") && !prescription.getDoctorId().equals(user.getId())) {
            throw new BizException(403, "只能作废自己开具的处方");
        }
        if (!"UNPAID".equals(prescription.getStatus())) {
            throw new BizException("只有未缴费的处方可以作废；已结算处方请走退费");
        }
        prescription.setStatus("CANCELLED");
        prescriptionMapper.updateById(prescription);
        return toPrescriptionView(prescription);
    }

    @Transactional
    @Audit(action = "LAB_ORDER_CREATE", module = "doctor", bizType = "LAB_ORDER")
    public Views.LabOrder createLabOrder(Long registrationId, DoctorDtos.LabOrderReq req) {
        Registration registration = requireActive(registrationId);
        LoginUser user = SecurityUtils.current();
        List<Long> ids = req.labItemIds().stream().distinct().toList();
        Map<Long, LabItemCatalog> catalog = labItemMapper.selectBatchIds(ids).stream()
                .collect(Collectors.toMap(LabItemCatalog::getId, Function.identity()));
        if (catalog.size() != ids.size()) {
            throw new BizException("部分检验项目不存在，请刷新目录");
        }
        BigDecimal total = BigDecimal.ZERO;
        List<LabOrderItem> items = new ArrayList<>();
        for (Long id : ids) {
            LabItemCatalog item = catalog.get(id);
            if (item.getStatus() == null || item.getStatus() != 1) {
                throw new BizException(item.getName() + " 已停用");
            }
            LabOrderItem orderItem = new LabOrderItem();
            orderItem.setLabItemId(item.getId());
            orderItem.setItemName(item.getName());
            orderItem.setPrice(item.getPrice());
            items.add(orderItem);
            total = total.add(item.getPrice());
        }

        LabOrder order = new LabOrder();
        order.setOrderNo(bizNoService.next("JY"));
        order.setRegistrationId(registrationId);
        order.setPatientId(registration.getPatientId());
        order.setDoctorId(user.getId());
        order.setStatus("APPLIED");
        order.setTotalAmount(total);
        order.setPaid(0);
        labOrderMapper.insert(order);
        for (LabOrderItem item : items) {
            item.setOrderId(order.getId());
            labOrderItemMapper.insert(item);
        }
        return toLabOrderView(order);
    }

    public List<Drug> drugs(String keyword) {
        LambdaQueryWrapper<Drug> wrapper = new LambdaQueryWrapper<Drug>()
                .eq(Drug::getStatus, 1)
                .orderByAsc(Drug::getCode)
                .last("LIMIT 100");
        if (StringUtils.hasText(keyword)) {
            wrapper.and(w -> w.like(Drug::getName, keyword.trim())
                    .or().like(Drug::getCode, keyword.trim()));
        }
        return drugMapper.selectList(wrapper);
    }

    public List<LabItemCatalog> labItems() {
        return labItemMapper.selectList(new LambdaQueryWrapper<LabItemCatalog>()
                .eq(LabItemCatalog::getStatus, 1).orderByAsc(LabItemCatalog::getCode));
    }

    public Views.Prescription toPrescriptionView(Prescription prescription) {
        List<PrescriptionItem> items = prescriptionItemMapper.selectList(
                new LambdaQueryWrapper<PrescriptionItem>()
                        .eq(PrescriptionItem::getPrescriptionId, prescription.getId())
                        .orderByAsc(PrescriptionItem::getId));
        Patient patient = patientMapper.selectById(prescription.getPatientId());
        SysUser doctor = userMapper.selectById(prescription.getDoctorId());
        List<Views.PrescriptionItem> itemViews = items.stream()
                .map(i -> new Views.PrescriptionItem(i.getId(), i.getDrugId(), i.getDrugName(), i.getSpec(),
                        i.getUnit(), i.getPrice(), i.getQuantity(), i.getAmount(), i.getUsageText(),
                        i.getDosage(), i.getDays()))
                .toList();
        return new Views.Prescription(prescription.getId(), prescription.getPrescriptionNo(),
                prescription.getRegistrationId(), prescription.getPatientId(),
                patient == null ? null : patient.getName(), prescription.getDoctorId(),
                doctor == null ? null : doctor.getRealName(), prescription.getPrescriptionType(),
                prescription.getStatus(), prescription.getTotalAmount(), prescription.getInsuranceAmount(),
                prescription.getSelfAmount(), prescription.getSettleType(),
                crypto.decrypt(prescription.getRemarkCipher()), itemViews,
                "DISPENSED".equals(prescription.getStatus()), prescription.getCreatedAt());
    }

    public Views.LabOrder toLabOrderView(LabOrder order) {
        List<LabOrderItem> items = labOrderItemMapper.selectList(new LambdaQueryWrapper<LabOrderItem>()
                .eq(LabOrderItem::getOrderId, order.getId()).orderByAsc(LabOrderItem::getId));
        Map<String, LabResult> results = labResultMapper.selectList(new LambdaQueryWrapper<LabResult>()
                        .eq(LabResult::getOrderId, order.getId()))
                .stream().collect(Collectors.toMap(r -> r.getOrderId() + ":" + r.getLabItemId(),
                        Function.identity(), (a, b) -> a));
        Patient patient = patientMapper.selectById(order.getPatientId());
        SysUser doctor = userMapper.selectById(order.getDoctorId());
        List<Views.LabItem> itemViews = items.stream().map(i -> {
            LabResult result = results.get(order.getId() + ":" + i.getLabItemId());
            return new Views.LabItem(i.getId(), i.getLabItemId(), i.getItemName(), i.getPrice(),
                    result == null ? null : result.getResultValue(),
                    result == null ? null : result.getUnit(),
                    result == null ? null : result.getRefRange(),
                    result == null ? null : result.getAbnormalFlag(),
                    result == null ? null : result.getRemark());
        }).toList();
        return new Views.LabOrder(order.getId(), order.getOrderNo(), order.getRegistrationId(),
                order.getPatientId(), patient == null ? null : patient.getName(), order.getDoctorId(),
                doctor == null ? null : doctor.getRealName(), order.getStatus(), order.getTotalAmount(),
                order.getSettleType(), order.getPaid() != null && order.getPaid() == 1,
                itemViews, order.getCreatedAt());
    }

    private Registration requireActive(Long registrationId) {
        Registration registration = registrationService.getRequired(registrationId);
        if (!"IN_TREATMENT".equals(registration.getStatus())) {
            throw new BizException("该挂号当前不在接诊中，无法开方");
        }
        LoginUser user = SecurityUtils.current();
        if (!user.hasRole("ADMIN") && registration.getDoctorId() != null
                && !registration.getDoctorId().equals(user.getId())) {
            throw new BizException(403, "该患者由其他医师接诊");
        }
        return registration;
    }

    private Registration requireReadable(Long registrationId) {
        Registration registration = registrationService.getRequired(registrationId);
        LoginUser user = SecurityUtils.current();
        if (user.hasRole("ADMIN")) {
            return registration;
        }
        if (registration.getDoctorId() != null && registration.getDoctorId().equals(user.getId())) {
            return registration;
        }
        if ("DEPT".equals(user.getDataScope()) && user.getDeptId() != null
                && user.getDeptId().equals(registration.getDeptId())) {
            return registration;
        }
        throw new BizException(403, "没有权限查看该患者病历");
    }

    private Map<Long, String> userNames(List<Long> ids) {
        List<Long> distinct = ids.stream().filter(java.util.Objects::nonNull).distinct().toList();
        if (distinct.isEmpty()) {
            return Map.of();
        }
        return userMapper.selectBatchIds(distinct).stream()
                .collect(Collectors.toMap(SysUser::getId, SysUser::getRealName, (a, b) -> a));
    }

    private String trim(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
