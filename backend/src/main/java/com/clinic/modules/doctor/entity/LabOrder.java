package com.clinic.modules.doctor.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("lab_order")
public class LabOrder {

    @TableId(type = IdType.AUTO)
    private Long id;
    private String orderNo;
    private Long registrationId;
    private Long patientId;
    private Long doctorId;
    private String status;
    private BigDecimal totalAmount;
    private String settleType;
    private Integer paid;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
