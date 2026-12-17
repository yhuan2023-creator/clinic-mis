package com.clinic.modules.lab.controller;

import com.clinic.common.api.ApiResponse;
import com.clinic.common.api.PageResult;
import com.clinic.modules.common.Views;
import com.clinic.modules.lab.dto.LabDtos;
import com.clinic.modules.lab.service.LabService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/lab")
public class LabController {

    private final LabService labService;

    public LabController(LabService labService) {
        this.labService = labService;
    }

    @GetMapping("/orders")
    @PreAuthorize("hasAuthority('lab:view')")
    public ApiResponse<PageResult<Views.LabOrder>> orders(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String keyword) {
        return ApiResponse.ok(labService.page(page, size, status, date, keyword));
    }

    @GetMapping("/orders/{id}")
    @PreAuthorize("hasAuthority('lab:view')")
    public ApiResponse<Views.LabOrder> get(@PathVariable Long id) {
        return ApiResponse.ok(labService.get(id));
    }

    @PostMapping("/orders/{id}/accept")
    @PreAuthorize("hasAuthority('lab:operate')")
    public ApiResponse<Views.LabOrder> accept(@PathVariable Long id) {
        return ApiResponse.ok(labService.accept(id));
    }

    @PostMapping("/orders/{id}/sample")
    @PreAuthorize("hasAuthority('lab:operate')")
    public ApiResponse<Views.LabOrder> sample(@PathVariable Long id) {
        return ApiResponse.ok(labService.sample(id));
    }

    @PostMapping("/orders/{id}/report")
    @PreAuthorize("hasAuthority('lab:operate')")
    public ApiResponse<Views.LabOrder> report(@PathVariable Long id,
                                              @Valid @RequestBody LabDtos.ReportReq req) {
        return ApiResponse.ok(labService.report(id, req));
    }
}
