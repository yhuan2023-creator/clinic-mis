package com.clinic.modules.settlement.controller;

import com.clinic.common.api.ApiResponse;
import com.clinic.modules.settlement.entity.DailyClose;
import com.clinic.modules.settlement.service.DailyCloseService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/daily-close")
public class DailyCloseController {

    private final DailyCloseService dailyCloseService;

    public DailyCloseController(DailyCloseService dailyCloseService) {
        this.dailyCloseService = dailyCloseService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('report:close')")
    public ApiResponse<List<DailyClose>> list(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ApiResponse.ok(dailyCloseService.list(date));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('report:close')")
    public ApiResponse<DailyClose> close(@RequestBody(required = false) Map<String, String> body) {
        LocalDate date = body != null && body.get("date") != null && !body.get("date").isBlank()
                ? LocalDate.parse(body.get("date")) : LocalDate.now();
        return ApiResponse.ok(dailyCloseService.close(date));
    }
}
