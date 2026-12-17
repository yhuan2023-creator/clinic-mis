package com.clinic.modules.lab.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public final class LabDtos {

    private LabDtos() {
    }

    public record ResultReq(@NotNull Long labItemId, @NotBlank String resultValue,
                            String unit, String refRange, String abnormalFlag, String remark) {
    }

    public record ReportReq(@NotEmpty List<ResultReq> results) {
    }
}
