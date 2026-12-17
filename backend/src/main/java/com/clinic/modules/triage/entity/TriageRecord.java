package com.clinic.modules.triage.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("triage_record")
public class TriageRecord {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long registrationId;
    private Long patientId;
    private String triageLevel;
    private String chiefComplaint;
    private BigDecimal temperature;
    private Integer pulse;
    private Integer breathing;
    private String bloodPressure;
    private Long nurseId;
    private LocalDateTime createdAt;
}
