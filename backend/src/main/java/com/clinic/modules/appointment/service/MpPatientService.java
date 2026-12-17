package com.clinic.modules.appointment.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.clinic.common.exception.BizException;
import com.clinic.common.util.SecurityUtils;
import com.clinic.crypto.CryptoService;
import com.clinic.crypto.MaskUtil;
import com.clinic.modules.appointment.dto.MpDtos;
import com.clinic.modules.appointment.entity.MpPatient;
import com.clinic.modules.appointment.entity.MpUser;
import com.clinic.modules.appointment.mapper.MpPatientMapper;
import com.clinic.modules.appointment.mapper.MpUserMapper;
import com.clinic.modules.patient.dto.PatientDtos;
import com.clinic.modules.patient.entity.Patient;
import com.clinic.modules.patient.mapper.PatientMapper;
import com.clinic.modules.patient.service.PatientService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.time.Period;
import java.util.List;

@Service
public class MpPatientService {

    private final MpUserMapper mpUserMapper;
    private final MpPatientMapper mpPatientMapper;
    private final PatientMapper patientMapper;
    private final PatientService patientService;
    private final CryptoService crypto;

    public MpPatientService(MpUserMapper mpUserMapper, MpPatientMapper mpPatientMapper,
                            PatientMapper patientMapper, PatientService patientService,
                            CryptoService crypto) {
        this.mpUserMapper = mpUserMapper;
        this.mpPatientMapper = mpPatientMapper;
        this.patientMapper = patientMapper;
        this.patientService = patientService;
        this.crypto = crypto;
    }

    public MpUser currentMpUser() {
        MpUser mpUser = mpUserMapper.selectOne(new LambdaQueryWrapper<MpUser>()
                .eq(MpUser::getSysUserId, SecurityUtils.userId()));
        if (mpUser == null || mpUser.getStatus() == null || mpUser.getStatus() != 1) {
            throw new BizException(403, "当前账号不是有效的小程序用户");
        }
        return mpUser;
    }

    public List<MpDtos.PatientView> list() {
        return listForUser(currentMpUser().getId());
    }

    public List<MpDtos.PatientView> listForUser(Long mpUserId) {
        List<MpPatient> links = mpPatientMapper.selectList(new LambdaQueryWrapper<MpPatient>()
                .eq(MpPatient::getMpUserId, mpUserId)
                .orderByDesc(MpPatient::getIsDefault)
                .orderByAsc(MpPatient::getId));
        return links.stream().map(link -> {
            Patient patient = patientMapper.selectById(link.getPatientId());
            return patient == null ? null : toView(link, patient);
        }).filter(java.util.Objects::nonNull).toList();
    }

    public Patient requireOwnedPatient(Long patientId) {
        MpUser mpUser = currentMpUser();
        Long count = mpPatientMapper.selectCount(new LambdaQueryWrapper<MpPatient>()
                .eq(MpPatient::getMpUserId, mpUser.getId())
                .eq(MpPatient::getPatientId, patientId));
        if (count == null || count == 0) {
            throw new BizException(403, "该就诊人未绑定到当前微信");
        }
        return patientService.getRequired(patientId);
    }

