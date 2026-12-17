package com.clinic.modules.doctor.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class DoctorDtos {

    private DoctorDtos() {
    }

    public record DiagnosisReq(
            @Size(max = 32, message = "ICD 编码过长")
            String icdCode,
            @Size(max = 128, message = "诊断名称过长")
            String icdName,
            @NotBlank(message = "请填写诊断内容")
            @Size(max = 2000, message = "诊断内容过长")
            String text) {
    }

    public record PrescriptionItemReq(
            @NotNull(message = "请选择药品")
            Long drugId,
            @NotNull(message = "请填写数量")
            @Min(value = 1, message = "数量至少为 1")
            @Max(value = 99, message = "单次数量不能超过 99")
            Integer quantity,
            @Size(max = 128, message = "用法过长")
            String usageText,
            @Size(max = 64, message = "用量过长")
            String dosage,
            @Min(value = 1, message = "天数至少为 1")
            @Max(value = 90, message = "天数不能超过 90")
            Integer days) {
    }

    public record PrescriptionReq(
            @NotBlank(message = "请选择处方类型")
            @Pattern(regexp = "WESTERN|CHINESE", message = "处方类型不正确")
            String type,
            @NotEmpty(message = "请至少添加一种药品")
            List<PrescriptionItemReq> items,
            @Size(max = 255, message = "备注过长")
            String remark) {
    }

    public record LabOrderReq(
            @NotEmpty(message = "请至少选择一个检验项目")
            List<Long> labItemIds) {
    }
}
