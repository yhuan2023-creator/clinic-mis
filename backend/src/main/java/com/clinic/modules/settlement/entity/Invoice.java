package com.clinic.modules.settlement.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("invoice")
public class Invoice {

    @TableId(type = IdType.AUTO)
    private Long id;
    private String invoiceNo;
    private Long settleId;
    private String patientName;
    private BigDecimal amount;
    private String status;
    private LocalDateTime printedAt;
    private LocalDateTime voidedAt;
    private Long operatorId;
    private Integer printCount;
    private LocalDateTime createdAt;
}
