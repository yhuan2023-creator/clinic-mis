package com.clinic.modules.report.service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ReportService {

    private final JdbcTemplate jdbc;

    public ReportService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public Map<String, Object> overview(LocalDate from, LocalDate to) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("from", from);
        result.put("to", to);
        result.put("summary", summary(from, to));
        result.put("departments", jdbc.queryForList("""
                SELECT d.name AS deptName,
                       COUNT(r.id) AS regCount,
                       COALESCE(SUM(r.reg_fee), 0) AS regAmount
                FROM department d
                LEFT JOIN registration r ON r.dept_id = d.id
                     AND r.visit_date BETWEEN ? AND ? AND r.status <> 'CANCELLED'
                GROUP BY d.id, d.name, d.sort_no
                ORDER BY d.sort_no
                """, from, to));
        result.put("daily", jdbc.queryForList("""
                SELECT DATE(paid_at) AS day,
                       COUNT(*) AS settleCount,
                       COALESCE(SUM(total_amount), 0) AS totalAmount,
                       COALESCE(SUM(insurance_amount), 0) AS insuranceAmount,
                       COALESCE(SUM(self_amount), 0) AS selfAmount
                FROM settle_order
                WHERE status = 'SUCCESS' AND DATE(paid_at) BETWEEN ? AND ?
                GROUP BY DATE(paid_at)
                ORDER BY day
                """, from, to));
        result.put("topDrugs", jdbc.queryForList("""
                SELECT pi.drug_name AS drugName,
                       SUM(pi.quantity) AS quantity,
                       COALESCE(SUM(pi.amount), 0) AS amount
                FROM prescription_item pi
                JOIN prescription p ON p.id = pi.prescription_id
                WHERE p.status IN ('PAID', 'DISPENSED')
                  AND DATE(p.created_at) BETWEEN ? AND ?
                GROUP BY pi.drug_name
                ORDER BY amount DESC
                LIMIT 10
                """, from, to));
        return result;
    }

    private Map<String, Object> summary(LocalDate from, LocalDate to) {
        Map<String, Object> summary = new LinkedHashMap<>();
        Map<String, Object> reg = first(jdbc.queryForList("""
                SELECT COUNT(*) AS cnt, COALESCE(SUM(reg_fee), 0) AS amount
                FROM registration
                WHERE visit_date BETWEEN ? AND ? AND status <> 'CANCELLED'
                """, from, to));
        summary.put("registrationCount", reg.getOrDefault("cnt", 0));
        summary.put("registrationAmount", reg.getOrDefault("amount", BigDecimal.ZERO));

        Map<String, Object> settle = first(jdbc.queryForList("""
                SELECT COUNT(*) AS cnt,
                       COALESCE(SUM(total_amount), 0) AS total,
                       COALESCE(SUM(insurance_amount), 0) AS insurance,
                       COALESCE(SUM(self_amount), 0) AS self
                FROM settle_order
                WHERE status = 'SUCCESS' AND DATE(paid_at) BETWEEN ? AND ?
                """, from, to));
        summary.put("settleCount", settle.getOrDefault("cnt", 0));
        summary.put("totalAmount", settle.getOrDefault("total", BigDecimal.ZERO));
        summary.put("insuranceAmount", settle.getOrDefault("insurance", BigDecimal.ZERO));
        summary.put("selfAmount", settle.getOrDefault("self", BigDecimal.ZERO));

        Map<String, Object> refund = first(jdbc.queryForList("""
                SELECT COUNT(*) AS cnt, COALESCE(SUM(amount), 0) AS amount
                FROM refund_order
                WHERE status = 'SUCCESS' AND DATE(created_at) BETWEEN ? AND ?
                """, from, to));
        summary.put("refundCount", refund.getOrDefault("cnt", 0));
        summary.put("refundAmount", refund.getOrDefault("amount", BigDecimal.ZERO));

        List<Map<String, Object>> pending = jdbc.queryForList("""
                SELECT status, COUNT(*) AS cnt FROM settle_order
                WHERE DATE(created_at) BETWEEN ? AND ?
                GROUP BY status
                """, from, to);
        Map<String, Object> statusCount = new LinkedHashMap<>();
        for (Map<String, Object> row : pending) {
            statusCount.put(String.valueOf(row.get("status")), row.get("cnt"));
        }
        summary.put("statusCount", statusCount);
        return summary;
    }

    private Map<String, Object> first(List<Map<String, Object>> rows) {
        return rows.isEmpty() ? Map.of() : rows.get(0);
    }
}
