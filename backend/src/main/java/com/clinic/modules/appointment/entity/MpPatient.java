package com.clinic.modules.appointment.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("mp_patient")
public class MpPatient {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long mpUserId;
    private Long patientId;
    private String relation;
    private Integer isDefault;
    private LocalDateTime createdAt;
}
