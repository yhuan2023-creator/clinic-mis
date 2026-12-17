package com.clinic.modules.appointment.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalTime;

@Data
@TableName("schedule_slot")
public class ScheduleSlot {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long scheduleId;
    private LocalTime slotTime;
    private LocalTime endTime;
    private Integer capacity;
    private Integer booked;
    private String status;
}
