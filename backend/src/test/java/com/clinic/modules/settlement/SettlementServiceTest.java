package com.clinic.modules.settlement.service;

import com.clinic.common.exception.BizException;
import com.clinic.crypto.CryptoService;
import com.clinic.modules.doctor.entity.Drug;
import com.clinic.modules.doctor.entity.Prescription;
import com.clinic.modules.doctor.entity.PrescriptionItem;
import com.clinic.modules.doctor.mapper.DrugMapper;
import com.clinic.modules.doctor.mapper.LabOrderItemMapper;
import com.clinic.modules.doctor.mapper.LabOrderMapper;
import com.clinic.modules.doctor.mapper.PrescriptionItemMapper;
import com.clinic.modules.doctor.mapper.PrescriptionMapper;
import com.clinic.modules.insurance.InsuranceClient;
import com.clinic.modules.patient.entity.Patient;
import com.clinic.modules.patient.mapper.PatientMapper;
import com.clinic.modules.registration.entity.Registration;
import com.clinic.modules.registration.mapper.RegistrationMapper;
import com.clinic.modules.settlement.dto.SettlementDtos;
import com.clinic.modules.settlement.entity.SettleOrder;
import com.clinic.modules.settlement.mapper.InvoiceMapper;
import com.clinic.modules.settlement.mapper.InsuranceRequestLogMapper;
import com.clinic.modules.settlement.mapper.RetryTaskMapper;
import com.clinic.modules.settlement.mapper.SettleDetailMapper;
import com.clinic.modules.settlement.mapper.SettleOrderMapper;
import com.clinic.modules.system.mapper.SysUserMapper;
import com.clinic.security.LoginUser;
import com.clinic.seq.BizNoService;
import com.fasterxml.jackson.databind.ObjectMapper;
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
import java.util.List;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SettlementServiceTest {

    @Mock private SettleOrderMapper settleMapper;
    @Mock private SettleDetailMapper detailMapper;
    @Mock private InsuranceRequestLogMapper requestLogMapper;
    @Mock private InvoiceMapper invoiceMapper;
    @Mock private RetryTaskMapper retryTaskMapper;
    @Mock private PatientMapper patientMapper;
    @Mock private PrescriptionMapper prescriptionMapper;
    @Mock private PrescriptionItemMapper prescriptionItemMapper;
    @Mock private LabOrderMapper labOrderMapper;
    @Mock private LabOrderItemMapper labOrderItemMapper;
    @Mock private RegistrationMapper registrationMapper;
    @Mock private DrugMapper drugMapper;
    @Mock private SysUserMapper userMapper;
    @Mock private InsuranceClient insuranceClient;
    @Mock private CryptoService crypto;
    @Mock private BizNoService bizNoService;
    @Mock private ObjectMapper objectMapper;
    @Mock private DailyCloseService dailyCloseService;

    @InjectMocks
    private SettlementService settlementService;

    private LoginUser cashier;

    @BeforeEach
    void setUp() {
        cashier = new LoginUser(1L, "cashier01", "x", "收费员", 1L, "普内科",
                true, Set.of("settlement:view", "settlement:create"), Set.of("CASHIER"), "SELF");
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(cashier, null, cashier.getAuthorities()));
        lenient().when(dailyCloseService.isClosed(1L, LocalDate.now())).thenReturn(false);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("预结算拒绝非法业务类型")
    void rejectsInvalidBizType() {
        assertThatThrownBy(() -> settlementService.preSettle(
                new SettlementDtos.PreSettleReq("INVALID", 1L, "SELF")))
                .isInstanceOf(BizException.class)
                .hasMessageContaining("PRESCRIPTION 或 LAB");
    }

    @Test
    @DisplayName("收费员完成日结后不能继续预结算")
    void rejectsClosedDay() {
        when(dailyCloseService.isClosed(1L, LocalDate.now())).thenReturn(true);

        assertThatThrownBy(() -> settlementService.preSettle(
                new SettlementDtos.PreSettleReq("PRESCRIPTION", 1L, "SELF")))
                .isInstanceOf(BizException.class)
                .hasMessageContaining("日结");
    }

    @Test
    @DisplayName("存在结果未知的结算单时禁止直接重发")
    void rejectsUnknownExisting() {
        SettleOrder existing = new SettleOrder();
        existing.setId(5L);
        existing.setStatus("UNKNOWN");
        existing.setSettleNo("JS202611230001");
        when(settleMapper.selectOne(any())).thenReturn(existing);

        assertThatThrownBy(() -> settlementService.preSettle(
                new SettlementDtos.PreSettleReq("PRESCRIPTION", 1L, "SELF")))
                .isInstanceOf(BizException.class)
                .hasMessageContaining("结果未知");
    }

    @Test
    @DisplayName("医保结算前必须登记医保人员编号")
    void rejectsPatientWithoutInsuranceNo() {
        Prescription prescription = new Prescription();
        prescription.setId(1L);
        prescription.setStatus("UNPAID");
        prescription.setPrescriptionNo("CF202611230001");
        prescription.setRegistrationId(10L);
        prescription.setPatientId(20L);
        prescription.setTotalAmount(new BigDecimal("10.00"));

        Registration registration = new Registration();
        registration.setId(10L);
        registration.setStatus("IN_TREATMENT");

        PrescriptionItem item = new PrescriptionItem();
        item.setId(100L);
        item.setPrescriptionId(1L);
        item.setDrugId(30L);
        item.setDrugName("阿莫西林");
        item.setPrice(new BigDecimal("10.00"));
        item.setQuantity(1);
        item.setAmount(new BigDecimal("10.00"));

        Drug drug = new Drug();
        drug.setId(30L);
        drug.setCategory("甲");

        Patient patient = new Patient();
        patient.setId(20L);
        patient.setName("张三");

        when(settleMapper.selectOne(any())).thenReturn(null);
        when(prescriptionMapper.selectById(1L)).thenReturn(prescription);
        when(registrationMapper.selectById(10L)).thenReturn(registration);
        when(prescriptionItemMapper.selectList(any())).thenReturn(List.of(item));
        when(drugMapper.selectBatchIds(any())).thenReturn(List.of(drug));
        when(patientMapper.selectById(20L)).thenReturn(patient);

        assertThatThrownBy(() -> settlementService.preSettle(
                new SettlementDtos.PreSettleReq("PRESCRIPTION", 1L, "INSURANCE")))
                .isInstanceOf(BizException.class)
                .hasMessageContaining("未登记医保人员编号");
    }

    @Test
    @DisplayName("确认接口对 UNKNOWN/FAILED/REVERSED/SETTLING 状态全部拒绝")
    void confirmRejectsNonPendingStatuses() {
        for (String status : List.of("UNKNOWN", "FAILED", "REVERSED", "SETTLING")) {
            SettleOrder order = new SettleOrder();
            order.setId(1L);
            order.setStatus(status);
            order.setSettleNo("JS202611230001");
            when(settleMapper.selectById(1L)).thenReturn(order);

            assertThatThrownBy(() -> settlementService.confirm(1L))
                    .isInstanceOf(BizException.class);
        }
    }

    @Test
    @DisplayName("收费员不能查看其他收费员的结算单")
    void cashierCannotViewOthersSettlement() {
        SettleOrder order = new SettleOrder();
        order.setId(1L);
        order.setCashierId(99L);
        order.setPatientId(20L);
        order.setStatus("SUCCESS");
        when(settleMapper.selectById(1L)).thenReturn(order);

        assertThatThrownBy(() -> settlementService.get(1L))
                .isInstanceOf(BizException.class)
                .hasMessageContaining("无权查看");
    }
}
