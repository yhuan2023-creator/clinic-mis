package com.clinic.modules.triage.controller;

import com.clinic.common.api.ApiResponse;
import com.clinic.modules.common.Views;
import com.clinic.modules.triage.dto.TriageDtos;
import com.clinic.modules.triage.service.TriageService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/triage")
public class TriageController {

    private final TriageService triageService;

    public TriageController(TriageService triageService) {
        this.triageService = triageService;
    }

    @GetMapping("/queue")
    @PreAuthorize("hasAnyAuthority('triage:operate','registration:view')")
    public ApiResponse<List<Views.Registration>> queue() {
        return ApiResponse.ok(triageService.queue());
    }

    @PostMapping("/{registrationId}")
    @PreAuthorize("hasAuthority('triage:operate')")
    public ApiResponse<Views.Triage> triage(@PathVariable Long registrationId,
                                            @Valid @RequestBody TriageDtos.TriageReq req) {
        return ApiResponse.ok(triageService.triage(registrationId, req));
    }
}
