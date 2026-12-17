package com.clinic.modules.settlement.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.clinic.common.api.PageResult;
import com.clinic.common.audit.Audit;
import com.clinic.common.exception.BizException;
import com.clinic.common.util.SecurityUtils;
import com.clinic.modules.common.Views;
import com.clinic.modules.doctor.entity.LabOrder;
import com.clinic.modules.doctor.entity.Prescription;
import com.clinic.modules.doctor.mapper.LabOrderMapper;
import com.clinic.modules.doctor.mapper.PrescriptionMapper;
import com.clinic.modules.insurance.InsuranceClient;
import com.clinic.modules.insurance.InsuranceException;
import com.clinic.modules.insurance.InsuranceModels;
import com.clinic.modules.patient.entity.Patient;
import com.clinic.modules.patient.mapper.PatientMapper;
import com.clinic.modules.settlement.dto.SettlementDtos;
import com.clinic.modules.settlement.entity.Invoice;
import com.clinic.modules.settlement.entity.RefundOrder;
import com.clinic.modules.settlement.entity.SettleOrder;
import com.clinic.modules.settlement.mapper.InvoiceMapper;
import com.clinic.modules.settlement.mapper.RefundOrderMapper;
import com.clinic.modules.settlement.mapper.SettleOrderMapper;
import com.clinic.modules.system.entity.SysUser;
import com.clinic.modules.system.mapper.SysUserMapper;
import com.clinic.security.LoginUser;
import com.clinic.seq.BizNoService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class RefundService {

    private final RefundOrderMapper refundMapper;
    private final SettleOrderMapper settleMapper;
    private final InvoiceMapper invoiceMapper;
    private final PrescriptionMapper prescriptionMapper;
    private final LabOrderMapper labOrderMapper;
    private final PatientMapper patientMapper;
    private final SysUserMapper userMapper;
    private final InsuranceClient insuranceClient;
    private final BizNoService bizNoService;
    private final SettlementService settlementService;
    private final DailyCloseService dailyCloseService;

    public RefundService(RefundOrderMapper refundMapper, SettleOrderMapper settleMapper,
                         InvoiceMapper invoiceMapper, PrescriptionMapper prescriptionMapper,
                         LabOrderMapper labOrderMapper, PatientMapper patientMapper,
                         SysUserMapper userMapper, InsuranceClient insuranceClient,
                         BizNoService bizNoService, SettlementService settlementService,
                         DailyCloseService dailyCloseService) {
        this.refundMapper = refundMapper;
        this.settleMapper = settleMapper;
        this.invoiceMapper = invoiceMapper;
        this.prescriptionMapper = prescriptionMapper;
        this.labOrderMapper = labOrderMapper;
        this.patientMapper = patientMapper;
        this.userMapper = userMapper;
        this.insuranceClient = insuranceClient;
        this.bizNoService = bizNoService;
        this.settlementService = settlementService;
        this.dailyCloseService = dailyCloseService;
    }

    public PageResult<Views.Refund> page(int page, int size, String status, String keyword) {
        LoginUser user = SecurityUtils.current();
        LambdaQueryWrapper<RefundOrder> wrapper = new LambdaQueryWrapper<RefundOrder>()
                .orderByDesc(RefundOrder::getId);
        if (!user.hasRole("ADMIN") && !user.hasRole("FINANCE")) {
            wrapper.eq(RefundOrder::getOperatorId, user.getId());
        }
        if (StringUtils.hasText(status)) {
            wrapper.eq(RefundOrder::getStatus, status.trim().toUpperCase());
        }
        if (StringUtils.hasText(keyword)) {
            wrapper.and(w -> w.like(RefundOrder::getRefundNo, keyword.trim())
                    .or().like(RefundOrder::getReason, keyword.trim()));
        }
        Page<RefundOrder> result = refundMapper.selectPage(new Page<>(page, size), wrapper);
        return PageResult.of(result.getRecords().stream().map(this::toView).toList(),
                result.getTotal(), page, size);
    }

    @Transactional
    @Audit(action = "REFUND_CREATE", module = "settlement", bizType = "REFUND")
    public Views.Refund refund(SettlementDtos.RefundReq req) {
        SettleOrder settle = settleMapper.selectById(req.settleId());
        if (settle == null) {
            throw new BizException(404, "结算单不存在");
        }
        LoginUser user = SecurityUtils.current();
        if (!user.hasRole("ADMIN") && !user.hasRole("FINANCE")
                && !java.util.Objects.equals(user.getId(), settle.getCashierId())) {
            throw new BizException(403, "无权退费其他收费员的结算单");
        }
        if (!"SUCCESS".equals(settle.getStatus())) {
            throw new BizException("只有结算成功的单据才能退费");
        }
        if (settle.getPaidAt() != null
                && dailyCloseService.isClosed(settle.getCashierId(), settle.getPaidAt().toLocalDate())) {
            throw new BizException("该结算单所属收费员已完成日结，数据已锁定，退费请转财务人工处理");
        }
        RefundOrder exists = refundMapper.selectOne(new LambdaQueryWrapper<RefundOrder>()
                .eq(RefundOrder::getSettleId, settle.getId())
                .in(RefundOrder::getStatus, "PENDING", "REVERSED", "SUCCESS", "MANUAL")
                .orderByDesc(RefundOrder::getId).last("LIMIT 1"));
        if (exists != null && "SUCCESS".equals(exists.getStatus())) {
            throw new BizException("该结算单已经退费成功，不能重复退费");
        }
        if (exists != null && ("PENDING".equals(exists.getStatus()) || "REVERSED".equals(exists.getStatus()))) {
            throw new BizException("该结算单已有处理中的退费单，请勿重复提交");
        }

        checkRefundable(settle);

        RefundOrder refund = new RefundOrder();
        refund.setRefundNo(bizNoService.next("TK"));
        refund.setSettleId(settle.getId());
        refund.setRefundType(settle.getSettleType());
        refund.setAmount(settle.getTotalAmount());
        refund.setInsuranceAmount(settle.getInsuranceAmount());
        refund.setSelfAmount(settle.getSelfAmount());
        refund.setStatus("PENDING");
        refund.setReason(req.reason().trim());
        refund.setOperatorId(SecurityUtils.current().getId());
        refundMapper.insert(refund);

        if ("SELF".equals(settle.getSettleType())) {
            completeRefund(refund, settle);
            return toView(require(refund.getId()));
        }
        return reverseInsurance(refund, settle);
    }

    @Transactional
    @Audit(action = "REFUND_RETRY", module = "settlement", bizType = "REFUND")
    public Views.Refund retry(Long refundId) {
        RefundOrder refund = require(refundId);
        LoginUser user = SecurityUtils.current();
        if (!user.hasRole("ADMIN") && !user.hasRole("FINANCE")
                && !java.util.Objects.equals(user.getId(), refund.getOperatorId())) {
            throw new BizException(403, "无权重试其他收费员的退费单");
        }
        if (!"MANUAL".equals(refund.getStatus()) && !"PENDING".equals(refund.getStatus())) {
            throw new BizException("只有挂起或待处理的退费单可以重试");
        }
        SettleOrder settle = settleMapper.selectById(refund.getSettleId());
        if (settle == null) {
            throw new BizException(404, "原结算单不存在");
        }
        return reverseInsurance(refund, settle);
    }

    private Views.Refund reverseInsurance(RefundOrder refund, SettleOrder settle) {
        try {
            InsuranceModels.ReverseResp resp = insuranceClient.reverse(new InsuranceModels.ReverseReq(
                    refund.getRefundNo(), settle.getInsuranceTradeNo(), settle.getInsuranceSettleNo(),
                    refund.getInsuranceAmount()));
            if (!resp.success()) {
                refund.setStatus("MANUAL");
                refund.setFailReason(resp.failReason());
                refundMapper.updateById(refund);
                return toView(require(refund.getId()));
            }
            refund.setStatus("REVERSED");
            refund.setInsuranceTradeNo(settle.getInsuranceTradeNo());
            refund.setFailReason(null);
            refundMapper.updateById(refund);
            completeRefund(refund, settle);
            return toView(require(refund.getId()));
        } catch (InsuranceException ex) {
            refund.setStatus("MANUAL");
            refund.setFailReason("医保冲正失败：" + ex.getMessage());
            refundMapper.updateById(refund);
            return toView(require(refund.getId()));
        }
    }

    private void completeRefund(RefundOrder refund, SettleOrder settle) {
        refund.setStatus("SUCCESS");
        refund.setFailReason(null);
        refundMapper.updateById(refund);

        settle.setStatus("REVERSED");
        settle.setReversedAt(LocalDateTime.now());
        settleMapper.updateById(settle);

        Invoice invoice = invoiceMapper.selectOne(new LambdaQueryWrapper<Invoice>()
                .eq(Invoice::getSettleId, settle.getId()).last("LIMIT 1"));
        if (invoice != null && !"VOID".equals(invoice.getStatus())) {
            invoice.setStatus("VOID");
            invoice.setVoidedAt(LocalDateTime.now());
            invoiceMapper.updateById(invoice);
        }

        if ("PRESCRIPTION".equals(settle.getBizType())) {
            Prescription prescription = prescriptionMapper.selectById(settle.getBizId());
            if (prescription != null && !"DISPENSED".equals(prescription.getStatus())) {
                prescription.setStatus("UNPAID");
                prescription.setSettleType(null);
                prescription.setInsuranceAmount(java.math.BigDecimal.ZERO);
                prescription.setSelfAmount(java.math.BigDecimal.ZERO);
                prescriptionMapper.updateById(prescription);
            } else if (prescription != null) {
                throw new BizException("处方已发药，需要先完成退药再退费");
            }
        } else {
            LabOrder labOrder = labOrderMapper.selectById(settle.getBizId());
            if (labOrder != null && "REPORTED".equals(labOrder.getStatus())) {
                throw new BizException("检验已出报告，需转人工退费");
            }
            if (labOrder != null) {
                labOrder.setPaid(0);
                labOrder.setSettleType(null);
                labOrderMapper.updateById(labOrder);
            }
        }
    }

    private void checkRefundable(SettleOrder settle) {
        if ("PRESCRIPTION".equals(settle.getBizType())) {
            Prescription prescription = prescriptionMapper.selectById(settle.getBizId());
            if (prescription != null && "DISPENSED".equals(prescription.getStatus())) {
                throw new BizException("处方已发药，需要先完成退药再退费");
            }
        } else {
            LabOrder labOrder = labOrderMapper.selectById(settle.getBizId());
            if (labOrder != null && "REPORTED".equals(labOrder.getStatus())) {
                throw new BizException("检验已出报告，需转人工退费");
            }
        }
    }

    public RefundOrder require(Long id) {
        RefundOrder refund = refundMapper.selectById(id);
        if (refund == null) {
            throw new BizException(404, "退费单不存在");
        }
        return refund;
    }

    public Views.Refund toView(RefundOrder refund) {
        SettleOrder settle = settleMapper.selectById(refund.getSettleId());
        SysUser operator = refund.getOperatorId() == null ? null : userMapper.selectById(refund.getOperatorId());
        return new Views.Refund(refund.getId(), refund.getRefundNo(), refund.getSettleId(),
                settle == null ? null : settle.getSettleNo(), refund.getRefundType(), refund.getAmount(),
                refund.getInsuranceAmount(), refund.getSelfAmount(), refund.getStatus(), refund.getReason(),
                operator == null ? null : operator.getRealName(), refund.getFailReason(),
                refund.getCreatedAt());
    }
}
