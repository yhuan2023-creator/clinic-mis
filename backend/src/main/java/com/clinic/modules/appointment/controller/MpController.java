package com.clinic.modules.appointment.controller;

import com.clinic.common.api.ApiResponse;
import com.clinic.modules.appointment.dto.AppointmentDtos;
import com.clinic.modules.appointment.dto.MpDtos;
import com.clinic.modules.appointment.dto.ScheduleDtos;
import com.clinic.modules.appointment.service.AppointmentService;
import com.clinic.modules.appointment.service.MpPatientService;
import com.clinic.modules.appointment.service.ScheduleService;
import jakarta.validation.Valid;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mp")
public class MpController {

    private final MpPatientService mpPatientService;
    private final ScheduleService scheduleService;
    private final AppointmentService appointmentService;
    private final JdbcTemplate jdbcTemplate;

    public MpController(MpPatientService mpPatientService, ScheduleService scheduleService,
                        AppointmentService appointmentService, JdbcTemplate jdbcTemplate) {
        this.mpPatientService = mpPatientService;
        this.scheduleService = scheduleService;
        this.appointmentService = appointmentService;
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/patients")
    @PreAuthorize("hasAuthority('mp:patient')")
    public ApiResponse<List<MpDtos.PatientView>> patients() {
        return ApiResponse.ok(mpPatientService.list());
    }

    @PostMapping("/patients")
    @PreAuthorize("hasAuthority('mp:patient')")
    public ApiResponse<MpDtos.PatientView> bind(@Valid @RequestBody MpDtos.BindReq req) {
        return ApiResponse.ok(mpPatientService.bind(req));
    }

    @PostMapping("/patients/{patientId}/default")
    @PreAuthorize("hasAuthority('mp:patient')")
    public ApiResponse<Void> setDefault(@PathVariable Long patientId) {
        mpPatientService.setDefault(patientId);
        return ApiResponse.ok();
    }

    @DeleteMapping("/patients/{patientId}")
    @PreAuthorize("hasAuthority('mp:patient')")
    public ApiResponse<Void> unbind(@PathVariable Long patientId) {
        mpPatientService.unbind(patientId);
        return ApiResponse.ok();
    }

    @GetMapping("/departments")
    @PreAuthorize("hasAuthority('mp:appointment')")
    public ApiResponse<List<Map<String, Object>>> departments() {
        return ApiResponse.ok(jdbcTemplate.queryForList(
                "SELECT id, code, name FROM department WHERE status = 1 ORDER BY sort_no, id"));
    }

    @GetMapping("/doctors")
    @PreAuthorize("hasAuthority('mp:appointment')")
    public ApiResponse<List<Map<String, Object>>> doctors(@RequestParam(required = false) Long deptId) {
        StringBuilder sql = new StringBuilder("""
                SELECT DISTINCT u.id, u.real_name AS realName, u.dept_id AS deptId, d.name AS deptName
                  FROM sys_user u
                  JOIN sys_user_role ur ON ur.user_id = u.id
                  JOIN sys_role r ON r.id = ur.role_id
                  JOIN department d ON d.id = u.dept_id
                 WHERE r.code = 'DOCTOR' AND u.status = 1
                """);
        java.util.List<Object> args = new java.util.ArrayList<>();
        if (deptId != null) {
            sql.append(" AND u.dept_id = ?");
            args.add(deptId);
        }
        sql.append(" ORDER BY u.dept_id, u.id");
        return ApiResponse.ok(jdbcTemplate.queryForList(sql.toString(), args.toArray()));
    }

    @GetMapping("/schedules")
    @PreAuthorize("hasAuthority('mp:appointment')")
    public ApiResponse<List<ScheduleDtos.ScheduleView>> schedules(
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) Long deptId,
            @RequestParam(required = false) LocalDate date) {
        LocalDate from = date == null ? LocalDate.now() : date;
        return ApiResponse.ok(scheduleService.list(from, date == null ? from.plusDays(7) : date, doctorId, deptId));
    }

    @GetMapping("/schedules/{id}/slots")
    @PreAuthorize("hasAuthority('mp:appointment')")
    public ApiResponse<List<ScheduleDtos.SlotView>> slots(@PathVariable Long id) {
        return ApiResponse.ok(scheduleService.slots(id));
    }

    @GetMapping("/appointments")
    @PreAuthorize("hasAuthority('mp:appointment')")
    public ApiResponse<List<AppointmentDtos.AppointmentView>> appointments(
            @RequestParam(required = false) String status) {
        return ApiResponse.ok(appointmentService.myList(status));
    }

    @PostMapping("/appointments")
    @PreAuthorize("hasAuthority('mp:appointment')")
    public ApiResponse<AppointmentDtos.AppointmentView> book(
            @Valid @RequestBody AppointmentDtos.BookReq req) {
        return ApiResponse.ok(appointmentService.book(req));
    }

    @PostMapping("/appointments/{id}/cancel")
    @PreAuthorize("hasAuthority('mp:appointment')")
    public ApiResponse<Void> cancel(@PathVariable Long id,
                                    @RequestBody(required = false) Map<String, String> body) {
        appointmentService.cancel(id, body == null ? null : body.get("reason"));
        return ApiResponse.ok();
    }
}
