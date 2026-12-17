package com.clinic.modules.pharmacy.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.clinic.common.api.PageResult;
import com.clinic.common.audit.Audit;
import com.clinic.common.exception.BizException;
import com.clinic.common.util.SecurityUtils;
import com.clinic.modules.common.Views;
import com.clinic.modules.doctor.entity.Prescription;
import com.clinic.modules.doctor.entity.PrescriptionItem;
import com.clinic.modules.doctor.mapper.PrescriptionItemMapper;
import com.clinic.modules.doctor.mapper.PrescriptionMapper;
import com.clinic.modules.doctor.service.DoctorService;
import com.clinic.modules.patient.entity.Patient;
import com.clinic.modules.patient.mapper.PatientMapper;
import com.clinic.modules.pharmacy.entity.DispenseItem;
import com.clinic.modules.pharmacy.entity.DispenseRecord;
import com.clinic.modules.pharmacy.mapper.DispenseItemMapper;
import com.clinic.modules.pharmacy.mapper.DispenseRecordMapper;
import com.clinic.modules.system.entity.SysUser;
import com.clinic.modules.system.mapper.SysUserMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.util.List;

@Service
public class PharmacyService {

    private final PrescriptionMapper prescriptionMapper;
    private final PrescriptionItemMapper prescriptionItemMapper;
    private final DispenseRecordMapper dispenseMapper;
    private final DispenseItemMapper dispenseItemMapper;
    private final PatientMapper patientMapper;
    private final SysUserMapper userMapper;
    private final DoctorService doctorService;

    public PharmacyService(PrescriptionMapper prescriptionMapper,
                           PrescriptionItemMapper prescriptionItemMapper,
                           DispenseRecordMapper dispenseMapper, DispenseItemMapper dispenseItemMapper,
                           PatientMapper patientMapper, SysUserMapper userMapper,
                           DoctorService doctorService) {
        this.prescriptionMapper = prescriptionMapper;
        this.prescriptionItemMapper = prescriptionItemMapper;
        this.dispenseMapper = dispenseMapper;
        this.dispenseItemMapper = dispenseItemMapper;
        this.patientMapper = patientMapper;
        this.userMapper = userMapper;
        this.doctorService = doctorService;
    }

    public List<Views.Prescription> pending(String keyword) {
        List<Prescription> list = prescriptionMapper.selectList(new LambdaQueryWrapper<Prescription>()
                .eq(Prescription::getStatus, "PAID")
                .orderByAsc(Prescription::getId)
                .last("LIMIT 100"));
        return list.stream()
                .map(doctorService::toPrescriptionView)
                .filter(p -> !StringUtils.hasText(keyword)
                        || p.prescriptionNo().contains(keyword.trim())
                        || (p.patientName() != null && p.patientName().contains(keyword.trim())))
                .toList();
    }

    public PageResult<Views.Dispense> page(int page, int size, LocalDate date, String keyword) {
        LambdaQueryWrapper<DispenseRecord> wrapper = new LambdaQueryWrapper<DispenseRecord>()
                .orderByDesc(DispenseRecord::getId);
        if (date != null) {
            wrapper.ge(DispenseRecord::getDispensedAt, date.atStartOfDay())
                    .lt(DispenseRecord::getDispensedAt, date.plusDays(1).atStartOfDay());
        }
        Page<DispenseRecord> result = dispenseMapper.selectPage(new Page<>(page, size), wrapper);
        return PageResult.of(result.getRecords().stream().map(this::toView).toList(),
                result.getTotal(), page, size);
    }

    @Transactional
    @Audit(action = "PHARMACY_DISPENSE", module = "pharmacy", bizType = "PRESCRIPTION")
    public Views.Dispense dispense(Long prescriptionId, String remark) {
        Prescription prescription = prescriptionMapper.selectById(prescriptionId);
        if (prescription == null) {
            throw new BizException(404, "处方不存在");
        }
        if ("DISPENSED".equals(prescription.getStatus())) {
            throw new BizException("该处方已经发药，请勿重复操作");
        }
        if (!"PAID".equals(prescription.getStatus())) {
            throw new BizException("处方尚未结算，必须先收费再发药");
        }
        List<PrescriptionItem> items = prescriptionItemMapper.selectList(
                new LambdaQueryWrapper<PrescriptionItem>()
                        .eq(PrescriptionItem::getPrescriptionId, prescriptionId)
                        .orderByAsc(PrescriptionItem::getId));
        if (items.isEmpty()) {
            throw new BizException("处方没有明细，无法发药");
        }
        DispenseRecord record = new DispenseRecord();
        record.setPrescriptionId(prescriptionId);
        record.setPharmacistId(SecurityUtils.current().getId());
        record.setStatus("DISPENSED");
        record.setRemark(StringUtils.hasText(remark) ? remark.trim() : null);
        dispenseMapper.insert(record);
        for (PrescriptionItem item : items) {
            DispenseItem dispenseItem = new DispenseItem();
            dispenseItem.setDispenseId(record.getId());
            dispenseItem.setPrescriptionItemId(item.getId());
            dispenseItem.setDrugId(item.getDrugId());
            dispenseItem.setDrugName(item.getDrugName());
            dispenseItem.setQuantity(item.getQuantity());
            dispenseItemMapper.insert(dispenseItem);
        }
        prescription.setStatus("DISPENSED");
        prescriptionMapper.updateById(prescription);
        return toView(dispenseMapper.selectById(record.getId()));
    }

    private Views.Dispense toView(DispenseRecord record) {
        Prescription prescription = prescriptionMapper.selectById(record.getPrescriptionId());
        Patient patient = prescription == null ? null : patientMapper.selectById(prescription.getPatientId());
        SysUser pharmacist = record.getPharmacistId() == null ? null : userMapper.selectById(record.getPharmacistId());
        List<Views.DispenseItem> items = dispenseItemMapper.selectList(
                        new LambdaQueryWrapper<DispenseItem>()
                                .eq(DispenseItem::getDispenseId, record.getId())
                                .orderByAsc(DispenseItem::getId))
                .stream().map(i -> new Views.DispenseItem(i.getDrugId(), i.getDrugName(), i.getQuantity()))
                .toList();
        return new Views.Dispense(record.getId(), record.getPrescriptionId(),
                prescription == null ? null : prescription.getPrescriptionNo(),
                patient == null ? null : patient.getName(), record.getStatus(),
                pharmacist == null ? null : pharmacist.getRealName(), record.getDispensedAt(), items);
    }
}
