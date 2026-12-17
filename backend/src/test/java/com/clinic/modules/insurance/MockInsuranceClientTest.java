package com.clinic.modules.insurance;

import com.clinic.modules.system.service.ConfigService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MockInsuranceClientTest {

    @Mock
    private ConfigService configService;

    private MockInsuranceClient client;

    @BeforeEach
    void setUp() {
        client = new MockInsuranceClient(configService);
    }

    private void mode(String mode) {
        when(configService.get("insurance.mock.mode", "NORMAL")).thenReturn(mode);
    }

    private InsuranceModels.PreSettleReq request(String requestNo, String total, List<InsuranceModels.Item> items) {
        return new InsuranceModels.PreSettleReq(requestNo, "张三", "110101199001011234", "YB001",
                new BigDecimal(total), items);
    }

    @Test
    @DisplayName("甲类80%、乙类60%、丙类0%、检验70%，金额四舍五入到分")
    void calculateRates() {
        mode("NORMAL");
        List<InsuranceModels.Item> items = List.of(
                new InsuranceModels.Item("DRUG", "甲类药", "甲", new BigDecimal("100.00")),
                new InsuranceModels.Item("DRUG", "乙类药", "乙", new BigDecimal("50.00")),
                new InsuranceModels.Item("DRUG", "丙类药", "丙", new BigDecimal("20.00")),
                new InsuranceModels.Item("LAB", "血常规", "LAB", new BigDecimal("10.00")));

        InsuranceModels.PreSettleResp resp = client.preSettle(request("REQ-RATE", "180.00", items));

        assertThat(resp.insuranceAmount()).isEqualByComparingTo("117.00");
        assertThat(resp.selfAmount()).isEqualByComparingTo("63.00");
        assertThat(resp.planName()).contains("城乡居民");
        assertThat(resp.items()).hasSize(4);
    }

    @Test
    @DisplayName("报销金额不会超过总金额")
    void insuranceCappedAtTotal() {
        mode("NORMAL");
        List<InsuranceModels.Item> items = List.of(
                new InsuranceModels.Item("DRUG", "甲类药", "甲", new BigDecimal("100.00")));

        InsuranceModels.PreSettleResp resp = client.preSettle(request("REQ-CAP", "10.00", items));

        assertThat(resp.insuranceAmount()).isEqualByComparingTo("10.00");
        assertThat(resp.selfAmount()).isEqualByComparingTo("0.00");
    }

    @Test
    @DisplayName("FAIL 模式在预结算抛医保业务失败")
    void failMode() {
        mode("FAIL");
        List<InsuranceModels.Item> items = List.of(
                new InsuranceModels.Item("DRUG", "甲类药", "甲", new BigDecimal("10.00")));

        assertThatThrownBy(() -> client.preSettle(request("REQ-FAIL", "10.00", items)))
                .isInstanceOfSatisfying(InsuranceException.class,
                        ex -> assertThat(ex.getKind()).isEqualTo(InsuranceException.Kind.BUSINESS));
    }

    @Test
    @DisplayName("TIMEOUT 与 NETWORK 模式抛出对应异常类型")
    void timeoutAndNetworkModes() {
        List<InsuranceModels.Item> items = List.of(
                new InsuranceModels.Item("DRUG", "甲类药", "甲", new BigDecimal("10.00")));
        mode("TIMEOUT");
        assertThatThrownBy(() -> client.preSettle(request("REQ-TIMEOUT", "10.00", items)))
                .isInstanceOfSatisfying(InsuranceException.class,
                        ex -> assertThat(ex.getKind()).isEqualTo(InsuranceException.Kind.TIMEOUT));

        MockInsuranceClient network = new MockInsuranceClient(configService);
        when(configService.get("insurance.mock.mode", "NORMAL")).thenReturn("NETWORK");
        assertThatThrownBy(() -> network.preSettle(request("REQ-NET", "10.00", items)))
                .isInstanceOfSatisfying(InsuranceException.class,
                        ex -> assertThat(ex.getKind()).isEqualTo(InsuranceException.Kind.NETWORK));
    }

    @Test
    @DisplayName("UNKNOWN 模式第一次查询返回处理中，第二次返回成功，且不会重复生成交易")
    void unknownQueryBecomesSuccess() {
        mode("UNKNOWN");
        List<InsuranceModels.Item> items = List.of(
                new InsuranceModels.Item("DRUG", "甲类药", "甲", new BigDecimal("10.00")));
        assertThatThrownBy(() -> client.preSettle(request("REQ-UNKNOWN", "10.00", items)))
                .isInstanceOf(InsuranceException.class);

        InsuranceModels.QueryResp first = client.query("REQ-UNKNOWN");
        InsuranceModels.QueryResp second = client.query("REQ-UNKNOWN");
        InsuranceModels.QueryResp third = client.query("REQ-UNKNOWN");

        assertThat(first.status()).isEqualTo("PROCESSING");
        assertThat(second.status()).isEqualTo("SUCCESS");
        assertThat(third.status()).isEqualTo("SUCCESS");
        assertThat(second.data().settleNo()).isEqualTo(third.data().settleNo());
    }

    @Test
    @DisplayName("预结算后正式结算幂等，重复提交返回同一结算号")
    void settleIsIdempotent() {
        mode("NORMAL");
        List<InsuranceModels.Item> items = List.of(
                new InsuranceModels.Item("DRUG", "甲类药", "甲", new BigDecimal("100.00")));
        InsuranceModels.PreSettleResp pre = client.preSettle(request("REQ-SETTLE", "100.00", items));
        InsuranceModels.SettleReq req = new InsuranceModels.SettleReq("REQ-SETTLE", pre.tradeNo(),
                "张三", "110101199001011234", "YB001", pre.totalAmount(),
                pre.insuranceAmount(), pre.selfAmount());

        InsuranceModels.SettleResp first = client.settle(req);
        InsuranceModels.SettleResp second = client.settle(req);

        assertThat(first.settleNo()).startsWith("MOCK-SETTLE-");
        assertThat(second.settleNo()).isEqualTo(first.settleNo());
        assertThat(client.query("REQ-SETTLE").status()).isEqualTo("SUCCESS");
    }

    @Test
    @DisplayName("冲正失败返回 success=false，超时抛异常")
    void reverseFailure() {
        mode("FAIL");
        InsuranceModels.ReverseResp fail = client.reverse(new InsuranceModels.ReverseReq(
                "REQ-REV", "T1", "S1", new BigDecimal("10.00")));
        assertThat(fail.success()).isFalse();
        assertThat(fail.failReason()).contains("冲正失败");

        mode("TIMEOUT");
        assertThatThrownBy(() -> client.reverse(new InsuranceModels.ReverseReq(
                "REQ-REV2", "T1", "S1", new BigDecimal("10.00"))))
                .isInstanceOfSatisfying(InsuranceException.class,
                        ex -> assertThat(ex.getKind()).isEqualTo(InsuranceException.Kind.TIMEOUT));
    }
}
