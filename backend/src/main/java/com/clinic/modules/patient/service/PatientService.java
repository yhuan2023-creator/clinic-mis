package com.clinic.modules.patient.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.clinic.common.api.PageResult;
import com.clinic.common.audit.Audit;
import com.clinic.common.exception.BizException;
import com.clinic.common.util.SecurityUtils;
import com.clinic.crypto.CryptoService;
import com.clinic.crypto.MaskUtil;
import com.clinic.modules.common.Views;
import com.clinic.modules.patient.dto.PatientDtos;
import com.clinic.modules.patient.entity.Patient;
import com.clinic.modules.patient.mapper.PatientMapper;
import com.clinic.seq.BizNoService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.time.Period;

@Service
public class PatientService {

    private final PatientMapper mapper;
    private final CryptoService crypto;
    private final BizNoService bizNoService;

    public PatientService(PatientMapper mapper, CryptoService crypto, BizNoService bizNoService) {
        this.mapper = mapper;
        this.crypto = crypto;
        this.bizNoService = bizNoService;
    }

    public PageResult<Views.Patient> page(int page, int size, String keyword) {
        LambdaQueryWrapper<Patient> wrapper = new LambdaQueryWrapper<Patient>()
                .eq(Patient::getStatus, 1)
                .orderByDesc(Patient::getCreatedAt);
        if (StringUtils.hasText(keyword)) {
            String key = keyword.trim();
            String hash = crypto.blindIndex(key);
            wrapper.and(w -> w.like(Patient::getName, key)
                    .or().eq(Patient::getPatientNo, key)
                    .or().eq(Patient::getPhoneHash, hash)
                    .or().eq(Patient::getIdCardHash, hash)
                    .or().eq(Patient::getInsuranceNoHash, hash));
        }
        Page<Patient> result = mapper.selectPage(new Page<>(page, size), wrapper);
        return PageResult.of(result.getRecords().stream().map(this::toView).toList(),
                result.getTotal(), page, size);
    }

    public Patient getRequired(Long id) {
        Patient patient = mapper.selectById(id);
        if (patient == null || patient.getStatus() == null || patient.getStatus() != 1) {
            throw new BizException(404, "患者不存在或已停用");
        }
        return patient;
    }

    @Transactional
    @Audit(action = "PATIENT_CREATE", module = "patient", bizType = "PATIENT")
    public Views.Patient create(PatientDtos.CreateReq req) {
        String idCard = clean(req.idCard());
        String idCardHash = crypto.blindIndex(idCard);
        if (idCardHash != null) {
            Long exists = mapper.selectCount(new LambdaQueryWrapper<Patient>().eq(Patient::getIdCardHash, idCardHash));
            if (exists > 0) {
                throw new BizException(409, "该身份证号已建档，请直接检索患者");
            }
        }
        Patient patient = new Patient();
        patient.setPatientNo(bizNoService.nextGlobal("P"));
        patient.setName(req.name().trim());
        patient.setGender(req.gender());
        patient.setBirthDate(req.birthDate());
        patient.setIdCardCipher(crypto.encrypt(idCard));
        patient.setIdCardHash(idCardHash);
        patient.setPhoneCipher(crypto.encrypt(clean(req.phone())));
        patient.setPhoneHash(crypto.blindIndex(req.phone()));
        patient.setInsuranceNoCipher(crypto.encrypt(clean(req.insuranceNo())));
        patient.setInsuranceNoHash(crypto.blindIndex(req.insuranceNo()));
        patient.setCardNoCipher(crypto.encrypt(clean(req.cardNo())));
        patient.setCardNoHash(crypto.blindIndex(req.cardNo()));
        patient.setAddress(req.address());
        patient.setStatus(1);
        patient.setCreatedBy(SecurityUtils.userId());
        mapper.insert(patient);
        return toView(patient);
    }

    @Transactional
    @Audit(action = "PATIENT_UPDATE", module = "patient", bizType = "PATIENT")
    public Views.Patient update(Long id, PatientDtos.UpdateReq req) {
        Patient patient = getRequired(id);
        patient.setName(req.name().trim());
        patient.setGender(req.gender());
        patient.setBirthDate(req.birthDate());
        patient.setAddress(req.address());

        if (StringUtils.hasText(req.idCard())) {
            String hash = crypto.blindIndex(req.idCard());
            Long exists = mapper.selectCount(new LambdaQueryWrapper<Patient>()
                    .eq(Patient::getIdCardHash, hash)
                    .ne(Patient::getId, id));
            if (exists > 0) {
                throw new BizException(409, "该身份证号已被其他患者使用");
            }
            patient.setIdCardCipher(crypto.encrypt(clean(req.idCard())));
            patient.setIdCardHash(hash);
        }
        if (StringUtils.hasText(req.phone())) {
            patient.setPhoneCipher(crypto.encrypt(clean(req.phone())));
            patient.setPhoneHash(crypto.blindIndex(req.phone()));
        }
        if (StringUtils.hasText(req.insuranceNo())) {
            patient.setInsuranceNoCipher(crypto.encrypt(clean(req.insuranceNo())));
            patient.setInsuranceNoHash(crypto.blindIndex(req.insuranceNo()));
        }
        if (StringUtils.hasText(req.cardNo())) {
            patient.setCardNoCipher(crypto.encrypt(clean(req.cardNo())));
            patient.setCardNoHash(crypto.blindIndex(req.cardNo()));
        }
        mapper.updateById(patient);
        return toView(patient);
    }

    public Views.Patient toView(Patient patient) {
        Integer age = patient.getBirthDate() == null ? null
                : Period.between(patient.getBirthDate(), LocalDate.now()).getYears();
        return new Views.Patient(patient.getId(), patient.getPatientNo(), patient.getName(),
                patient.getGender(), patient.getBirthDate(), age,
                MaskUtil.idCard(crypto.decrypt(patient.getIdCardCipher())),
                MaskUtil.phone(crypto.decrypt(patient.getPhoneCipher())),
                MaskUtil.generic(crypto.decrypt(patient.getInsuranceNoCipher())),
                MaskUtil.generic(crypto.decrypt(patient.getCardNoCipher())),
                patient.getAddress(), patient.getCreatedAt());
    }

    private String clean(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
