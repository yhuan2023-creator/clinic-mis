package com.clinic.modules.appointment.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.clinic.common.audit.Audit;
import com.clinic.common.exception.BizException;
import com.clinic.common.util.SecurityUtils;
import com.clinic.modules.appointment.dto.ScheduleDtos;
import com.clinic.modules.appointment.entity.DoctorSchedule;
import com.clinic.modules.appointment.entity.ScheduleSlot;
import com.clinic.modules.appointment.mapper.DoctorScheduleMapper;
import com.clinic.modules.appointment.mapper.ScheduleSlotMapper;
import com.clinic.modules.system.entity.Department;
import com.clinic.modules.system.mapper.DepartmentMapper;
import com.clinic.modules.system.entity.SysUser;
import com.clinic.modules.system.mapper.SysUserMapper;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class ScheduleService {

    private final DoctorScheduleMapper scheduleMapper;
    private final ScheduleSlotMapper slotMapper;
    private final SysUserMapper userMapper;
    private final DepartmentMapper departmentMapper;
    private final JdbcTemplate jdbcTemplate;

    public ScheduleService(DoctorScheduleMapper scheduleMapper, ScheduleSlotMapper slotMapper,
                           SysUserMapper userMapper, DepartmentMapper departmentMapper,
                           JdbcTemplate jdbcTemplate) {
        this.scheduleMapper = scheduleMapper;
        this.slotMapper = slotMapper;
        this.userMapper = userMapper;
        this.departmentMapper = departmentMapper;
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<ScheduleDtos.ScheduleView> list(LocalDate from, LocalDate to, Long doctorId, Long deptId) {
        LocalDate start = from == null ? LocalDate.now() : from;
        LocalDate end = to == null ? start.plusDays(7) : to;
        StringBuilder sql = new StringBuilder("""
                SELECT s.id, s.doctor_id, s.dept_id, s.schedule_date, s.period, s.start_time, s.end_time,
                       s.slot_minutes, s.capacity, s.visit_type, s.status,
                       u.real_name AS doctor_name, d.name AS dept_name,
                       (SELECT COUNT(*) FROM schedule_slot sl WHERE sl.schedule_id = s.id) AS total_slots,
                       (SELECT COUNT(*) FROM schedule_slot sl
                         WHERE sl.schedule_id = s.id AND sl.status = 'OPEN' AND sl.booked < sl.capacity) AS available_slots
                  FROM doctor_schedule s
                  JOIN sys_user u ON u.id = s.doctor_id
                  JOIN department d ON d.id = s.dept_id
                 WHERE s.schedule_date BETWEEN ? AND ?
                """);
        java.util.List<Object> args = new java.util.ArrayList<>();
        args.add(start);
        args.add(end);
        if (doctorId != null) {
            sql.append(" AND s.doctor_id = ?");
            args.add(doctorId);
        }
        if (deptId != null) {
            sql.append(" AND s.dept_id = ?");
            args.add(deptId);
        }
        sql.append(" ORDER BY s.schedule_date, s.start_time");
        return jdbcTemplate.query(sql.toString(), (rs, rowNum) -> new ScheduleDtos.ScheduleView(
                rs.getLong("id"), rs.getLong("doctor_id"), rs.getString("doctor_name"),
                rs.getLong("dept_id"), rs.getString("dept_name"),
                rs.getObject("schedule_date", LocalDate.class), rs.getString("period"),
                rs.getObject("start_time", LocalTime.class), rs.getObject("end_time", LocalTime.class),
                rs.getInt("slot_minutes"), rs.getInt("capacity"), rs.getInt("total_slots"),
                rs.getInt("available_slots"), rs.getString("visit_type"), rs.getString("status")
        ), args.toArray());
    }

    public List<ScheduleDtos.SlotView> slots(Long scheduleId) {
        if (scheduleMapper.selectById(scheduleId) == null) {
            throw new BizException(404, "排班不存在");
        }
        return slotMapper.selectList(new LambdaQueryWrapper<ScheduleSlot>()
                        .eq(ScheduleSlot::getScheduleId, scheduleId)
                        .orderByAsc(ScheduleSlot::getSlotTime))
                .stream().map(slot -> new ScheduleDtos.SlotView(slot.getId(), slot.getSlotTime(),
                        slot.getEndTime(), slot.getCapacity(), slot.getBooked(), slot.getStatus()))
                .toList();
    }

    @Transactional
    @Audit(action = "SCHEDULE_CREATE", module = "appointment", bizType = "SCHEDULE")
    public ScheduleDtos.ScheduleView create(ScheduleDtos.ScheduleReq req) {
        LocalDate today = LocalDate.now();
        if (req.date().isBefore(today)) {
            throw new BizException(400, "不能创建过去日期的排班");
        }
        if (req.date().isAfter(today.plusDays(30))) {
            throw new BizException(400, "最多只能提前 30 天排班");
        }
        LocalTime start = req.startTime();
        LocalTime end = req.endTime();
        if (!start.isBefore(end)) {
            throw new BizException(400, "开始时间必须早于结束时间");
        }
        int slotMinutes = req.slotMinutes() == null ? 15 : req.slotMinutes();
        int capacity = req.capacity() == null ? 1 : req.capacity();
        if (java.time.Duration.between(start, end).toMinutes() < slotMinutes) {
            throw new BizException(400, "排班时长不足一个号源间隔");
        }

        SysUser doctor = userMapper.selectById(req.doctorId());
        if (doctor == null || doctor.getStatus() == null || doctor.getStatus() != 1) {
            throw new BizException(404, "医生不存在或已停用");
        }
        if (!userMapper.selectRoleCodes(doctor.getId()).contains("DOCTOR")) {
            throw new BizException(400, "所选用户不是医生");
        }
        Department dept = departmentMapper.selectById(req.deptId());
        if (dept == null || dept.getStatus() == null || dept.getStatus() != 1) {
            throw new BizException(404, "科室不存在或已停用");
        }

        DoctorSchedule schedule = new DoctorSchedule();
        schedule.setDoctorId(doctor.getId());
        schedule.setDeptId(dept.getId());
        schedule.setScheduleDate(req.date());
        schedule.setPeriod(req.period());
        schedule.setStartTime(start);
        schedule.setEndTime(end);
        schedule.setSlotMinutes(slotMinutes);
        schedule.setCapacity(capacity);
        schedule.setVisitType(req.visitType() == null ? "GENERAL" : req.visitType());
        schedule.setStatus("OPEN");
        schedule.setCreatedBy(SecurityUtils.userId());
        try {
            scheduleMapper.insert(schedule);
        } catch (DuplicateKeyException e) {
            throw new BizException(409, "该医生当天该时段已有排班");
        }

        LocalTime cursor = start;
        while (!cursor.plusMinutes(slotMinutes).isAfter(end)) {
            ScheduleSlot slot = new ScheduleSlot();
            slot.setScheduleId(schedule.getId());
            slot.setSlotTime(cursor);
            slot.setEndTime(cursor.plusMinutes(slotMinutes));
            slot.setCapacity(capacity);
            slot.setBooked(0);
            slot.setStatus("OPEN");
            slotMapper.insert(slot);
            cursor = cursor.plusMinutes(slotMinutes);
        }
        return view(schedule.getId());
    }

    @Transactional
    @Audit(action = "SCHEDULE_CLOSE", module = "appointment", bizType = "SCHEDULE")
    public void close(Long id) {
        DoctorSchedule schedule = scheduleMapper.selectById(id);
        if (schedule == null) {
            throw new BizException(404, "排班不存在");
        }
        schedule.setStatus("CLOSED");
        scheduleMapper.updateById(schedule);
        jdbcTemplate.update("UPDATE schedule_slot SET status = 'CLOSED' WHERE schedule_id = ? AND booked = 0", id);
    }

    public ScheduleDtos.ScheduleView view(Long id) {
        List<ScheduleDtos.ScheduleView> list = jdbcTemplate.query("""
                        SELECT s.id, s.doctor_id, s.dept_id, s.schedule_date, s.period, s.start_time, s.end_time,
                               s.slot_minutes, s.capacity, s.visit_type, s.status,
                               u.real_name AS doctor_name, d.name AS dept_name,
                               (SELECT COUNT(*) FROM schedule_slot sl WHERE sl.schedule_id = s.id) AS total_slots,
                               (SELECT COUNT(*) FROM schedule_slot sl
                                 WHERE sl.schedule_id = s.id AND sl.status = 'OPEN' AND sl.booked < sl.capacity) AS available_slots
                          FROM doctor_schedule s
                          JOIN sys_user u ON u.id = s.doctor_id
                          JOIN department d ON d.id = s.dept_id
                         WHERE s.id = ?
                        """,
                (rs, rowNum) -> new ScheduleDtos.ScheduleView(
                        rs.getLong("id"), rs.getLong("doctor_id"), rs.getString("doctor_name"),
                        rs.getLong("dept_id"), rs.getString("dept_name"),
                        rs.getObject("schedule_date", LocalDate.class), rs.getString("period"),
                        rs.getObject("start_time", LocalTime.class), rs.getObject("end_time", LocalTime.class),
                        rs.getInt("slot_minutes"), rs.getInt("capacity"), rs.getInt("total_slots"),
                        rs.getInt("available_slots"), rs.getString("visit_type"), rs.getString("status")),
                id);
        if (list.isEmpty()) {
            throw new BizException(404, "排班不存在");
        }
        return list.get(0);
    }
}
