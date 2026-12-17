package com.clinic.modules.settlement.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.clinic.common.api.PageResult;
import com.clinic.common.audit.Audit;
import com.clinic.common.exception.BizException;
import com.clinic.common.util.SecurityUtils;
import com.clinic.crypto.CryptoService;
import com.clinic.modules.common.Views;
import com.clinic.modules.doctor.entity.Drug;
import com.clinic.modules.doctor.entity.LabOrder;
import com.clinic.modules.doctor.entity.LabOrderItem;
import com.clinic.modules.doctor.entity.Prescription;
import com.clinic.modules.doctor.entity.PrescriptionItem;
import com.clinic.modules.doctor.mapper.DrugMapper;
import com.clinic.modules.doctor.mapper.LabOrderItemMapper;
import com.clinic.modules.doctor.mapper.LabOrderMapper;
import com.clinic.modules.doctor.mapper.PrescriptionItemMapper;
import com.clinic.modules.doctor.mapper.PrescriptionMapper;
import com.clinic.modules.insurance.InsuranceClient;
import com.clinic.modules.insurance.InsuranceException;
import com.clinic.modules.insurance.InsuranceModels;
import com.clinic.modules.patient.entity.Patient;
import com.clinic.modules.patient.mapper.PatientMapper;
import com.clinic.modules.registration.entity.Registration;
import com.clinic.modules.registration.mapper.RegistrationMapper;
import com.clinic.modules.settlement.dto.SettlementDtos;
import com.clinic.modules.settlement.entity.InsuranceRequestLog;
import com.clinic.modules.settlement.entity.Invoice;
import com.clinic.modules.settlement.entity.RetryTask;
import com.clinic.modules.settlement.entity.SettleDetail;
import com.clinic.modules.settlement.entity.SettleOrder;
import com.clinic.modules.settlement.mapper.InsuranceRequestLogMapper;
import com.clinic.modules.settlement.mapper.InvoiceMapper;
import com.clinic.modules.settlement.mapper.RetryTaskMapper;
import com.clinic.modules.settlement.mapper.SettleDetailMapper;
import com.clinic.modules.settlement.mapper.SettleOrderMapper;
import com.clinic.modules.system.entity.SysUser;
import com.clinic.modules.system.mapper.SysUserMapper;
import com.clinic.security.LoginUser;
import com.clinic.seq.BizNoService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class SettlementService {

    private static final Logger log = LoggerFactory.getLogger(SettlementService.class);

    private final SettleOrderMapper settleMapper;
    private final SettleDetailMapper detailMapper;
    private final InsuranceRequestLogMapper requestLogMapper;
    private final InvoiceMapper invoiceMapper;
    private final RetryTaskMapper retryTaskMapper;
    private final PatientMapper patientMapper;
    private final PrescriptionMapper prescriptionMapper;
    private final PrescriptionItemMapper prescriptionItemMapper;
    private final LabOrderMapper labOrderMapper;
    private final LabOrderItemMapper labOrderItemMapper;
    private final RegistrationMapper registrationMapper;
    private final DrugMapper drugMapper;
    private final SysUserMapper userMapper;
    private final InsuranceClient insuranceClient;
    private final CryptoService crypto;
    private final BizNoService bizNoService;
    private final ObjectMapper objectMapper;
    private final DailyCloseService dailyCloseService;

    public SettlementService(SettleOrderMapper settleMapper, SettleDetailMapper detailMapper,
                             InsuranceRequestLogMapper requestLogMapper, InvoiceMapper invoiceMapper,
                             RetryTaskMapper retryTaskMapper, PatientMapper patientMapper,
                             PrescriptionMapper prescriptionMapper, PrescriptionItemMapper prescriptionItemMapper,
                             LabOrderMapper labOrderMapper, LabOrderItemMapper labOrderItemMapper,
                             RegistrationMapper registrationMapper, DrugMapper drugMapper,
                             SysUserMapper userMapper, InsuranceClient insuranceClient, CryptoService crypto,
                             BizNoService bizNoService, ObjectMapper objectMapper,
                             DailyCloseService dailyCloseService) {
        this.settleMapper = settleMapper;
        this.detailMapper = detailMapper;
        this.requestLogMapper = requestLogMapper;
        this.invoiceMapper = invoiceMapper;
        this.retryTaskMapper = retryTaskMapper;
        this.patientMapper = patientMapper;
        this.prescriptionMapper = prescriptionMapper;
        this.prescriptionItemMapper = prescriptionItemMapper;
        this.labOrderMapper = labOrderMapper;
        this.labOrderItemMapper = labOrderItemMapper;
        this.registrationMapper = registrationMapper;
        this.drugMapper = drugMapper;
        this.userMapper = userMapper;
        this.insuranceClient = insuranceClient;
        this.crypto = crypto;
        this.bizNoService = bizNoService;
        this.objectMapper = objectMapper;
        this.dailyCloseService = dailyCloseService;
    }

    public PageResult<Views.Settle> page(int page, int size, String status, String settleType,
                                         LocalDate date, String keyword) {
        LambdaQueryWrapper<SettleOrder> wrapper = new LambdaQueryWrapper<SettleOrder>()
                .orderByDesc(SettleOrder::getId);
        if (StringUtils.hasText(status)) {
            wrapper.eq(SettleOrder::getStatus, status.trim().toUpperCase());
        }
        if (StringUtils.hasText(settleType)) {
            wrapper.eq(SettleOrder::getSettleType, settleType.trim().toUpperCase());
        }
        if (date != null) {
            wrapper.ge(SettleOrder::getCreatedAt, date.atStartOfDay())
                    .lt(SettleOrder::getCreatedAt, date.plusDays(1).atStartOfDay());
        }
        if (StringUtils.hasText(keyword)) {
            wrapper.and(w -> w.like(SettleOrder::getSettleNo, keyword.trim())
                    .or().like(SettleOrder::getBizNo, keyword.trim())
                    .or().like(SettleOrder::getRequestNo, keyword.trim()));
        }
        LoginUser user = SecurityUtils.current();
        if (!"ALL".equals(user.getDataScope())) {
            wrapper.eq(SettleOrder::getCashierId, user.getId());
        }
        Page<SettleOrder> result = settleMapper.selectPage(new Page<>(page, size), wrapper);
        return PageResult.of(result.getRecords().stream().map(this::toView).toList(),
                result.getTotal(), page, size);
    }

    public Views.Settle get(Long id) {
        SettleOrder order = require(id);
        LoginUser user = SecurityUtils.currentOrNull();
        if (user != null && !user.hasRole("ADMIN") && !user.hasRole("FINANCE")
                && !java.util.Objects.equals(user.getId(), order.getCashierId())) {
            throw new BizException(403, "无权查看其他收费员的结算单");
        }
        return toView(order);
    }

    /** 收费窗口待收费列表：未结算处方 + 未缴费检验单。 */
    public List<Views.PendingBill> pendingBills(String keyword) {
        List<Prescription> prescriptions = prescriptionMapper.selectList(
                new LambdaQueryWrapper<Prescription>()
                        .eq(Prescription::getStatus, "UNPAID")
                        .orderByDesc(Prescription::getId)
                        .last("LIMIT 100"));
        List<LabOrder> labOrders = labOrderMapper.selectList(
                new LambdaQueryWrapper<LabOrder>()
                        .eq(LabOrder::getPaid, 0)
                        .ne(LabOrder::getStatus, "CANCELLED")
                        .orderByDesc(LabOrder::getId)
                        .last("LIMIT 100"));

        java.util.Set<Long> patientIds = new java.util.HashSet<>();
        java.util.Set<Long> doctorIds = new java.util.HashSet<>();
        prescriptions.forEach(p -> {
            patientIds.add(p.getPatientId());
            doctorIds.add(p.getDoctorId());
        });
        labOrders.forEach(o -> {
            patientIds.add(o.getPatientId());
            doctorIds.add(o.getDoctorId());
        });
        Map<Long, Patient> patients = patientIds.isEmpty() ? Map.of()
                : patientMapper.selectBatchIds(patientIds).stream()
                .collect(Collectors.toMap(Patient::getId, Function.identity()));
        Map<Long, SysUser> doctors = doctorIds.isEmpty() ? Map.of()
                : userMapper.selectBatchIds(doctorIds).stream()
                .collect(Collectors.toMap(SysUser::getId, Function.identity()));

        List<Views.PendingBill> bills = new ArrayList<>();
        for (Prescription p : prescriptions) {
            long count = prescriptionItemMapper.selectCount(
                    new LambdaQueryWrapper<PrescriptionItem>().eq(PrescriptionItem::getPrescriptionId, p.getId()));
            bills.add(new Views.PendingBill("PRESCRIPTION", p.getId(), p.getPrescriptionNo(), p.getPatientId(),
                    patientName(patients, p.getPatientId()), p.getRegistrationId(), p.getTotalAmount(),
                    (int) count, doctorName(doctors, p.getDoctorId()), p.getCreatedAt()));
        }
        for (LabOrder o : labOrders) {
            long count = labOrderItemMapper.selectCount(
                    new LambdaQueryWrapper<LabOrderItem>().eq(LabOrderItem::getOrderId, o.getId()));
            bills.add(new Views.PendingBill("LAB", o.getId(), o.getOrderNo(), o.getPatientId(),
                    patientName(patients, o.getPatientId()), o.getRegistrationId(), o.getTotalAmount(),
                    (int) count, doctorName(doctors, o.getDoctorId()), o.getCreatedAt()));
        }
        if (StringUtils.hasText(keyword)) {
            String k = keyword.trim();
            bills = bills.stream()
                    .filter(b -> b.bizNo().contains(k) || (b.patientName() != null && b.patientName().contains(k)))
                    .toList();
        }
        bills.sort((a, b) -> b.createdAt().compareTo(a.createdAt()));
        return bills;
    }

    private String patientName(Map<Long, Patient> patients, Long id) {
        Patient patient = patients.get(id);
        return patient == null ? "-" : patient.getName();
    }

    private String doctorName(Map<Long, SysUser> doctors, Long id) {
        SysUser doctor = doctors.get(id);
        return doctor == null ? "-" : doctor.getRealName();
    }

    @Transactional
    @Audit(action = "SETTLE_PRE", module = "settlement", bizType = "SETTLE")
    public Views.Settle preSettle(SettlementDtos.PreSettleReq req) {
        String bizType = req.bizType().trim().toUpperCase();
        String settleType = req.settleType().trim().toUpperCase();
        if (!"PRESCRIPTION".equals(bizType) && !"LAB".equals(bizType)) {
            throw new BizException("结算业务类型只能是 PRESCRIPTION 或 LAB");
        }
        if (!"INSURANCE".equals(settleType) && !"SELF".equals(settleType)) {
            throw new BizException("结算方式只能是 INSURANCE 或 SELF");
        }
        if (dailyCloseService.isClosed(SecurityUtils.current().getId(), LocalDate.now())) {
            throw new BizException("今日已完成日结，收费数据已锁定，不能继续结算");
        }

        SettleOrder active = settleMapper.selectOne(new LambdaQueryWrapper<SettleOrder>()
                .eq(SettleOrder::getBizType, bizType)
                .eq(SettleOrder::getBizId, req.bizId())
                .in(SettleOrder::getStatus, "PENDING", "SETTLING", "UNKNOWN")
                .orderByDesc(SettleOrder::getId).last("LIMIT 1"));
        if (active != null) {
            if ("UNKNOWN".equals(active.getStatus())) {
                throw new BizException("该笔业务存在结果未知的结算单，请先在收费查询中查询交易结果");
            }
            return toView(active);
        }

        BizContext ctx = loadBiz(bizType, req.bizId());
        Patient patient = patientMapper.selectById(ctx.patientId());
        if (patient == null) {
            throw new BizException(404, "患者不存在");
        }
        if ("INSURANCE".equals(settleType) && !StringUtils.hasText(patient.getInsuranceNoCipher())) {
            throw new BizException("该患者未登记医保人员编号，无法医保结算，可改用纯自费");
        }

        SettleOrder order = new SettleOrder();
        order.setSettleNo(bizNoService.next("JS"));
        order.setRequestNo(order.getSettleNo());
        order.setBizType(bizType);
        order.setBizId(req.bizId());
        order.setBizNo(ctx.bizNo());
        order.setRegistrationId(ctx.registrationId());
        order.setPatientId(ctx.patientId());
        order.setSettleType(settleType);
        order.setStatus("PENDING");
        order.setTotalAmount(ctx.total());
        order.setInsuranceAmount(BigDecimal.ZERO);
        order.setSelfAmount(ctx.total());
        order.setCashierId(SecurityUtils.currentOrNull() == null
                ? null : SecurityUtils.current().getId());
        order.setVersion(0);
        settleMapper.insert(order);

        for (SettleDetail detail : ctx.details()) {
            detail.setSettleId(order.getId());
            detailMapper.insert(detail);
        }

        if ("SELF".equals(settleType)) {
            return toView(require(order.getId()));
        }

        InsuranceModels.PreSettleResp resp;
        long start = System.currentTimeMillis();
        try {
            resp = insuranceClient.preSettle(buildPreSettle(order, patient, ctx.details()));
        } catch (InsuranceException ex) {
            handleInsuranceException(order, "PRE_SETTLE", ex, start, null);
            return toView(require(order.getId()));
        }
        order.setInsuranceTradeNo(resp.tradeNo());
        order.setInsuranceAmount(resp.insuranceAmount());
        order.setSelfAmount(resp.selfAmount());
        order.setFailCode(null);
        order.setFailReason(null);
        settleMapper.updateById(order);
        writeLog(order, "PRE_SETTLE", "SUCCESS", buildPreSettle(order, patient, ctx.details()), resp,
                200, order.getTotalAmount(), System.currentTimeMillis() - start);
        return toView(require(order.getId()));
    }

    @Transactional
    @Audit(action = "SETTLE_CONFIRM", module = "settlement", bizType = "SETTLE")
    public Views.Settle confirm(Long id) {
        SettleOrder order = require(id);
        if ("SUCCESS".equals(order.getStatus())) {
            return toView(order);
        }
        if ("UNKNOWN".equals(order.getStatus())) {
            throw new BizException("结算结果未知，请先查询交易结果，禁止直接重发");
        }
        if ("FAILED".equals(order.getStatus())) {
            throw new BizException("该结算单已失败，请重新发起结算或改用自费");
        }
        if ("REVERSED".equals(order.getStatus())) {
            throw new BizException("该结算单已冲正，不能再次结算");
        }
        if ("SETTLING".equals(order.getStatus())) {
            throw new BizException("结算处理中，请稍候");
        }

        int changed = settleMapper.update(null, new LambdaUpdateWrapper<SettleOrder>()
                .eq(SettleOrder::getId, id)
                .eq(SettleOrder::getStatus, "PENDING")
                .set(SettleOrder::getStatus, "SETTLING"));
        if (changed == 0) {
            SettleOrder latest = require(id);
            if ("SUCCESS".equals(latest.getStatus())) {
                return toView(latest);
            }
            throw new BizException("结算单状态已变化，请刷新后重试");
        }
        order.setStatus("SETTLING");

        if ("SELF".equals(order.getSettleType())) {
            order.setInsuranceAmount(BigDecimal.ZERO);
            order.setSelfAmount(order.getTotalAmount());
            applySuccess(order, null);
            return toView(require(id));
        }

        Patient patient = patientMapper.selectById(order.getPatientId());
        if (patient == null) {
            throw new BizException(404, "患者不存在");
        }
        try {
            if (!StringUtils.hasText(order.getInsuranceTradeNo())) {
                List<SettleDetail> details = details(order.getId());
                InsuranceModels.PreSettleResp pre = insuranceClient.preSettle(
                        buildPreSettle(order, patient, details));
                order.setInsuranceTradeNo(pre.tradeNo());
                order.setInsuranceAmount(pre.insuranceAmount());
                order.setSelfAmount(pre.selfAmount());
                settleMapper.updateById(order);
            }
            long start = System.currentTimeMillis();
            InsuranceModels.SettleReq settleReq = buildSettle(order, patient);
            InsuranceModels.SettleResp resp = insuranceClient.settle(settleReq);
            writeLog(order, "SETTLE", "SUCCESS", settleReq, resp, 200,
                    order.getTotalAmount(), System.currentTimeMillis() - start);
            applySuccess(order, resp);
            return toView(require(id));
        } catch (InsuranceException ex) {
            long start = System.currentTimeMillis();
            handleInsuranceException(order, "SETTLE", ex, start, null);
            return toView(require(id));
        }
    }

    @Transactional
    @Audit(action = "SETTLE_QUERY", module = "settlement", bizType = "SETTLE")
    public Views.Settle query(Long id) {
        SettleOrder order = require(id);
        if ("SUCCESS".equals(order.getStatus()) || "REVERSED".equals(order.getStatus())) {
            return toView(order);
        }
        long start = System.currentTimeMillis();
        InsuranceModels.QueryResp resp;
        try {
            resp = insuranceClient.query(order.getRequestNo());
        } catch (InsuranceException ex) {
            writeLog(order, "QUERY", ex.getKind().name(), order.getRequestNo(), ex.getMessage(),
                    null, order.getTotalAmount(), System.currentTimeMillis() - start);
            throw new BizException("查询医保交易结果失败：" + ex.getMessage());
        }
        writeLog(order, "QUERY", "SUCCESS", order.getRequestNo(), resp, 200,
                order.getTotalAmount(), System.currentTimeMillis() - start);
        if ("SUCCESS".equals(resp.status()) && resp.data() != null) {
            applySuccess(order, resp.data());
            return toView(require(id));
        }
        if ("FAILED".equals(resp.status())) {
            order.setStatus("FAILED");
            order.setFailCode(resp.failCode());
            order.setFailReason(resp.failReason());
            settleMapper.updateById(order);
            return toView(require(id));
        }
        order.setStatus("UNKNOWN");
        order.setFailReason(resp.failReason() == null ? "交易结果仍未明确，请稍后重试" : resp.failReason());
        settleMapper.updateById(order);
        ensureRetry(order, "INSURANCE_QUERY");
        return toView(require(id));
    }

    @Transactional
    @Audit(action = "INVOICE_PRINT", module = "settlement", bizType = "INVOICE")
    public Views.Settle print(Long id) {
        SettleOrder order = require(id);
        if (!"SUCCESS".equals(order.getStatus())) {
            throw new BizException("只有结算成功的单据才能打印");
        }
        Invoice invoice = invoiceMapper.selectOne(new LambdaQueryWrapper<Invoice>()
                .eq(Invoice::getSettleId, id).last("LIMIT 1"));
        if (invoice == null) {
            invoice = createInvoice(order);
        }
        invoice.setPrintedAt(LocalDateTime.now());
        invoice.setPrintCount((invoice.getPrintCount() == null ? 0 : invoice.getPrintCount()) + 1);
        invoice.setOperatorId(SecurityUtils.currentOrNull() == null
                ? order.getCashierId() : SecurityUtils.current().getId());
        invoiceMapper.updateById(invoice);
        return toView(require(id));
    }

    public List<SettleDetail> details(Long settleId) {
        return detailMapper.selectList(new LambdaQueryWrapper<SettleDetail>()
                .eq(SettleDetail::getSettleId, settleId).orderByAsc(SettleDetail::getId));
    }

    public SettleOrder require(Long id) {
        SettleOrder order = settleMapper.selectById(id);
        if (order == null) {
            throw new BizException(404, "结算单不存在");
        }
        return order;
    }

    private void applySuccess(SettleOrder order, InsuranceModels.SettleResp resp) {
        order.setStatus("SUCCESS");
        order.setPaidAt(LocalDateTime.now());
        if (resp != null) {
            order.setInsuranceTradeNo(resp.tradeNo());
            order.setInsuranceSettleNo(resp.settleNo());
            order.setInsuranceAmount(resp.insuranceAmount());
            order.setSelfAmount(resp.selfAmount());
        }
        order.setFailCode(null);
        order.setFailReason(null);
        try {
            settleMapper.updateById(order);
        } catch (DuplicateKeyException ex) {
            SettleOrder existing = settleMapper.selectOne(new LambdaQueryWrapper<SettleOrder>()
                    .eq(SettleOrder::getBizType, order.getBizType())
                    .eq(SettleOrder::getBizId, order.getBizId())
                    .eq(SettleOrder::getStatus, "SUCCESS").last("LIMIT 1"));
            if (existing != null) {
                order = existing;
            }
        }
        if ("PRESCRIPTION".equals(order.getBizType())) {
            Prescription prescription = prescriptionMapper.selectById(order.getBizId());
            if (prescription != null) {
                prescription.setStatus("PAID");
                prescription.setSettleType(order.getSettleType());
                prescription.setInsuranceAmount(order.getInsuranceAmount());
                prescription.setSelfAmount(order.getSelfAmount());
                prescriptionMapper.updateById(prescription);
            }
        } else {
            LabOrder labOrder = labOrderMapper.selectById(order.getBizId());
            if (labOrder != null) {
                labOrder.setPaid(1);
                labOrder.setSettleType(order.getSettleType());
                labOrderMapper.updateById(labOrder);
            }
        }
        Invoice invoice = invoiceMapper.selectOne(new LambdaQueryWrapper<Invoice>()
                .eq(Invoice::getSettleId, order.getId()).last("LIMIT 1"));
        if (invoice == null) {
            createInvoice(order);
        }
    }

    private Invoice createInvoice(SettleOrder order) {
        Patient patient = patientMapper.selectById(order.getPatientId());
        Invoice invoice = new Invoice();
        invoice.setInvoiceNo(bizNoService.next("FP"));
        invoice.setSettleId(order.getId());
        invoice.setPatientName(patient == null ? "未知患者" : patient.getName());
        invoice.setAmount(order.getTotalAmount());
        invoice.setStatus("NORMAL");
        invoice.setPrintCount(0);
        invoice.setOperatorId(order.getCashierId());
        invoiceMapper.insert(invoice);
        return invoice;
    }

    private BizContext loadBiz(String bizType, Long bizId) {
        if ("PRESCRIPTION".equals(bizType)) {
            Prescription prescription = prescriptionMapper.selectById(bizId);
            if (prescription == null) {
                throw new BizException(404, "处方不存在");
            }
            if (!"UNPAID".equals(prescription.getStatus())) {
                throw new BizException("处方当前状态为 " + prescription.getStatus() + "，不能重复结算");
            }
            Registration registration = registrationMapper.selectById(prescription.getRegistrationId());
            ensureRegistration(registration);
            List<PrescriptionItem> items = prescriptionItemMapper.selectList(
                    new LambdaQueryWrapper<PrescriptionItem>()
                            .eq(PrescriptionItem::getPrescriptionId, bizId)
                            .orderByAsc(PrescriptionItem::getId));
            if (items.isEmpty()) {
                throw new BizException("处方没有明细，无法结算");
            }
            Map<Long, Drug> drugs = drugMapper.selectBatchIds(items.stream()
                            .map(PrescriptionItem::getDrugId).toList())
                    .stream().collect(Collectors.toMap(Drug::getId, Function.identity()));
            List<SettleDetail> details = new ArrayList<>();
            BigDecimal total = BigDecimal.ZERO;
            for (PrescriptionItem item : items) {
                Drug drug = drugs.get(item.getDrugId());
                SettleDetail detail = new SettleDetail();
                detail.setItemType("DRUG");
                detail.setItemId(item.getDrugId());
                detail.setItemName(item.getDrugName());
                detail.setSpec(item.getSpec());
                detail.setUnitPrice(item.getPrice());
                detail.setQuantity(item.getQuantity());
                detail.setAmount(item.getAmount());
                detail.setCategory(drug == null ? "丙" : drug.getCategory());
                details.add(detail);
                total = total.add(item.getAmount());
            }
            return new BizContext(prescription.getPrescriptionNo(), prescription.getRegistrationId(),
                    prescription.getPatientId(), total.setScale(2, RoundingMode.HALF_UP), details);
        }

        LabOrder order = labOrderMapper.selectById(bizId);
        if (order == null) {
            throw new BizException(404, "检验申请不存在");
        }
        if (order.getPaid() != null && order.getPaid() == 1) {
            throw new BizException("检验申请已缴费，不能重复结算");
        }
        if ("CANCELLED".equals(order.getStatus())) {
            throw new BizException("检验申请已取消");
        }
        Registration registration = registrationMapper.selectById(order.getRegistrationId());
        ensureRegistration(registration);
        List<LabOrderItem> items = labOrderItemMapper.selectList(new LambdaQueryWrapper<LabOrderItem>()
                .eq(LabOrderItem::getOrderId, bizId).orderByAsc(LabOrderItem::getId));
        if (items.isEmpty()) {
            throw new BizException("检验申请没有明细，无法结算");
        }
        List<SettleDetail> details = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;
        for (LabOrderItem item : items) {
            SettleDetail detail = new SettleDetail();
            detail.setItemType("LAB");
            detail.setItemId(item.getLabItemId());
            detail.setItemName(item.getItemName());
            detail.setUnitPrice(item.getPrice());
            detail.setQuantity(1);
            detail.setAmount(item.getPrice());
            detail.setCategory("LAB");
            details.add(detail);
            total = total.add(item.getPrice());
        }
        return new BizContext(order.getOrderNo(), order.getRegistrationId(), order.getPatientId(),
                total.setScale(2, RoundingMode.HALF_UP), details);
    }

    private void ensureRegistration(Registration registration) {
        if (registration == null) {
            throw new BizException(404, "挂号记录不存在");
        }
        if ("CANCELLED".equals(registration.getStatus())) {
            throw new BizException("该挂号已取消，不能结算");
        }
    }

    private InsuranceModels.PreSettleReq buildPreSettle(SettleOrder order, Patient patient,
                                                        List<SettleDetail> details) {
        List<InsuranceModels.Item> items = details.stream()
                .map(d -> new InsuranceModels.Item(d.getItemType(), d.getItemName(), d.getCategory(), d.getAmount()))
                .toList();
        return new InsuranceModels.PreSettleReq(order.getRequestNo(), patient.getName(),
                crypto.decrypt(patient.getIdCardCipher()), crypto.decrypt(patient.getInsuranceNoCipher()),
                order.getTotalAmount(), items);
    }

    private InsuranceModels.SettleReq buildSettle(SettleOrder order, Patient patient) {
        return new InsuranceModels.SettleReq(order.getRequestNo(), order.getInsuranceTradeNo(),
                patient.getName(), crypto.decrypt(patient.getIdCardCipher()),
                crypto.decrypt(patient.getInsuranceNoCipher()), order.getTotalAmount(),
                order.getInsuranceAmount(), order.getSelfAmount());
    }

    private void handleInsuranceException(SettleOrder order, String apiCode, InsuranceException ex,
                                          long start, Object response) {
        String status;
        if (ex.getKind() == InsuranceException.Kind.TIMEOUT) {
            status = "UNKNOWN";
            order.setStatus("UNKNOWN");
        } else if (ex.getKind() == InsuranceException.Kind.NETWORK) {
            status = "PENDING";
            order.setStatus("PENDING");
        } else {
            status = "FAILED";
            order.setStatus("FAILED");
        }
        order.setFailCode(ex.getCode());
        order.setFailReason(ex.getMessage());
        settleMapper.updateById(order);
        writeLog(order, apiCode, status, order.getRequestNo(), ex.getMessage(),
                ex.getKind() == InsuranceException.Kind.TIMEOUT ? null : 0,
                order.getTotalAmount(), System.currentTimeMillis() - start);
        if (ex.getKind() == InsuranceException.Kind.TIMEOUT) {
            ensureRetry(order, "INSURANCE_QUERY");
        } else if (ex.getKind() == InsuranceException.Kind.NETWORK) {
            ensureRetry(order, "INSURANCE_SETTLE");
        }
    }

    private void ensureRetry(SettleOrder order, String taskType) {
        RetryTask task = retryTaskMapper.selectOne(new LambdaQueryWrapper<RetryTask>()
                .eq(RetryTask::getSettleId, order.getId())
                .eq(RetryTask::getTaskType, taskType).last("LIMIT 1"));
        if (task == null) {
            task = new RetryTask();
            task.setTaskType(taskType);
            task.setSettleId(order.getId());
            task.setRequestNo(order.getRequestNo());
            task.setPayload("{\"settleNo\":\"" + order.getSettleNo() + "\"}");
            task.setRetryCount(0);
            task.setMaxRetry(8);
            task.setNextRetryAt(LocalDateTime.now().plusMinutes(1));
            task.setStatus("PENDING");
            retryTaskMapper.insert(task);
        } else if (!"DONE".equals(task.getStatus())) {
            task.setStatus("PENDING");
            task.setNextRetryAt(LocalDateTime.now().plusMinutes(1));
            retryTaskMapper.updateById(task);
        }
    }

    private void writeLog(SettleOrder order, String apiCode, String status, Object request,
                          Object response, Integer httpStatus, BigDecimal amount, long costMs) {
        InsuranceRequestLog entry = new InsuranceRequestLog();
        entry.setSettleId(order.getId());
        entry.setRequestNo(order.getRequestNo());
        entry.setTradeNo(order.getInsuranceTradeNo());
        entry.setApiCode(apiCode);
        entry.setRequestBody(json(request));
        entry.setResponseBody(json(response));
        entry.setHttpStatus(httpStatus);
        entry.setStatus(status);
        entry.setAmount(amount);
        entry.setCostMs((int) Math.min(Integer.MAX_VALUE, costMs));
        try {
            requestLogMapper.insert(entry);
        } catch (Exception ex) {
            log.warn("医保报文流水写入失败: {}", ex.getMessage());
        }
    }

    private String json(Object value) {
        try {
            return value == null ? null : objectMapper.writeValueAsString(value);
        } catch (Exception ex) {
            return String.valueOf(value);
        }
    }

    public Views.Settle toView(SettleOrder order) {
        Patient patient = patientMapper.selectById(order.getPatientId());
        SysUser cashier = order.getCashierId() == null ? null : userMapper.selectById(order.getCashierId());
        Invoice invoice = invoiceMapper.selectOne(new LambdaQueryWrapper<Invoice>()
                .eq(Invoice::getSettleId, order.getId()).last("LIMIT 1"));
        return new Views.Settle(order.getId(), order.getSettleNo(), order.getBizType(), order.getBizId(),
                order.getBizNo(), order.getPatientId(), patient == null ? null : patient.getName(),
                order.getSettleType(), order.getStatus(), order.getTotalAmount(), order.getInsuranceAmount(),
                order.getSelfAmount(), order.getRequestNo(), order.getInsuranceTradeNo(),
                order.getInsuranceSettleNo(), order.getFailCode(), order.getFailReason(),
                cashier == null ? null : cashier.getRealName(), order.getPaidAt(), order.getReversedAt(),
                invoice == null ? null : invoice.getInvoiceNo(), invoice == null ? null : invoice.getStatus(),
                order.getCreatedAt());
    }

    private record BizContext(String bizNo, Long registrationId, Long patientId, BigDecimal total,
                              List<SettleDetail> details) {
    }
}
