package com.clinic.modules.lab.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.clinic.common.api.PageResult;
import com.clinic.common.audit.Audit;
import com.clinic.common.exception.BizException;
import com.clinic.common.util.SecurityUtils;
import com.clinic.modules.common.Views;
import com.clinic.modules.doctor.entity.LabOrder;
import com.clinic.modules.doctor.entity.LabOrderItem;
import com.clinic.modules.doctor.entity.LabResult;
import com.clinic.modules.doctor.mapper.LabOrderItemMapper;
import com.clinic.modules.doctor.mapper.LabOrderMapper;
import com.clinic.modules.doctor.mapper.LabResultMapper;
import com.clinic.modules.doctor.service.DoctorService;
import com.clinic.modules.lab.dto.LabDtos;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class LabService {

    private final LabOrderMapper orderMapper;
    private final LabOrderItemMapper itemMapper;
    private final LabResultMapper resultMapper;
    private final DoctorService doctorService;

    public LabService(LabOrderMapper orderMapper, LabOrderItemMapper itemMapper,
                      LabResultMapper resultMapper, DoctorService doctorService) {
        this.orderMapper = orderMapper;
        this.itemMapper = itemMapper;
        this.resultMapper = resultMapper;
        this.doctorService = doctorService;
    }

    public PageResult<Views.LabOrder> page(int page, int size, String status, LocalDate date, String keyword) {
        LambdaQueryWrapper<LabOrder> wrapper = new LambdaQueryWrapper<LabOrder>()
                .eq(LabOrder::getPaid, 1)
                .orderByDesc(LabOrder::getId);
        if (StringUtils.hasText(status)) {
            wrapper.eq(LabOrder::getStatus, status.trim().toUpperCase());
        }
        if (date != null) {
            wrapper.ge(LabOrder::getCreatedAt, date.atStartOfDay())
                    .lt(LabOrder::getCreatedAt, date.plusDays(1).atStartOfDay());
        }
        if (StringUtils.hasText(keyword)) {
            wrapper.and(w -> w.like(LabOrder::getOrderNo, keyword.trim()));
        }
        Page<LabOrder> result = orderMapper.selectPage(new Page<>(page, size), wrapper);
        return PageResult.of(result.getRecords().stream().map(doctorService::toLabOrderView).toList(),
                result.getTotal(), page, size);
    }

    public Views.LabOrder get(Long id) {
        return doctorService.toLabOrderView(require(id));
    }

    @Transactional
    @Audit(action = "LAB_ACCEPT", module = "lab", bizType = "LAB_ORDER")
    public Views.LabOrder accept(Long id) {
        LabOrder order = require(id);
        if (!"APPLIED".equals(order.getStatus())) {
            throw new BizException("只有已申请状态的检验单可以接收");
        }
        order.setStatus("ACCEPTED");
        orderMapper.updateById(order);
        return doctorService.toLabOrderView(order);
    }

    @Transactional
    @Audit(action = "LAB_SAMPLE", module = "lab", bizType = "LAB_ORDER")
    public Views.LabOrder sample(Long id) {
        LabOrder order = require(id);
        if (!"ACCEPTED".equals(order.getStatus()) && !"APPLIED".equals(order.getStatus())) {
            throw new BizException("当前状态不能采样");
        }
        order.setStatus("SAMPLED");
        orderMapper.updateById(order);
        return doctorService.toLabOrderView(order);
    }

    @Transactional
    @Audit(action = "LAB_REPORT", module = "lab", bizType = "LAB_ORDER")
    public Views.LabOrder report(Long id, LabDtos.ReportReq req) {
        LabOrder order = require(id);
        if (!"ACCEPTED".equals(order.getStatus()) && !"SAMPLED".equals(order.getStatus())) {
            throw new BizException("当前状态不能录入报告");
        }
        List<LabOrderItem> items = itemMapper.selectList(new LambdaQueryWrapper<LabOrderItem>()
                .eq(LabOrderItem::getOrderId, id));
        Set<Long> itemIds = items.stream().map(LabOrderItem::getLabItemId).collect(Collectors.toSet());
        Set<Long> submitted = req.results().stream().map(LabDtos.ResultReq::labItemId).collect(Collectors.toSet());
        if (!submitted.containsAll(itemIds)) {
            throw new BizException("请录完所有检验项目的结果");
        }
        for (LabDtos.ResultReq resultReq : req.results()) {
            LabResult result = resultMapper.selectOne(new LambdaQueryWrapper<LabResult>()
                    .eq(LabResult::getOrderId, id)
                    .eq(LabResult::getLabItemId, resultReq.labItemId()).last("LIMIT 1"));
            if (result == null) {
                result = new LabResult();
                result.setOrderId(id);
                result.setLabItemId(resultReq.labItemId());
            }
            result.setResultValue(resultReq.resultValue().trim());
            result.setUnit(resultReq.unit());
            result.setRefRange(resultReq.refRange());
            result.setAbnormalFlag(judge(resultReq.resultValue(), resultReq.refRange(), resultReq.abnormalFlag()));
            result.setTechnicianId(SecurityUtils.current().getId());
            result.setReportedAt(LocalDateTime.now());
            result.setRemark(resultReq.remark());
            if (result.getId() == null) {
                resultMapper.insert(result);
            } else {
                resultMapper.updateById(result);
            }
        }
        order.setStatus("REPORTED");
        orderMapper.updateById(order);
        return doctorService.toLabOrderView(order);
    }

    private LabOrder require(Long id) {
        LabOrder order = orderMapper.selectById(id);
        if (order == null) {
            throw new BizException(404, "检验申请不存在");
        }
        if (order.getPaid() == null || order.getPaid() != 1) {
            throw new BizException("检验申请尚未结算，不能进入检验流程");
        }
        return order;
    }

    private String judge(String value, String refRange, String fallback) {
        if (StringUtils.hasText(fallback)) {
            return fallback.toUpperCase();
        }
        if (!StringUtils.hasText(value) || !StringUtils.hasText(refRange)) {
            return "NORMAL";
        }
        try {
            double number = Double.parseDouble(value.trim());
            String[] parts = refRange.trim().split("-");
            if (parts.length == 2) {
                double low = Double.parseDouble(parts[0].trim());
                double high = Double.parseDouble(parts[1].trim());
                if (number < low) {
                    return "LOW";
                }
                if (number > high) {
                    return "HIGH";
                }
            }
        } catch (NumberFormatException ignored) {
            // 定性结果（阴性/阳性）由检验技师手工选择
        }
        return "NORMAL";
    }
}
