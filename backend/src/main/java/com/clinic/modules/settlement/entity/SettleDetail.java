package com.clinic.modules.settlement.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;

@Data
@TableName("settle_detail")
public class SettleDetail {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long settleId;
    private String itemType;
    private Long itemId;
    private String itemName;
    private String spec;
    private BigDecimal unitPrice;
    private Integer quantity;
    private BigDecimal amount;
    @TableField(exist = false)
    private String category;
}
