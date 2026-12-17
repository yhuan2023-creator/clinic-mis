package com.clinic.modules.settlement.entity;

import com.baomidou.mybatisplus.annotation.FieldStrategy;
import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("settle_order")
public class SettleOrder {

    @TableId(type = IdType.AUTO)
    private Long id;
    private String settleNo;
    private String bizType;
    private Long bizId;
    private String bizNo;
    private Long registrationId;
    private Long patientId;
    private String settleType;
    private String status;
    private BigDecimal totalAmount;
    private BigDecimal insuranceAmount;
    private BigDecimal selfAmount;
    private String requestNo;
    private String insuranceTradeNo;
    private String insuranceSettleNo;
    private String failCode;
    private String failReason;
    private Long cashierId;
    private LocalDateTime paidAt;
    private LocalDateTime reversedAt;
    private Integer version;
    @TableField(insertStrategy = FieldStrategy.NEVER, updateStrategy = FieldStrategy.NEVER)
    private String successKey;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
