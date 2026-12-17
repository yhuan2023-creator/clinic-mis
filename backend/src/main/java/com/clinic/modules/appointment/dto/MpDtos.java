package com.clinic.modules.appointment.dto;

import com.clinic.modules.auth.dto.AuthDtos;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

public final class MpDtos {

    private MpDtos() {
    }

    public record LoginReq(
            @NotBlank(message = "登录 code 不能为空") String code,
            String deviceId,
            @Size(max = 40) String nickname,
            @Size(max = 500) String avatarUrl) {
    }

    public record LoginResp(String token, String tokenType, long expiresIn,
                            AuthDtos.UserInfo user, List<PatientView> patients) {
    }

    public record MeResp(AuthDtos.UserInfo user, List<PatientView> patients) {
    }

    public record PatientView(Long id, String patientNo, String name, String gender, Integer age,
                              String idCard, String phone, String relation, Boolean isDefault) {
    }

    public record BindReq(
            @NotBlank(message = "姓名不能为空") @Size(max = 30) String name,
            @NotBlank(message = "身份证号不能为空")
            @Pattern(regexp = "^\\d{15}$|^\\d{17}[\\dXx]$", message = "身份证号格式不正确") String idCard,
            @NotBlank(message = "手机号不能为空")
            @Pattern(regexp = "^1\\d{10}$", message = "手机号格式不正确") String phone,
            String relation) {
    }
}
