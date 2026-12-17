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
@TableName("refund_order")
public class RefundOrder {

    @TableId(type = IdType.AUTO)
    private Long id;
    private String refundNo;
    private Long settleId;
    private String refundType;
    private BigDecimal amount;
    private BigDecimal insuranceAmount;
    private BigDecimal selfAmount;
    private String status;
    private String reason;
    private Long operatorId;
    private String insuranceTradeNo;
    private String failReason;
    @TableField(insertStrategy = FieldStrategy.NEVER, updateStrategy = FieldStrategy.NEVER)
    private Long successKey;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
