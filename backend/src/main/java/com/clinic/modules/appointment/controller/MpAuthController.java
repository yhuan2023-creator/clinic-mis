package com.clinic.modules.appointment.controller;

import com.clinic.common.api.ApiResponse;
import com.clinic.modules.appointment.dto.MpDtos;
import com.clinic.modules.appointment.service.MiniProgramAuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/mp")
public class MpAuthController {

    private final MiniProgramAuthService authService;

    public MpAuthController(MiniProgramAuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ApiResponse<MpDtos.LoginResp> login(@Valid @RequestBody MpDtos.LoginReq req) {
        return ApiResponse.ok(authService.login(req));
    }

    @GetMapping("/me")
    public ApiResponse<MpDtos.MeResp> me() {
        return ApiResponse.ok(authService.me());
    }
}
