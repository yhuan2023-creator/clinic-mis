package com.clinic.modules.triage.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

import java.math.BigDecimal;

public final class TriageDtos {

    private TriageDtos() {
    }

    public record TriageReq(
            @NotBlank @Pattern(regexp = "[1-4]", message = "分诊级别只能是1-4") String level,
            String chiefComplaint,
            @DecimalMin("30.0") @DecimalMax("45.0") BigDecimal temperature,
            @Min(0) @Max(300) Integer pulse,
            @Min(0) @Max(100) Integer breathing,
            String bloodPressure) {
    }
}
