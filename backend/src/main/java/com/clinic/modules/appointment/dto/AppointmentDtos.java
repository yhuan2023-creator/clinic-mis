package com.clinic.modules.appointment.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public final class AppointmentDtos {

    private AppointmentDtos() {
    }

    public record BookReq(@NotNull(message = "就诊人不能为空") Long patientId,
                          @NotNull(message = "号源不能为空") Long slotId,
                          String contactPhone) {
    }

    public record AppointmentView(Long id, String appointmentNo, Long patientId, String patientName,
                                  String patientPhone, Long doctorId, String doctorName, String deptName,
                                  LocalDate date, LocalTime time, String visitType, String status,
                                  String source, Long registrationId, LocalDateTime createdAt) {
    }
}
