package com.clinic.modules.appointment.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.time.LocalDate;
import java.time.LocalTime;

public final class ScheduleDtos {

    private ScheduleDtos() {
    }

    public record ScheduleReq(
            @NotNull(message = "医生不能为空") Long doctorId,
            @NotNull(message = "科室不能为空") Long deptId,
            @NotNull(message = "排班日期不能为空") LocalDate date,
            @NotBlank(message = "上下午不能为空") @Pattern(regexp = "AM|PM", message = "上下午只能是 AM 或 PM") String period,
            @NotNull(message = "开始时间不能为空") LocalTime startTime,
            @NotNull(message = "结束时间不能为空") LocalTime endTime,
            @Min(5) @Max(120) Integer slotMinutes,
            @Min(1) @Max(50) Integer capacity,
            @Pattern(regexp = "GENERAL|EXPERT", message = "号别只能是 GENERAL 或 EXPERT") String visitType) {
    }

    public record ScheduleView(Long id, Long doctorId, String doctorName, Long deptId, String deptName,
                               LocalDate date, String period, LocalTime startTime, LocalTime endTime,
                               Integer slotMinutes, Integer capacity, Integer totalSlots,
                               Integer availableSlots, String visitType, String status) {
    }

    public record SlotView(Long id, LocalTime startTime, LocalTime endTime, Integer capacity,
                           Integer booked, String status) {
    }
}
