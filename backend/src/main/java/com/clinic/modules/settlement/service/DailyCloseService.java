package com.clinic.modules.settlement.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.clinic.common.audit.Audit;
import com.clinic.common.exception.BizException;
import com.clinic.common.util.SecurityUtils;
import com.clinic.modules.settlement.entity.DailyClose;
import com.clinic.modules.settlement.mapper.DailyCloseMapper;
import com.clinic.security.LoginUser;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DailyCloseService {

    private final DailyCloseMapper mapper;
    private final JdbcTemplate jdbc;

    public DailyCloseService(DailyCloseMapper mapper, JdbcTemplate jdbc) {
        this.mapper = mapper;
        this.jdbc = jdbc;
    }

    public List<DailyClose> list(LocalDate date) {
        LoginUser user = SecurityUtils.current();
        LambdaQueryWrapper<DailyClose> wrapper = new LambdaQueryWrapper<DailyClose>()
                .orderByDesc(DailyClose::getCloseDate)
                .orderByDesc(DailyClose::getId);
        if (date != null) {
            wrapper.eq(DailyClose::getCloseDate, date);
        }
        if (!user.hasRole("ADMIN") && !user.hasRole("FINANCE")) {
            wrapper.eq(DailyClose::getCashierId, user.getId());
        }
        List<DailyClose> rows = mapper.selectList(wrapper.last("LIMIT 100"));
        fillCashierNames(rows);
        return rows;
    }

    private void fillCashierNames(List<DailyClose> rows) {
        if (rows.isEmpty()) {
            return;
        }
        List<Long> ids = rows.stream().map(DailyClose::getCashierId)
                .filter(java.util.Objects::nonNull).distinct().toList();
        if (ids.isEmpty()) {
            return;
        }
        String placeholders = ids.stream().map(id -> "?").collect(Collectors.joining(","));
        Map<Long, String> names = new HashMap<>();
        jdbc.query("SELECT id, real_name FROM sys_user WHERE id IN (" + placeholders + ")",
                rs -> {
                    names.put(rs.getLong("id"), rs.getString("real_name"));
                }, ids.toArray());
        rows.forEach(row -> row.setCashierName(names.get(row.getCashierId())));
    }

    public boolean isClosed(Long cashierId, LocalDate date) {
        return mapper.selectCount(new LambdaQueryWrapper<DailyClose>()
                .eq(DailyClose::getCashierId, cashierId)
                .eq(DailyClose::getCloseDate, date)) > 0;
    }

    @Transactional
    @Audit(action = "DAILY_CLOSE", module = "settlement", bizType = "DAILY_CLOSE")
    public DailyClose close(LocalDate date) {
        LoginUser user = SecurityUtils.current();
        LocalDate closeDate = date == null ? LocalDate.now() : date;
        if (closeDate.isAfter(LocalDate.now())) {
            throw new BizException("不能对未来的日期日结");
        }
        if (isClosed(user.getId(), closeDate)) {
            throw new BizException("该日期已经日结，不能重复操作");
        }
        Map<String, Object> settle = first(jdbc.queryForList("""
                SELECT COUNT(*) AS cnt,
                       COALESCE(SUM(total_amount), 0) AS total,
                       COALESCE(SUM(insurance_amount), 0) AS insurance,
                       COALESCE(SUM(self_amount), 0) AS self
                FROM settle_order
                WHERE status = 'SUCCESS' AND cashier_id = ? AND DATE(paid_at) = ?
                """, user.getId(), closeDate));
        Map<String, Object> refund = first(jdbc.queryForList("""
                SELECT COALESCE(SUM(amount), 0) AS amount
                FROM refund_order
                WHERE status = 'SUCCESS' AND operator_id = ? AND DATE(created_at) = ?
                """, user.getId(), closeDate));
        Map<String, Object> registration = first(jdbc.queryForList("""
                SELECT COALESCE(SUM(reg_fee), 0) AS amount
                FROM registration
                WHERE created_by = ? AND visit_date = ? AND status <> 'CANCELLED'
                """, user.getId(), closeDate));

        DailyClose close = new DailyClose();
        close.setCashierId(user.getId());
        close.setCloseDate(closeDate);
        close.setSettleCount(intValue(settle.get("cnt")));
        close.setTotalAmount(decimal(settle.get("total")));
        close.setInsuranceAmount(decimal(settle.get("insurance")));
        close.setSelfAmount(decimal(settle.get("self")));
        close.setRefundAmount(decimal(refund.get("amount")));
        close.setRegAmount(decimal(registration.get("amount")));
        close.setStatus("CLOSED");
        close.setClosedAt(LocalDateTime.now());
        close.setCashierName(user.getRealName());
        mapper.insert(close);
        return close;
    }

    private Map<String, Object> first(List<Map<String, Object>> rows) {
        return rows.isEmpty() ? Map.of() : rows.get(0);
    }

    private BigDecimal decimal(Object value) {
        return value == null ? BigDecimal.ZERO : new BigDecimal(value.toString());
    }

    private Integer intValue(Object value) {
        return value == null ? 0 : ((Number) value).intValue();
    }
}
