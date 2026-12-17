package com.clinic.modules.registration.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("registration")
public class Registration {

    @TableId(type = IdType.AUTO)
    private Long id;
    private String regNo;
    private Long patientId;
    private Long deptId;
    private Long doctorId;
    private String visitType;
    private LocalDate visitDate;
    private Integer queueNo;
    private String status;
    private BigDecimal regFee;
    private Integer regPaid;
    private Integer regRefunded;
    private String chiefComplaint;
    private Long createdBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
