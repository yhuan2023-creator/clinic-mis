package com.clinic.modules.auth.dto;

import jakarta.validation.constraints.NotBlank;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record LoginReq(
            @NotBlank(message = "请输入用户名")
            String username,
            @NotBlank(message = "请输入密码")
            String password) {
    }

    public record UserInfo(Long id, String username, String realName, Long deptId, String deptName,
                           java.util.Set<String> roles, java.util.Set<String> permissions,
                           String dataScope) {
    }

    public record LoginResp(String token, String tokenType, long expiresIn, UserInfo user) {
    }
}
