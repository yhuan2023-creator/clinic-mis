package com.clinic.modules.appointment.controller;

import com.clinic.common.api.ApiResponse;
import com.clinic.modules.appointment.dto.ScheduleDtos;
import com.clinic.modules.appointment.service.ScheduleService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/schedules")
public class ScheduleController {

    private final ScheduleService scheduleService;

    public ScheduleController(ScheduleService scheduleService) {
        this.scheduleService = scheduleService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('appointment:view')")
    public ApiResponse<List<ScheduleDtos.ScheduleView>> list(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) Long deptId) {
        return ApiResponse.ok(scheduleService.list(from, to, doctorId, deptId));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('appointment:manage')")
    public ApiResponse<ScheduleDtos.ScheduleView> create(@Valid @RequestBody ScheduleDtos.ScheduleReq req) {
        return ApiResponse.ok(scheduleService.create(req));
    }

    @PostMapping("/{id}/close")
    @PreAuthorize("hasAuthority('appointment:manage')")
    public ApiResponse<Void> close(@PathVariable Long id) {
        scheduleService.close(id);
        return ApiResponse.ok();
    }

    @GetMapping("/{id}/slots")
    @PreAuthorize("hasAuthority('appointment:view')")
    public ApiResponse<List<ScheduleDtos.SlotView>> slots(@PathVariable Long id) {
        return ApiResponse.ok(scheduleService.slots(id));
    }
}
