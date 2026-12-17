package com.clinic;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * 预约链路集成测试：管理员建排班 -> 小程序 mock 登录 -> 绑定就诊人 -> 预约 -> 防重 -> 取消。
 *
 * <p>依赖隔离库 clinic_test，执行前需运行 scripts/prepare-test-db.ps1。</p>
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class AppointmentIntegrationTest {

    @Autowired
    private TestRestTemplate rest;

    @Autowired
    private JdbcTemplate jdbc;

    @Test
    @DisplayName("预约主链路：建排班、绑定就诊人、预约、防重、取消")
    void appointmentLifecycle() {
        String admin = adminToken();
        Long doctorId = jdbc.queryForObject(
                "SELECT id FROM sys_user WHERE username = 'doctor03'", Long.class);
        Long deptId = jdbc.queryForObject(
                "SELECT dept_id FROM sys_user WHERE username = 'doctor03'", Long.class);
        LocalDate date = LocalDate.now().plusDays(1);

        Map<String, Object> scheduleReq = Map.of(
                "doctorId", doctorId,
                "deptId", deptId,
                "date", date.toString(),
                "period", "AM",
                "startTime", "09:00:00",
                "endTime", "10:00:00",
                "slotMinutes", 30,
                "capacity", 1,
                "visitType", "GENERAL");
        Map<String, Object> scheduleResp = post("/api/schedules", admin, scheduleReq);
        assertThat(scheduleResp).containsEntry("code", 0);
        Map<String, Object> schedule = data(scheduleResp);
        Long scheduleId = number(schedule.get("id"));
        assertThat(scheduleId).isPositive();

        Map<String, Object> mpLogin = post("/api/mp/login", null, Map.of(
                "code", "mock-code",
                "deviceId", "it-appointment-001"));
        assertThat(mpLogin).containsEntry("code", 0);
        String mpToken = (String) data(mpLogin).get("token");
        assertThat(mpToken).isNotBlank();

        Map<String, Object> bind = post("/api/mp/patients", mpToken, Map.of(
                "name", "预约集成测试",
                "idCard", "110101199001011234",
                "phone", "13900001111",
                "relation", "SELF"));
        assertThat(bind).containsEntry("code", 0);
        Long patientId = number(data(bind).get("id"));

        ResponseEntity<Map> slotsResp = exchange(
                "/api/mp/schedules/" + scheduleId + "/slots", HttpMethod.GET, mpToken, null);
        assertThat(slotsResp.getStatusCode()).isEqualTo(HttpStatus.OK);
        List<Map<String, Object>> slots = (List<Map<String, Object>>) slotsResp.getBody().get("data");
        Map<String, Object> slot = slots.stream()
                .filter(s -> "OPEN".equals(s.get("status")))
                .findFirst()
                .orElseThrow();
        Long slotId = number(slot.get("id"));

        Map<String, Object> booked = post("/api/mp/appointments", mpToken, Map.of(
                "patientId", patientId,
                "slotId", slotId,
                "contactPhone", "13900001111"));
        assertThat(booked).containsEntry("code", 0);
        Map<String, Object> appointment = data(booked);
        Long appointmentId = number(appointment.get("id"));
        assertThat(appointment).containsEntry("status", "BOOKED");
        assertThat(appointment.get("appointmentNo")).asString().startsWith("YY");

        ResponseEntity<Map> duplicate = exchange("/api/mp/appointments", HttpMethod.POST, mpToken,
                Map.of("patientId", patientId, "slotId", slotId));
        assertThat(duplicate.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(duplicate.getBody()).containsEntry("code", 409);

        ResponseEntity<Map> cancel = exchange(
                "/api/mp/appointments/" + appointmentId + "/cancel",
                HttpMethod.POST, mpToken, Map.of("reason", "集成测试取消"));
        assertThat(cancel.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(cancel.getBody()).containsEntry("code", 0);

        ResponseEntity<Map> mine = exchange("/api/mp/appointments?status=CANCELLED",
                HttpMethod.GET, mpToken, null);
        assertThat(mine.getStatusCode()).isEqualTo(HttpStatus.OK);
        List<Map<String, Object>> list = (List<Map<String, Object>>) mine.getBody().get("data");
        assertThat(list).anyMatch(a -> number(a.get("id")).equals(appointmentId));
    }

    private Map<String, Object> adminTokenBody() {
        return post("/api/auth/login", null, Map.of("username", "admin", "password", "admin123"));
    }

    private String adminToken() {
        Map<String, Object> body = adminTokenBody();
        assertThat(body).containsEntry("code", 0);
        return (String) data(body).get("token");
    }

    private Map<String, Object> post(String url, String token, Object body) {
        ResponseEntity<Map> resp = exchange(url, HttpMethod.POST, token, body);
        assertThat(resp.getStatusCode().is2xxSuccessful())
                .as("POST %s should succeed, body=%s", url, resp.getBody())
                .isTrue();
        return resp.getBody();
    }

    private ResponseEntity<Map> exchange(String url, HttpMethod method, String token, Object body) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        if (token != null) {
            headers.setBearerAuth(token);
        }
        HttpEntity<Object> entity = new HttpEntity<>(body, headers);
        return rest.exchange(url, method, entity, Map.class);
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> data(Map<String, Object> body) {
        return (Map<String, Object>) body.get("data");
    }

    private Long number(Object value) {
        return value == null ? null : ((Number) value).longValue();
    }
}
