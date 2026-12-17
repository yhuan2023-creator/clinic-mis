package com.clinic.modules.pharmacy.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("dispense_item")
public class DispenseItem {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long dispenseId;
    private Long prescriptionItemId;
    private Long drugId;
    private String drugName;
    private Integer quantity;
}
