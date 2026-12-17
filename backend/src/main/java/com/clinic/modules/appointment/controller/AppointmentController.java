package com.clinic.modules.appointment.controller;

import com.clinic.common.api.ApiResponse;
import com.clinic.common.api.PageResult;
import com.clinic.modules.appointment.dto.AppointmentDtos;
import com.clinic.modules.appointment.service.AppointmentService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('appointment:view')")
    public ApiResponse<PageResult<AppointmentDtos.AppointmentView>> page(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String keyword) {
        return ApiResponse.ok(appointmentService.staffPage(page, size, date, status, keyword));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('appointment:view')")
    public ApiResponse<AppointmentDtos.AppointmentView> get(@PathVariable Long id) {
        return ApiResponse.ok(appointmentService.view(id));
    }

    @PostMapping("/{id}/check-in")
    @PreAuthorize("hasAuthority('appointment:checkin')")
    public ApiResponse<AppointmentDtos.AppointmentView> checkIn(@PathVariable Long id) {
        return ApiResponse.ok(appointmentService.checkIn(id));
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasAuthority('appointment:manage')")
    public ApiResponse<Void> cancel(@PathVariable Long id,
                                    @RequestBody(required = false) Map<String, String> body) {
        appointmentService.staffCancel(id, body == null ? null : body.get("reason"));
        return ApiResponse.ok();
    }
}
