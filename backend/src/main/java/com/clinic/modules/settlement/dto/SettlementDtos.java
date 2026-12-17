package com.clinic.modules.settlement.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public final class SettlementDtos {

    private SettlementDtos() {
    }

    public record PreSettleReq(@NotBlank String bizType, @NotNull Long bizId,
                               @NotBlank String settleType) {
    }

    public record RefundReq(@NotNull Long settleId, @NotBlank String reason) {
    }
}
