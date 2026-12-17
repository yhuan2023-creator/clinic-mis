package com.clinic.modules.insurance;

import java.math.BigDecimal;
import java.util.List;

public final class InsuranceModels {

    private InsuranceModels() {
    }

    public record Item(String itemType, String itemName, String category, BigDecimal amount) {
    }

    public record PreSettleReq(String requestNo, String patientName, String idCard, String insuranceNo,
                               BigDecimal totalAmount, List<Item> items) {
    }

    public record ItemResult(String itemName, BigDecimal amount, BigDecimal insuranceAmount,
                             BigDecimal selfAmount, String category) {
    }

    public record PreSettleResp(String tradeNo, BigDecimal totalAmount, BigDecimal insuranceAmount,
                                BigDecimal selfAmount, String planName, List<ItemResult> items) {
    }

    public record SettleReq(String requestNo, String tradeNo, String patientName, String idCard,
                            String insuranceNo, BigDecimal totalAmount, BigDecimal insuranceAmount,
                            BigDecimal selfAmount) {
    }

    public record SettleResp(String tradeNo, String settleNo, BigDecimal totalAmount,
                             BigDecimal insuranceAmount, BigDecimal selfAmount) {
    }

    public record QueryResp(String status, SettleResp data, String failCode, String failReason) {
    }

    public record ReverseReq(String requestNo, String tradeNo, String settleNo, BigDecimal amount) {
    }

    public record ReverseResp(boolean success, String failReason) {
    }
}
