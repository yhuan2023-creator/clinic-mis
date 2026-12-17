package com.clinic.modules.settlement.controller;

import com.clinic.common.api.ApiResponse;
import com.clinic.common.api.PageResult;
import com.clinic.modules.common.Views;
import com.clinic.modules.settlement.dto.SettlementDtos;
import com.clinic.modules.settlement.service.RefundService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/refunds")
public class RefundController {

    private final RefundService refundService;

    public RefundController(RefundService refundService) {
        this.refundService = refundService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('settlement:refund')")
    public ApiResponse<PageResult<Views.Refund>> page(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String keyword) {
        return ApiResponse.ok(refundService.page(page, size, status, keyword));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('settlement:refund')")
    public ApiResponse<Views.Refund> refund(@Valid @RequestBody SettlementDtos.RefundReq req) {
        return ApiResponse.ok(refundService.refund(req));
    }

    @PostMapping("/{id}/retry")
    @PreAuthorize("hasAuthority('settlement:refund')")
    public ApiResponse<Views.Refund> retry(@PathVariable Long id) {
        return ApiResponse.ok(refundService.retry(id));
    }
}
