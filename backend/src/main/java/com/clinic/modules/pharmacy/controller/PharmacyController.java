package com.clinic.modules.pharmacy.controller;

import com.clinic.common.api.ApiResponse;
import com.clinic.common.api.PageResult;
import com.clinic.modules.common.Views;
import com.clinic.modules.pharmacy.service.PharmacyService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pharmacy")
public class PharmacyController {

    private final PharmacyService pharmacyService;

    public PharmacyController(PharmacyService pharmacyService) {
        this.pharmacyService = pharmacyService;
    }

    @GetMapping("/pending")
    @PreAuthorize("hasAuthority('pharmacy:view')")
    public ApiResponse<List<Views.Prescription>> pending(@RequestParam(required = false) String keyword) {
        return ApiResponse.ok(pharmacyService.pending(keyword));
    }

    @GetMapping("/records")
    @PreAuthorize("hasAuthority('pharmacy:view')")
    public ApiResponse<PageResult<Views.Dispense>> records(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String keyword) {
        return ApiResponse.ok(pharmacyService.page(page, size, date, keyword));
    }

    @PostMapping("/{prescriptionId}/dispense")
    @PreAuthorize("hasAuthority('pharmacy:dispense')")
    public ApiResponse<Views.Dispense> dispense(@PathVariable Long prescriptionId,
                                                @RequestBody(required = false) Map<String, String> body) {
        String remark = body == null ? null : body.get("remark");
        return ApiResponse.ok(pharmacyService.dispense(prescriptionId, remark));
    }
}
