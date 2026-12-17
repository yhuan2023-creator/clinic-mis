package com.clinic.modules.doctor.controller;

import com.clinic.common.api.ApiResponse;
import com.clinic.common.api.PageResult;
import com.clinic.modules.common.Views;
import com.clinic.modules.doctor.dto.DoctorDtos;
import com.clinic.modules.doctor.entity.Drug;
import com.clinic.modules.doctor.entity.LabItemCatalog;
import com.clinic.modules.doctor.service.DoctorService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/doctor")
public class DoctorController {

    private final DoctorService doctorService;

    public DoctorController(DoctorService doctorService) {
        this.doctorService = doctorService;
    }

    @GetMapping("/worklist")
    @PreAuthorize("hasAuthority('doctor:view')")
    public ApiResponse<List<Views.Registration>> worklist() {
        return ApiResponse.ok(doctorService.worklist());
    }

    @GetMapping("/registrations")
    @PreAuthorize("hasAuthority('doctor:view')")
    public ApiResponse<PageResult<Views.Registration>> history(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(doctorService.history(date, page, size));
    }

    @GetMapping("/registrations/{id}/record")
    @PreAuthorize("hasAuthority('doctor:view')")
    public ApiResponse<Views.MedicalRecord> record(@PathVariable Long id) {
        return ApiResponse.ok(doctorService.record(id));
    }

    @PostMapping("/registrations/{id}/start")
    @PreAuthorize("hasAuthority('doctor:diagnose')")
    public ApiResponse<Views.Registration> start(@PathVariable Long id) {
        return ApiResponse.ok(doctorService.start(id));
    }

    @PostMapping("/registrations/{id}/finish")
    @PreAuthorize("hasAuthority('doctor:diagnose')")
    public ApiResponse<Views.Registration> finish(@PathVariable Long id) {
        return ApiResponse.ok(doctorService.finish(id));
    }

    @PostMapping("/registrations/{id}/diagnoses")
    @PreAuthorize("hasAuthority('doctor:diagnose')")
    public ApiResponse<Views.Diagnosis> addDiagnosis(@PathVariable Long id,
                                                     @Valid @RequestBody DoctorDtos.DiagnosisReq req) {
        return ApiResponse.ok(doctorService.addDiagnosis(id, req));
    }

    @PostMapping("/registrations/{id}/prescriptions")
    @PreAuthorize("hasAuthority('doctor:prescribe')")
    public ApiResponse<Views.Prescription> createPrescription(@PathVariable Long id,
                                                              @Valid @RequestBody DoctorDtos.PrescriptionReq req) {
        return ApiResponse.ok(doctorService.createPrescription(id, req));
    }

    @PostMapping("/prescriptions/{id}/cancel")
    @PreAuthorize("hasAuthority('doctor:prescribe')")
    public ApiResponse<Views.Prescription> cancelPrescription(@PathVariable Long id) {
        return ApiResponse.ok(doctorService.cancelPrescription(id));
    }

    @PostMapping("/registrations/{id}/lab-orders")
    @PreAuthorize("hasAuthority('doctor:prescribe')")
    public ApiResponse<Views.LabOrder> createLabOrder(@PathVariable Long id,
                                                      @Valid @RequestBody DoctorDtos.LabOrderReq req) {
        return ApiResponse.ok(doctorService.createLabOrder(id, req));
    }

    @GetMapping("/drugs")
    @PreAuthorize("hasAuthority('doctor:view')")
    public ApiResponse<List<Drug>> drugs(@RequestParam(required = false) String keyword) {
        return ApiResponse.ok(doctorService.drugs(keyword));
    }

    @GetMapping("/lab-items")
    @PreAuthorize("hasAuthority('doctor:view')")
    public ApiResponse<List<LabItemCatalog>> labItems() {
        return ApiResponse.ok(doctorService.labItems());
    }
}
