package com.clinic.modules.admin.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public final class AdminDtos {

    private AdminDtos() {
    }

    public record UserReq(
            @NotBlank @Size(min = 3, max = 32) String username,
            @NotBlank @Size(min = 6, max = 64) String password,
            @NotBlank String realName,
            String phone,
            Long deptId,
            @NotBlank String roleCode,
            Integer status) {
    }

    public record UserUpdateReq(
            @NotBlank String realName,
            String phone,
            Long deptId,
            String roleCode,
            Integer status,
            String password) {
    }

    public record DrugReq(
            @NotBlank String code,
            @NotBlank String name,
            String spec,
            String unit,
            @NotNull @DecimalMin("0.00") BigDecimal price,
            @NotBlank @Pattern(regexp = "[甲乙丙ABCabc123]", message = "医保分类只能为甲/乙/丙") String category,
            Integer status) {
    }

    public record LabItemReq(
            @NotBlank String code,
            @NotBlank String name,
            @NotNull @DecimalMin("0.00") BigDecimal price,
            String unit,
            String refRange,
            Integer status) {
    }

    public record ConfigReq(@NotBlank String value, String remark) {
    }

    public record PasswordReq(@NotBlank @Size(min = 6, max = 64) String password) {
    }
}
