package com.clinic.modules.settlement.service;

import com.clinic.common.exception.BizException;
import com.clinic.modules.common.Views;
import com.clinic.modules.doctor.entity.Prescription;
import com.clinic.modules.doctor.mapper.LabOrderMapper;
import com.clinic.modules.doctor.mapper.PrescriptionMapper;
import com.clinic.modules.insurance.InsuranceClient;
import com.clinic.modules.insurance.InsuranceModels;
import com.clinic.modules.patient.mapper.PatientMapper;
import com.clinic.modules.settlement.dto.SettlementDtos;
import com.clinic.modules.settlement.entity.Invoice;
import com.clinic.modules.settlement.entity.RefundOrder;
import com.clinic.modules.settlement.entity.SettleOrder;
import com.clinic.modules.settlement.mapper.InvoiceMapper;
import com.clinic.modules.settlement.mapper.RefundOrderMapper;
import com.clinic.modules.settlement.mapper.SettleOrderMapper;
import com.clinic.modules.system.mapper.SysUserMapper;
import com.clinic.security.LoginUser;
import com.clinic.seq.BizNoService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RefundServiceTest {

    @Mock private RefundOrderMapper refundMapper;
    @Mock private SettleOrderMapper settleMapper;
    @Mock private InvoiceMapper invoiceMapper;
    @Mock private PrescriptionMapper prescriptionMapper;
    @Mock private LabOrderMapper labOrderMapper;
    @Mock private PatientMapper patientMapper;
    @Mock private SysUserMapper userMapper;
    @Mock private InsuranceClient insuranceClient;
    @Mock private BizNoService bizNoService;
    @Mock private SettlementService settlementService;
    @Mock private DailyCloseService dailyCloseService;

    @InjectMocks
    private RefundService refundService;

    private LoginUser cashier;

    @BeforeEach
    void setUp() {
        cashier = new LoginUser(1L, "cashier01", "x", "收费员", 1L, "普内科",
                true, Set.of("settlement:refund"), Set.of("CASHIER"), "SELF");
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(cashier, null, cashier.getAuthorities()));
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private SettleOrder successSettle(String type, Long cashierId) {
        SettleOrder settle = new SettleOrder();
        settle.setId(1L);
        settle.setSettleNo("JS202611230001");
        settle.setStatus("SUCCESS");
        settle.setSettleType(type);
        settle.setBizType("PRESCRIPTION");
        settle.setBizId(50L);
        settle.setCashierId(cashierId);
        settle.setTotalAmount(new BigDecimal("50.00"));
        settle.setInsuranceAmount("INSURANCE".equals(type) ? new BigDecimal("40.00") : BigDecimal.ZERO);
        settle.setSelfAmount("INSURANCE".equals(type) ? new BigDecimal("10.00") : new BigDecimal("50.00"));
        settle.setInsuranceTradeNo("T1");
        settle.setInsuranceSettleNo("S1");
        settle.setPaidAt(LocalDateTime.now());
        return settle;
    }

    @Test
    @DisplayName("未结算成功的单据不能退费")
    void rejectsUnsuccessfulSettle() {
        SettleOrder settle = successSettle("SELF", 1L);
        settle.setStatus("PENDING");
        when(settleMapper.selectById(1L)).thenReturn(settle);

        assertThatThrownBy(() -> refundService.refund(new SettlementDtos.RefundReq(1L, "患者要求")))
                .isInstanceOf(BizException.class)
                .hasMessageContaining("只有结算成功的单据");
    }

    @Test
    @DisplayName("收费员不能退其他收费员的结算单")
    void rejectsOtherCashier() {
        when(settleMapper.selectById(1L)).thenReturn(successSettle("SELF", 99L));

        assertThatThrownBy(() -> refundService.refund(new SettlementDtos.RefundReq(1L, "患者要求")))
                .isInstanceOf(BizException.class)
                .hasMessageContaining("无权退费");
    }

    @Test
    @DisplayName("原收费员完成日结后，退费转财务人工处理")
    void rejectsClosedDay() {
        when(settleMapper.selectById(1L)).thenReturn(successSettle("SELF", 1L));
        when(dailyCloseService.isClosed(1L, LocalDate.now())).thenReturn(true);

        assertThatThrownBy(() -> refundService.refund(new SettlementDtos.RefundReq(1L, "患者要求")))
                .isInstanceOf(BizException.class)
                .hasMessageContaining("数据已锁定");
    }

    @Test
    @DisplayName("已发药处方不能直接退费")
    void rejectsDispensedPrescription() {
        when(settleMapper.selectById(1L)).thenReturn(successSettle("SELF", 1L));
        lenient().when(dailyCloseService.isClosed(1L, LocalDate.now())).thenReturn(false);
        when(refundMapper.selectOne(any())).thenReturn(null);
        Prescription prescription = new Prescription();
        prescription.setId(50L);
        prescription.setStatus("DISPENSED");
        when(prescriptionMapper.selectById(50L)).thenReturn(prescription);

        assertThatThrownBy(() -> refundService.refund(new SettlementDtos.RefundReq(1L, "患者要求")))
                .isInstanceOf(BizException.class)
                .hasMessageContaining("已发药");
    }

    @Test
    @DisplayName("医保冲正失败时退费单挂起为 MANUAL，且不执行本地退款")
    void insuranceReverseFailureMarksManual() {
        SettleOrder settle = successSettle("INSURANCE", 1L);
        when(settleMapper.selectById(1L)).thenReturn(settle);
        lenient().when(dailyCloseService.isClosed(1L, LocalDate.now())).thenReturn(false);
        when(refundMapper.selectOne(any())).thenReturn(null);
        Prescription prescription = new Prescription();
        prescription.setId(50L);
        prescription.setStatus("UNPAID");
        when(prescriptionMapper.selectById(50L)).thenReturn(prescription);
        when(bizNoService.next("TK")).thenReturn("TK202611230001");
        final RefundOrder[] inserted = new RefundOrder[1];
        doAnswer(inv -> {
            RefundOrder refund = inv.getArgument(0);
            refund.setId(7L);
            inserted[0] = refund;
            return 1;
        }).when(refundMapper).insert(any(RefundOrder.class));
        when(refundMapper.selectById(7L)).thenAnswer(inv -> inserted[0]);
        when(insuranceClient.reverse(any())).thenReturn(new InsuranceModels.ReverseResp(false, "冲正被医保拒绝"));

        Views.Refund view = refundService.refund(new SettlementDtos.RefundReq(1L, "患者要求"));

        assertThat(view.status()).isEqualTo("MANUAL");
        assertThat(view.failReason()).contains("冲正被医保拒绝");
        assertThat(settle.getStatus()).isEqualTo("SUCCESS");
    }

    @Test
    @DisplayName("自费退费直接完成：结算单冲正、票据作废、处方回到未结算")
    void selfRefundCompletesAndVoidsInvoice() {
        SettleOrder settle = successSettle("SELF", 1L);
        when(settleMapper.selectById(1L)).thenReturn(settle);
        lenient().when(dailyCloseService.isClosed(1L, LocalDate.now())).thenReturn(false);
        when(refundMapper.selectOne(any())).thenReturn(null);
        Prescription prescription = new Prescription();
        prescription.setId(50L);
        prescription.setStatus("UNPAID");
        when(prescriptionMapper.selectById(50L)).thenReturn(prescription);
        when(bizNoService.next("TK")).thenReturn("TK202611230001");
        final RefundOrder[] inserted = new RefundOrder[1];
        doAnswer(inv -> {
            RefundOrder refund = inv.getArgument(0);
            refund.setId(8L);
            inserted[0] = refund;
            return 1;
        }).when(refundMapper).insert(any(RefundOrder.class));
        when(refundMapper.selectById(8L)).thenAnswer(inv -> inserted[0]);
        Invoice invoice = new Invoice();
        invoice.setId(3L);
        invoice.setSettleId(1L);
        invoice.setStatus("NORMAL");
        when(invoiceMapper.selectOne(any())).thenReturn(invoice);

        Views.Refund view = refundService.refund(new SettlementDtos.RefundReq(1L, "患者要求"));

        assertThat(view.status()).isEqualTo("SUCCESS");
        assertThat(settle.getStatus()).isEqualTo("REVERSED");
        assertThat(invoice.getStatus()).isEqualTo("VOID");
        assertThat(prescription.getStatus()).isEqualTo("UNPAID");
    }
}
