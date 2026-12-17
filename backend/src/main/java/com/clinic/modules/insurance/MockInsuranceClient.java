package com.clinic.modules.insurance;

import com.clinic.modules.system.service.ConfigService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

import static com.clinic.modules.insurance.InsuranceModels.*;

/**
 * 演示用医保平台。通过 insurance.mock.mode 切换 NORMAL/FAIL/TIMEOUT/NETWORK/UNKNOWN，
 * 便于在无真实医保接口的环境里演示全部异常分支。
 */
@Service
public class MockInsuranceClient implements InsuranceClient {

    private final ConfigService configService;
    private final Map<String, PreSettleResp> preSettles = new ConcurrentHashMap<>();
    private final Map<String, SettleResp> settlements = new ConcurrentHashMap<>();
    private final Map<String, AtomicInteger> queryCounts = new ConcurrentHashMap<>();

    public MockInsuranceClient(ConfigService configService) {
        this.configService = configService;
    }

    @Override
    public PreSettleResp preSettle(PreSettleReq req) {
        PreSettleResp existing = preSettles.get(req.requestNo());
        if (existing != null) {
            return existing;
        }
        PreSettleResp response = calculate(req);
        preSettles.put(req.requestNo(), response);
        String mode = mode();
        if ("FAIL".equals(mode)) {
            throw new InsuranceException(InsuranceException.Kind.BUSINESS, "MOCK-1001",
                    "参保状态异常或待遇校验未通过（演示）");
        }
        if ("NETWORK".equals(mode)) {
            throw new InsuranceException(InsuranceException.Kind.NETWORK, "MOCK-NET",
                    "医保网络连接中断（演示）");
        }
        if ("TIMEOUT".equals(mode) || "UNKNOWN".equals(mode)) {
            throw new InsuranceException(InsuranceException.Kind.TIMEOUT, "MOCK-TIMEOUT",
                    "医保接口响应超时（演示）");
        }
        return response;
    }

    @Override
    public SettleResp settle(SettleReq req) {
        SettleResp cached = settlements.get(req.requestNo());
        if (cached != null) {
            return cached;
        }
        PreSettleResp pre = preSettles.get(req.requestNo());
        String mode = mode();
        if ("FAIL".equals(mode)) {
            throw new InsuranceException(InsuranceException.Kind.BUSINESS, "MOCK-2001",
                    "医保正式结算失败：费用明细不符合医保目录（演示）");
        }
        if ("NETWORK".equals(mode)) {
            throw new InsuranceException(InsuranceException.Kind.NETWORK, "MOCK-NET",
                    "医保网络连接中断（演示）");
        }
        if ("TIMEOUT".equals(mode) || "UNKNOWN".equals(mode)) {
            throw new InsuranceException(InsuranceException.Kind.TIMEOUT, "MOCK-TIMEOUT",
                    "医保正式结算响应超时（演示）");
        }
        SettleResp response = new SettleResp(
                pre == null ? req.tradeNo() : pre.tradeNo(),
                "MOCK-SETTLE-" + Math.abs(req.requestNo().hashCode()),
                pre == null ? req.totalAmount() : pre.totalAmount(),
                pre == null ? req.insuranceAmount() : pre.insuranceAmount(),
                pre == null ? req.selfAmount() : pre.selfAmount());
        settlements.put(req.requestNo(), response);
        return response;
    }

    @Override
    public QueryResp query(String requestNo) {
        SettleResp settled = settlements.get(requestNo);
        if (settled != null) {
            return new QueryResp("SUCCESS", settled, null, null);
        }
        String mode = mode();
        if ("TIMEOUT".equals(mode)) {
            return new QueryResp("PROCESSING", null, null, "医保平台仍在处理，请稍后再查");
        }
        PreSettleResp pre = preSettles.get(requestNo);
        if (pre == null) {
            return new QueryResp("NOT_FOUND", null, "MOCK-404", "未找到该笔交易");
        }
        int times = queryCounts.computeIfAbsent(requestNo, k -> new AtomicInteger()).incrementAndGet();
        if ("UNKNOWN".equals(mode) && times < 2) {
            return new QueryResp("PROCESSING", null, null, "医保平台处理中，请稍后再查");
        }
        SettleResp response = new SettleResp(pre.tradeNo(),
                "MOCK-SETTLE-" + Math.abs(requestNo.hashCode()),
                pre.totalAmount(), pre.insuranceAmount(), pre.selfAmount());
        settlements.put(requestNo, response);
        return new QueryResp("SUCCESS", response, null, null);
    }

    @Override
    public ReverseResp reverse(ReverseReq req) {
        String mode = mode();
        if ("FAIL".equals(mode)) {
            return new ReverseResp(false, "医保冲正失败：原交易状态不允许冲正（演示）");
        }
        if ("TIMEOUT".equals(mode)) {
            throw new InsuranceException(InsuranceException.Kind.TIMEOUT, "MOCK-TIMEOUT",
                    "医保冲正响应超时（演示）");
        }
        if ("NETWORK".equals(mode)) {
            throw new InsuranceException(InsuranceException.Kind.NETWORK, "MOCK-NET",
                    "医保网络连接中断（演示）");
        }
        return new ReverseResp(true, null);
    }

    private PreSettleResp calculate(PreSettleReq req) {
        BigDecimal insurance = BigDecimal.ZERO;
        List<ItemResult> results = req.items().stream().map(item -> {
            BigDecimal rate = rate(item.category(), item.itemType());
            BigDecimal itemInsurance = item.amount().multiply(rate).setScale(2, RoundingMode.HALF_UP);
            return new ItemResult(item.itemName(), item.amount(), itemInsurance,
                    item.amount().subtract(itemInsurance), item.category());
        }).toList();
        for (ItemResult result : results) {
            insurance = insurance.add(result.insuranceAmount());
        }
        if (insurance.compareTo(req.totalAmount()) > 0) {
            insurance = req.totalAmount();
        }
        return new PreSettleResp("MOCK-TRADE-" + Math.abs(req.requestNo().hashCode()),
                req.totalAmount(), insurance, req.totalAmount().subtract(insurance),
                "城乡居民门诊统筹（演示）", results);
    }

    private BigDecimal rate(String category, String itemType) {
        if ("LAB".equalsIgnoreCase(itemType)) {
            return new BigDecimal("0.70");
        }
        if (category == null) {
            return BigDecimal.ZERO;
        }
        return switch (category.trim().toUpperCase()) {
            case "甲", "A", "1" -> new BigDecimal("0.80");
            case "乙", "B", "2" -> new BigDecimal("0.60");
            default -> BigDecimal.ZERO;
        };
    }

    private String mode() {
        String value = configService.get("insurance.mock.mode", "NORMAL");
        return value == null ? "NORMAL" : value.trim().toUpperCase();
    }
}
