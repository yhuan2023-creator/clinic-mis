package com.clinic.modules.pharmacy.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("dispense_record")
public class DispenseRecord {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long prescriptionId;
    private Long pharmacistId;
    private String status;
    private String remark;
    private LocalDateTime dispensedAt;
    private LocalDateTime createdAt;
}
