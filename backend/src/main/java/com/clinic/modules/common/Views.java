package com.clinic.modules.common;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 面向前端的只读视图。所有证件号、手机号等字段均已掩码，绝不返回密文或明文。
 */
public final class Views {

    private Views() {
    }

    public record Patient(Long id, String patientNo, String name, String gender, LocalDate birthDate,
                          Integer age, String idCard, String phone, String insuranceNo, String cardNo,
                          String address, LocalDateTime createdAt) {
    }

    public record Registration(Long id, String regNo, Long patientId, String patientName, String gender,
                               Integer age, Long deptId, String deptName, Long doctorId, String doctorName,
                               String visitType, LocalDate visitDate, Integer queueNo, String status,
                               BigDecimal regFee, Boolean regPaid, String chiefComplaint, String triageLevel,
                               String idCard, String phone, LocalDateTime createdAt) {
    }

    public record PrescriptionItem(Long id, Long drugId, String drugName, String spec, String unit,
                                   BigDecimal price, Integer quantity, BigDecimal amount,
                                   String usageText, String dosage, Integer days) {
    }

    public record Prescription(Long id, String prescriptionNo, Long registrationId, Long patientId,
                               String patientName, Long doctorId, String doctorName, String type,
                               String status, BigDecimal totalAmount, BigDecimal insuranceAmount,
                               BigDecimal selfAmount, String settleType, String remark,
                               List<PrescriptionItem> items, Boolean dispensed, LocalDateTime createdAt) {
    }

    public record LabItem(Long id, Long labItemId, String itemName, BigDecimal price, String resultValue,
                          String unit, String refRange, String abnormalFlag, String remark) {
    }

    public record LabOrder(Long id, String orderNo, Long registrationId, Long patientId, String patientName,
                           Long doctorId, String doctorName, String status, BigDecimal totalAmount,
                           String settleType, Boolean paid, List<LabItem> items, LocalDateTime createdAt) {
    }

    public record Triage(Long id, Long registrationId, String level, String chiefComplaint, BigDecimal temperature,
                         Integer pulse, Integer breathing, String bloodPressure, String nurseName,
                         LocalDateTime createdAt) {
    }

    public record Settle(Long id, String settleNo, String bizType, Long bizId, String bizNo, Long patientId,
                         String patientName, String settleType, String status, BigDecimal totalAmount,
                         BigDecimal insuranceAmount, BigDecimal selfAmount, String requestNo,
                         String insuranceTradeNo, String insuranceSettleNo, String failCode, String failReason,
                         String cashierName, LocalDateTime paidAt, LocalDateTime reversedAt,
                         String invoiceNo, String invoiceStatus, LocalDateTime createdAt) {
    }

    public record Refund(Long id, String refundNo, Long settleId, String settleNo, String refundType,
                         BigDecimal amount, BigDecimal insuranceAmount, BigDecimal selfAmount, String status,
                         String reason, String operatorName, String failReason, LocalDateTime createdAt) {
    }

    public record DispenseItem(Long drugId, String drugName, Integer quantity) {
    }

    public record Dispense(Long id, Long prescriptionId, String prescriptionNo, String patientName, String status,
                           String pharmacistName, LocalDateTime dispensedAt, List<DispenseItem> items) {
    }

    public record Diagnosis(Long id, String icdCode, String icdName, String text, String doctorName,
                            LocalDateTime createdAt) {
    }

    public record MedicalRecord(Registration registration, List<Diagnosis> diagnoses,
                                List<Prescription> prescriptions, List<LabOrder> labOrders, Triage triage) {
    }

    public record PendingBill(String bizType, Long bizId, String bizNo, Long patientId, String patientName,
                              Long registrationId, BigDecimal totalAmount, Integer itemCount, String doctorName,
                              LocalDateTime createdAt) {
    }
}
