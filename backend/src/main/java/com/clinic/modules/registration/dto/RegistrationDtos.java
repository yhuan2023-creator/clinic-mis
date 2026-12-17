package com.clinic.modules.registration.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class RegistrationDtos {

    private RegistrationDtos() {
    }

    public record CreateReq(
            @NotNull(message = "请选择患者")
            Long patientId,
            @NotNull(message = "请选择科室")
            Long deptId,
            Long doctorId,
            @NotBlank(message = "请选择挂号类型")
            @Pattern(regexp = "GENERAL|EXPERT", message = "挂号类型不正确")
            String visitType,
            @Size(max = 255, message = "主诉过长")
            String chiefComplaint) {
    }
}
