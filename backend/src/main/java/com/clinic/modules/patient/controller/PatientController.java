package com.clinic.modules.patient.controller;

import com.clinic.common.api.ApiResponse;
import com.clinic.common.api.PageResult;
import com.clinic.modules.common.Views;
import com.clinic.modules.patient.dto.PatientDtos;
import com.clinic.modules.patient.service.PatientService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/patients")
public class PatientController {

    private final PatientService service;

    public PatientController(PatientService service) {
        this.service = service;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('patient:view')")
    public ApiResponse<PageResult<Views.Patient>> page(@RequestParam(defaultValue = "1") int page,
                                                       @RequestParam(defaultValue = "20") int size,
                                                       @RequestParam(required = false) String keyword) {
        return ApiResponse.ok(service.page(page, Math.min(size, 100), keyword));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('patient:view')")
    public ApiResponse<Views.Patient> get(@PathVariable Long id) {
        return ApiResponse.ok(service.toView(service.getRequired(id)));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('patient:create')")
    public ApiResponse<Views.Patient> create(@Valid @RequestBody PatientDtos.CreateReq req) {
        return ApiResponse.ok(service.create(req));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('patient:update')")
    public ApiResponse<Views.Patient> update(@PathVariable Long id,
                                             @Valid @RequestBody PatientDtos.UpdateReq req) {
        return ApiResponse.ok(service.update(id, req));
    }
}
