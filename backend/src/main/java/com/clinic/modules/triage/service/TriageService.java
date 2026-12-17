package com.clinic.modules.triage.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.clinic.common.audit.Audit;
import com.clinic.common.exception.BizException;
import com.clinic.common.util.SecurityUtils;
import com.clinic.modules.common.Views;
import com.clinic.modules.registration.entity.Registration;
import com.clinic.modules.registration.service.RegistrationService;
import com.clinic.modules.system.entity.SysUser;
import com.clinic.modules.system.mapper.SysUserMapper;
import com.clinic.modules.triage.dto.TriageDtos;
import com.clinic.modules.triage.entity.TriageRecord;
import com.clinic.modules.triage.mapper.TriageRecordMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
public class TriageService {

    private final TriageRecordMapper triageMapper;
    private final RegistrationService registrationService;
    private final SysUserMapper userMapper;

    public TriageService(TriageRecordMapper triageMapper, RegistrationService registrationService,
                         SysUserMapper userMapper) {
        this.triageMapper = triageMapper;
        this.registrationService = registrationService;
        this.userMapper = userMapper;
    }

    public List<Views.Registration> queue() {
        return registrationService.queue(null);
    }

    @Transactional
    @Audit(action = "TRIAGE_RECORD", module = "triage", bizType = "REGISTRATION")
    public Views.Triage triage(Long registrationId, TriageDtos.TriageReq req) {
        Registration registration = registrationService.getRequired(registrationId);
        if ("CANCELLED".equals(registration.getStatus()) || "FINISHED".equals(registration.getStatus())) {
            throw new BizException("该挂号已结束，不能分诊");
        }
        TriageRecord record = triageMapper.selectOne(new LambdaQueryWrapper<TriageRecord>()
                .eq(TriageRecord::getRegistrationId, registrationId).last("LIMIT 1"));
        boolean create = record == null;
        if (create) {
            record = new TriageRecord();
            record.setRegistrationId(registrationId);
            record.setPatientId(registration.getPatientId());
        }
        record.setTriageLevel(req.level());
        record.setChiefComplaint(StringUtils.hasText(req.chiefComplaint())
                ? req.chiefComplaint().trim() : registration.getChiefComplaint());
        record.setTemperature(req.temperature());
        record.setPulse(req.pulse());
        record.setBreathing(req.breathing());
        record.setBloodPressure(StringUtils.hasText(req.bloodPressure()) ? req.bloodPressure().trim() : null);
        record.setNurseId(SecurityUtils.current().getId());
        if (create) {
            triageMapper.insert(record);
        } else {
            triageMapper.updateById(record);
        }
        SysUser nurse = userMapper.selectById(record.getNurseId());
        return new Views.Triage(record.getId(), record.getRegistrationId(), record.getTriageLevel(),
                record.getChiefComplaint(), record.getTemperature(), record.getPulse(),
                record.getBreathing(), record.getBloodPressure(),
                nurse == null ? null : nurse.getRealName(), record.getCreatedAt());
    }
}
