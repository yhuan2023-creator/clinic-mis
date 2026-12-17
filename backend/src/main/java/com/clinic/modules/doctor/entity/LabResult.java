package com.clinic.modules.doctor.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("lab_result")
public class LabResult {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long orderId;
    private Long labItemId;
    private String resultValue;
    private String unit;
    private String refRange;
    private String abnormalFlag;
    private Long technicianId;
    private LocalDateTime reportedAt;
    private String remark;
}
