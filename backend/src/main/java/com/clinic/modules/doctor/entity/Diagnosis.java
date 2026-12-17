package com.clinic.modules.doctor.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("diagnosis")
public class Diagnosis {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long registrationId;
    private Long patientId;
    private Long doctorId;
    private String icdCode;
    private String icdName;
    private String diagnosisTextCipher;
    private LocalDateTime createdAt;
}
