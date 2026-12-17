package com.clinic.modules.settlement.controller;

import com.clinic.common.api.ApiResponse;
import com.clinic.common.api.PageResult;
import com.clinic.modules.common.Views;
import com.clinic.modules.settlement.dto.SettlementDtos;
import com.clinic.modules.settlement.service.SettlementService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/settlements")
public class SettlementController {

    private final SettlementService settlementService;

    public SettlementController(SettlementService settlementService) {
        this.settlementService = settlementService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('settlement:view')")
    public ApiResponse<PageResult<Views.Settle>> page(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String settleType,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) String keyword) {
        return ApiResponse.ok(settlementService.page(page, size, status, settleType, date, keyword));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('settlement:view')")
    public ApiResponse<Views.Settle> get(@PathVariable Long id) {
        return ApiResponse.ok(settlementService.get(id));
    }

    @GetMapping("/pending")
    @PreAuthorize("hasAuthority('settlement:view')")
    public ApiResponse<java.util.List<Views.PendingBill>> pending(@RequestParam(required = false) String keyword) {
        return ApiResponse.ok(settlementService.pendingBills(keyword));
    }

    @PostMapping("/pre-settle")
    @PreAuthorize("hasAuthority('settlement:create')")
    public ApiResponse<Views.Settle> preSettle(@Valid @RequestBody SettlementDtos.PreSettleReq req) {
        return ApiResponse.ok(settlementService.preSettle(req));
    }

    @PostMapping("/{id}/confirm")
    @PreAuthorize("hasAuthority('settlement:create')")
    public ApiResponse<Views.Settle> confirm(@PathVariable Long id) {
        return ApiResponse.ok(settlementService.confirm(id));
    }

    @PostMapping("/{id}/query")
    @PreAuthorize("hasAuthority('settlement:view')")
    public ApiResponse<Views.Settle> query(@PathVariable Long id) {
        return ApiResponse.ok(settlementService.query(id));
    }

    @PostMapping("/{id}/print")
    @PreAuthorize("hasAuthority('settlement:create')")
    public ApiResponse<Views.Settle> print(@PathVariable Long id) {
        return ApiResponse.ok(settlementService.print(id));
    }
}
