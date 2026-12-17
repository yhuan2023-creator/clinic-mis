package com.clinic.modules.settlement.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("insurance_request_log")
public class InsuranceRequestLog {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long settleId;
    private String requestNo;
    private String tradeNo;
    private String apiCode;
    private String requestBody;
    private String responseBody;
    private Integer httpStatus;
    private String status;
    private BigDecimal amount;
    private Integer costMs;
    private LocalDateTime createdAt;
}
