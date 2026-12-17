package com.clinic.modules.settlement.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("daily_close")
public class DailyClose {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long cashierId;
    private LocalDate closeDate;
    private BigDecimal totalAmount;
    private BigDecimal insuranceAmount;
    private BigDecimal selfAmount;
    private BigDecimal refundAmount;
    private BigDecimal regAmount;
    private Integer settleCount;
    private String status;
    private LocalDateTime closedAt;

    @TableField(exist = false)
    private String cashierName;
}
