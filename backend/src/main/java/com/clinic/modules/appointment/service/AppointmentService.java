package com.clinic.modules.appointment.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.clinic.common.api.PageResult;
import com.clinic.common.audit.Audit;
import com.clinic.common.exception.BizException;
import com.clinic.common.util.SecurityUtils;
import com.clinic.crypto.CryptoService;
import com.clinic.crypto.MaskUtil;
import com.clinic.modules.appointment.dto.AppointmentDtos;
import com.clinic.modules.appointment.entity.Appointment;
import com.clinic.modules.appointment.entity.DoctorSchedule;
import com.clinic.modules.appointment.entity.MpUser;
import com.clinic.modules.appointment.entity.ScheduleSlot;
import com.clinic.modules.appointment.mapper.AppointmentMapper;
import com.clinic.modules.appointment.mapper.DoctorScheduleMapper;
import com.clinic.modules.appointment.mapper.ScheduleSlotMapper;
import com.clinic.modules.patient.entity.Patient;
import com.clinic.modules.registration.dto.RegistrationDtos;
import com.clinic.modules.registration.service.RegistrationService;
import com.clinic.modules.system.service.ConfigService;
import com.clinic.seq.BizNoService;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentMapper appointmentMapper;
    private final ScheduleSlotMapper slotMapper;
    private final DoctorScheduleMapper scheduleMapper;
    private final MpPatientService mpPatientService;
    private final RegistrationService registrationService;
    private final CryptoService crypto;
    private final BizNoService bizNoService;
    private final ConfigService configService;
    private final JdbcTemplate jdbcTemplate;

    public AppointmentService(AppointmentMapper appointmentMapper, ScheduleSlotMapper slotMapper,
                              DoctorScheduleMapper scheduleMapper, MpPatientService mpPatientService,
                              RegistrationService registrationService, CryptoService crypto,
                              BizNoService bizNoService, ConfigService configService,
                              JdbcTemplate jdbcTemplate) {
        this.appointmentMapper = appointmentMapper;
        this.slotMapper = slotMapper;
        this.scheduleMapper = scheduleMapper;
        this.mpPatientService = mpPatientService;
        this.registrationService = registrationService;
        this.crypto = crypto;
        this.bizNoService = bizNoService;
        this.configService = configService;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional
    @Audit(action = "APPOINTMENT_BOOK", module = "appointment", bizType = "APPOINTMENT")
    public AppointmentDtos.AppointmentView book(AppointmentDtos.BookReq req) {
        MpUser mpUser = mpPatientService.currentMpUser();
        Patient patient = mpPatientService.requireOwnedPatient(req.patientId());
        ScheduleSlot slot = slotMapper.selectById(req.slotId());
        if (slot == null) {
            throw new BizException(404, "号源不存在");
        }
        DoctorSchedule schedule = scheduleMapper.selectById(slot.getScheduleId());
        if (schedule == null || !"OPEN".equals(schedule.getStatus())) {
            throw new BizException(409, "该排班已停诊");
        }
        LocalDateTime slotStart = LocalDateTime.of(schedule.getScheduleDate(), slot.getSlotTime());
        if (slotStart.isBefore(LocalDateTime.now().plusMinutes(15))) {
            throw new BizException(400, "该号源已过预约时间");
        }
        int capacity = slot.getCapacity() == null ? 1 : slot.getCapacity();
        String status = slot.getStatus();
        if (!"OPEN".equals(status) || slot.getBooked() == null || slot.getBooked() >= capacity) {
            throw new BizException(409, "该号源已被约满，请选择其他时段");
        }
        if (slotMapper.hold(slot.getId()) == 0) {
            throw new BizException(409, "该号源刚刚被约走，请刷新后重试");
        }

        Appointment appointment = new Appointment();
        appointment.setAppointmentNo(bizNoService.next("YY"));
        appointment.setMpUserId(mpUser.getId());
        appointment.setPatientId(patient.getId());
        appointment.setScheduleId(schedule.getId());
        appointment.setSlotId(slot.getId());
        appointment.setDoctorId(schedule.getDoctorId());
        appointment.setDeptId(schedule.getDeptId());
        appointment.setAppointmentDate(schedule.getScheduleDate());
        appointment.setSlotTime(slot.getSlotTime());
        appointment.setVisitType(schedule.getVisitType());
        appointment.setStatus("BOOKED");
        appointment.setSource("MINIPROGRAM");
        appointment.setContactPhone(StringUtils.hasText(req.contactPhone())
                ? req.contactPhone().trim().replaceAll("[\\s-]", "")
                : crypto.decrypt(patient.getPhoneCipher()));
        try {
            appointmentMapper.insert(appointment);
        } catch (DuplicateKeyException e) {
            throw new BizException(409, "您已预约过该医生的这个排班，请勿重复预约");
        }
        return view(appointment.getId());
    }

    @Transactional
    @Audit(action = "APPOINTMENT_CANCEL", module = "appointment", bizType = "APPOINTMENT")
    public void cancel(Long id, String reason) {
        MpUser mpUser = mpPatientService.currentMpUser();
        Appointment appointment = require(id);
        if (!mpUser.getId().equals(appointment.getMpUserId())) {
            throw new BizException(403, "只能取消自己的预约");
        }
        if (!"BOOKED".equals(appointment.getStatus())) {
            throw new BizException(409, "该预约当前状态不可取消");
        }
        int beforeMinutes = Integer.parseInt(configService.get("appointment.cancel.before.minutes", "120"));
        LocalDateTime slotStart = LocalDateTime.of(appointment.getAppointmentDate(), appointment.getSlotTime());
        if (LocalDateTime.now().isAfter(slotStart.minusMinutes(beforeMinutes))) {
            throw new BizException(409, "距就诊时间不足 " + beforeMinutes + " 分钟，无法自助取消，请联系收费窗口");
        }
        appointment.setStatus("CANCELLED");
        appointment.setCancelReason(StringUtils.hasText(reason) ? reason : "患者取消");
        appointmentMapper.updateById(appointment);
        slotMapper.release(appointment.getSlotId());
    }

    @Transactional
    @Audit(action = "APPOINTMENT_STAFF_CANCEL", module = "appointment", bizType = "APPOINTMENT")
    public void staffCancel(Long id, String reason) {
        Appointment appointment = require(id);
        if (!"BOOKED".equals(appointment.getStatus())) {
            throw new BizException(409, "该预约当前状态不可取消");
        }
        appointment.setStatus("CANCELLED");
        appointment.setCancelReason(StringUtils.hasText(reason) ? reason : "窗口取消");
        appointmentMapper.updateById(appointment);
        slotMapper.release(appointment.getSlotId());
    }

    @Transactional
    @Audit(action = "APPOINTMENT_CHECKIN", module = "appointment", bizType = "APPOINTMENT")
    public AppointmentDtos.AppointmentView checkIn(Long id) {
        Appointment appointment = require(id);
        if ("CHECKED_IN".equals(appointment.getStatus())) {
            return view(id);
        }
        if (!"BOOKED".equals(appointment.getStatus())) {
            throw new BizException(409, "只有已预约状态可以签到");
        }
        if (!LocalDate.now().equals(appointment.getAppointmentDate())) {
            throw new BizException(409, "只能当天签到");
        }
        RegistrationDtos.CreateReq req = new RegistrationDtos.CreateReq(
                appointment.getPatientId(), appointment.getDeptId(), appointment.getDoctorId(),
                appointment.getVisitType(), "线上预约签到 " + appointment.getAppointmentNo());
        var registration = registrationService.create(req);
        appointment.setStatus("CHECKED_IN");
        appointment.setRegistrationId(registration.id());
        appointment.setCheckedInAt(LocalDateTime.now());
        appointmentMapper.updateById(appointment);
        return view(id);
    }

    public List<AppointmentDtos.AppointmentView> myList(String status) {
        MpUser mpUser = mpPatientService.currentMpUser();
        StringBuilder sql = new StringBuilder(baseSql() + " WHERE a.mp_user_id = ?");
        java.util.List<Object> args = new java.util.ArrayList<>();
        args.add(mpUser.getId());
        if (StringUtils.hasText(status)) {
            sql.append(" AND a.status = ?");
            args.add(status);
        }
        sql.append(" ORDER BY a.appointment_date DESC, a.slot_time DESC");
        return jdbcTemplate.query(sql.toString(), (rs, rowNum) -> map(rs), args.toArray());
    }

    public PageResult<AppointmentDtos.AppointmentView> staffPage(int page, int size, LocalDate date,
                                                                 String status, String keyword) {
        int safePage = Math.max(page, 1);
        int safeSize = Math.min(Math.max(size, 1), 100);
        StringBuilder where = new StringBuilder(" WHERE 1 = 1");
        java.util.List<Object> args = new java.util.ArrayList<>();
        if (date != null) {
            where.append(" AND a.appointment_date = ?");
            args.add(date);
        }
        if (StringUtils.hasText(status)) {
            where.append(" AND a.status = ?");
            args.add(status);
        }
        if (StringUtils.hasText(keyword)) {
            where.append(" AND (a.appointment_no LIKE ? OR p.name LIKE ? OR a.contact_phone LIKE ?)");
            String like = "%" + keyword.trim() + "%";
            args.add(like);
            args.add(like);
            args.add(like);
        }
        Long total = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM appointment a JOIN patient p ON p.id = a.patient_id"
                + where, Long.class, args.toArray());
        java.util.List<Object> pageArgs = new java.util.ArrayList<>(args);
        pageArgs.add(safeSize);
        pageArgs.add((safePage - 1) * safeSize);
        List<AppointmentDtos.AppointmentView> records = jdbcTemplate.query(
                baseSql() + where + " ORDER BY a.appointment_date DESC, a.slot_time DESC LIMIT ? OFFSET ?",
                (rs, rowNum) -> map(rs), pageArgs.toArray());
        return PageResult.of(records, total == null ? 0 : total, safePage, safeSize);
    }

    public AppointmentDtos.AppointmentView view(Long id) {
        List<AppointmentDtos.AppointmentView> list = jdbcTemplate.query(baseSql() + " WHERE a.id = ?",
                (rs, rowNum) -> map(rs), id);
        if (list.isEmpty()) {
            throw new BizException(404, "预约不存在");
        }
        return list.get(0);
    }

    private Appointment require(Long id) {
        Appointment appointment = appointmentMapper.selectById(id);
        if (appointment == null) {
            throw new BizException(404, "预约不存在");
        }
        return appointment;
    }

    private String baseSql() {
        return """
                SELECT a.id, a.appointment_no, a.patient_id, p.name AS patient_name, a.contact_phone,
                       a.doctor_id, u.real_name AS doctor_name, d.name AS dept_name,
                       a.appointment_date, a.slot_time, a.visit_type, a.status, a.source,
                       a.registration_id, a.created_at
                  FROM appointment a
                  JOIN patient p ON p.id = a.patient_id
                  JOIN sys_user u ON u.id = a.doctor_id
                  JOIN department d ON d.id = a.dept_id
                """;
    }

    private AppointmentDtos.AppointmentView map(java.sql.ResultSet rs) throws java.sql.SQLException {
        return new AppointmentDtos.AppointmentView(
                rs.getLong("id"), rs.getString("appointment_no"), rs.getLong("patient_id"),
                rs.getString("patient_name"), MaskUtil.phone(rs.getString("contact_phone")),
                rs.getLong("doctor_id"), rs.getString("doctor_name"), rs.getString("dept_name"),
                rs.getObject("appointment_date", LocalDate.class),
                rs.getObject("slot_time", LocalTime.class),
                rs.getString("visit_type"), rs.getString("status"), rs.getString("source"),
                (Long) rs.getObject("registration_id"), rs.getTimestamp("created_at") == null
                ? null : rs.getTimestamp("created_at").toLocalDateTime());
    }
}
