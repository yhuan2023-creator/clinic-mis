package com.clinic.modules.registration.controller;

import com.clinic.common.api.ApiResponse;
import com.clinic.common.api.PageResult;
import com.clinic.modules.common.Views;
import com.clinic.modules.registration.dto.RegistrationDtos;
import com.clinic.modules.registration.service.RegistrationService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/registrations")
public class RegistrationController {

    private final RegistrationService service;

    public RegistrationController(RegistrationService service) {
        this.service = service;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('registration:view')")
    public ApiResponse<PageResult<Views.Registration>> page(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) Long deptId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) String keyword) {
        return ApiResponse.ok(service.page(page, size, date, deptId, status, doctorId, keyword));
    }

    @GetMapping("/queue")
    @PreAuthorize("hasAuthority('registration:view')")
    public ApiResponse<List<Views.Registration>> queue(@RequestParam(required = false) Long deptId) {
        return ApiResponse.ok(service.queue(deptId));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('registration:view')")
    public ApiResponse<Views.Registration> detail(@PathVariable Long id) {
        return ApiResponse.ok(service.view(id));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('registration:create')")
    public ApiResponse<Views.Registration> create(@Valid @RequestBody RegistrationDtos.CreateReq req) {
        return ApiResponse.ok(service.create(req));
    }

    @PostMapping("/{id}/start")
    @PreAuthorize("hasAnyAuthority('doctor:diagnose','registration:create')")
    public ApiResponse<Views.Registration> start(@PathVariable Long id) {
        return ApiResponse.ok(service.start(id));
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAuthority('registration:cancel')")
    public ApiResponse<Views.Registration> cancel(@PathVariable Long id) {
        return ApiResponse.ok(service.cancel(id));
    }
}
