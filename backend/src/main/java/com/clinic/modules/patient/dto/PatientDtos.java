package com.clinic.modules.patient.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public final class PatientDtos {

    private PatientDtos() {
    }

    public record CreateReq(
            @NotBlank(message = "患者姓名不能为空")
            @Size(max = 64, message = "姓名过长")
            String name,
            @NotBlank(message = "性别不能为空")
            @Pattern(regexp = "[MF]", message = "性别必须为 M 或 F")
            String gender,
            LocalDate birthDate,
            @Pattern(regexp = "^$|^\\d{15}$|^\\d{17}[\\dXx]$", message = "身份证号格式不正确")
            String idCard,
            @Size(max = 32, message = "手机号过长")
            String phone,
            @Size(max = 64, message = "医保人员编号过长")
            String insuranceNo,
            @Size(max = 64, message = "社保卡号过长")
            String cardNo,
            @Size(max = 255, message = "地址过长")
            String address) {
    }

    public record UpdateReq(
            @NotBlank(message = "患者姓名不能为空")
            @Size(max = 64, message = "姓名过长")
            String name,
            @NotBlank(message = "性别不能为空")
            @Pattern(regexp = "[MF]", message = "性别必须为 M 或 F")
            String gender,
            LocalDate birthDate,
            @Pattern(regexp = "^$|^\\d{15}$|^\\d{17}[\\dXx]$", message = "身份证号格式不正确")
            String idCard,
            @Size(max = 32, message = "手机号过长")
            String phone,
            @Size(max = 64, message = "医保人员编号过长")
            String insuranceNo,
            @Size(max = 64, message = "社保卡号过长")
            String cardNo,
            @Size(max = 255, message = "地址过长")
            String address) {
    }
}