    @Transactional
    public MpDtos.PatientView bind(MpDtos.BindReq req) {
        MpUser mpUser = currentMpUser();
        String idCard = req.idCard().trim();
        String phone = normalizePhone(req.phone());
        String idCardHash = crypto.blindIndex(idCard);

        Patient patient = patientMapper.selectOne(new LambdaQueryWrapper<Patient>()
                .eq(Patient::getIdCardHash, idCardHash).last("LIMIT 1"));
        if (patient != null) {
            if (patient.getStatus() == null || patient.getStatus() != 1) {
                throw new BizException(409, "该身份证对应患者已停用，请到收费窗口处理");
            }
            String storedPhone = normalizePhone(crypto.decrypt(patient.getPhoneCipher()));
            if (!phone.equals(storedPhone)) {
                throw new BizException(409, "该身份证已建档，手机号与院内档案不一致，请到收费窗口核验");
            }
            MpPatient existing = mpPatientMapper.selectOne(new LambdaQueryWrapper<MpPatient>()
                    .eq(MpPatient::getMpUserId, mpUser.getId())
                    .eq(MpPatient::getPatientId, patient.getId()).last("LIMIT 1"));
            if (existing != null) {
                return toView(existing, patient);
            }
            Long bound = mpPatientMapper.selectCount(new LambdaQueryWrapper<MpPatient>()
                    .eq(MpPatient::getPatientId, patient.getId()));
            if (bound != null && bound > 0) {
                throw new BizException(409, "该就诊人已被其他微信绑定");
            }
        } else {
            String gender = genderOf(idCard);
            LocalDate birthDate = birthDateOf(idCard);
            PatientDtos.CreateReq createReq = new PatientDtos.CreateReq(
                    req.name().trim(), gender, birthDate, idCard, phone, null, null, null);
            patientService.create(createReq);
            patient = patientMapper.selectOne(new LambdaQueryWrapper<Patient>()
                    .eq(Patient::getIdCardHash, idCardHash).last("LIMIT 1"));
            if (patient == null) {
                throw new BizException(500, "就诊人建档失败，请稍后重试");
            }
        }

        Long total = mpPatientMapper.selectCount(new LambdaQueryWrapper<MpPatient>()
                .eq(MpPatient::getMpUserId, mpUser.getId()));
        MpPatient link = new MpPatient();
        link.setMpUserId(mpUser.getId());
        link.setPatientId(patient.getId());
        link.setRelation(StringUtils.hasText(req.relation()) ? req.relation() : "SELF");
        link.setIsDefault(total == null || total == 0 ? 1 : 0);
        mpPatientMapper.insert(link);
        return toView(link, patient);
    }

    @Transactional
    public void setDefault(Long patientId) {
        MpUser mpUser = currentMpUser();
        List<MpPatient> links = mpPatientMapper.selectList(new LambdaQueryWrapper<MpPatient>()
                .eq(MpPatient::getMpUserId, mpUser.getId()));
        boolean owned = links.stream().anyMatch(link -> patientId.equals(link.getPatientId()));
        if (!owned) {
            throw new BizException(403, "该就诊人未绑定到当前微信");
        }
        for (MpPatient link : links) {
            int value = patientId.equals(link.getPatientId()) ? 1 : 0;
            if (!Integer.valueOf(value).equals(link.getIsDefault())) {
                link.setIsDefault(value);
                mpPatientMapper.updateById(link);
            }
        }
    }

    @Transactional
    public void unbind(Long patientId) {
        MpUser mpUser = currentMpUser();
        int deleted = mpPatientMapper.delete(new LambdaQueryWrapper<MpPatient>()
                .eq(MpPatient::getMpUserId, mpUser.getId())
                .eq(MpPatient::getPatientId, patientId));
        if (deleted == 0) {
            throw new BizException(404, "未找到该就诊人绑定关系");
        }
    }

    private MpDtos.PatientView toView(MpPatient link, Patient patient) {
        Integer age = patient.getBirthDate() == null ? null
                : Period.between(patient.getBirthDate(), LocalDate.now()).getYears();
        return new MpDtos.PatientView(patient.getId(), patient.getPatientNo(), patient.getName(),
                patient.getGender(), age,
                MaskUtil.idCard(crypto.decrypt(patient.getIdCardCipher())),
                MaskUtil.phone(crypto.decrypt(patient.getPhoneCipher())),
                link.getRelation(), link.getIsDefault() != null && link.getIsDefault() == 1);
    }

    private String normalizePhone(String value) {
        return value == null ? "" : value.replaceAll("[\\s-]", "");
    }

    private String genderOf(String idCard) {
        if (idCard.length() == 18) {
            return (idCard.charAt(16) - '0') % 2 == 1 ? "M" : "F";
        }
        return (idCard.charAt(14) - '0') % 2 == 1 ? "M" : "F";
    }

    private LocalDate birthDateOf(String idCard) {
        try {
            String date = idCard.length() == 18 ? idCard.substring(6, 14) : "19" + idCard.substring(6, 12);
            return LocalDate.parse(date.substring(0, 4) + "-" + date.substring(4, 6) + "-" + date.substring(6, 8));
        } catch (Exception e) {
            return null;
        }
    }
}
