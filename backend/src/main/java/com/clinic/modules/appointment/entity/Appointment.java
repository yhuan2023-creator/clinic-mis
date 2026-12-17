package com.clinic.modules.appointment.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Data
@TableName("appointment")
public class Appointment {

    @TableId(type = IdType.AUTO)
    private Long id;
    private String appointmentNo;
    private Long mpUserId;
    private Long patientId;
    private Long scheduleId;
    private Long slotId;
    private Long doctorId;
    private Long deptId;
    private LocalDate appointmentDate;
    private LocalTime slotTime;
    private String visitType;
    private String status;
    private String source;
    private String contactPhone;
    private String cancelReason;
    private Long registrationId;
    private LocalDateTime checkedInAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
