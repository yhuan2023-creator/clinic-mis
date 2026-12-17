package com.clinic;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.test.context.ActiveProfiles;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * 集成测试：启动完整 Spring Boot 容器，连接隔离库 clinic_test。
 *
 * <p>前置条件：本机 3307 的 MySQL 已启动，且已执行
 * {@code scripts/prepare-test-db.ps1} 创建 clinic_test 并导入 schema/seed。</p>
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
class ClinicApplicationIntegrationTest {

    @LocalServerPort
    private int port;

    @Autowired
    private TestRestTemplate rest;

    @Test
    @DisplayName("健康检查返回数据库 UP")
    void healthIsUp() {
        ResponseEntity<Map> resp = rest.getForEntity("/api/health", Map.class);

        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(resp.getBody()).containsEntry("code", 0);
        Map<String, Object> data = (Map<String, Object>) resp.getBody().get("data");
        assertThat(data).containsEntry("status", "UP").containsEntry("database", "UP");
    }

    @Test
    @DisplayName("管理员可以登录并拿到 JWT 与 24+ 权限")
    void adminCanLogin() {
        Map<String, Object> body = login("admin", "admin123");

        assertThat(body).containsEntry("code", 0);
        Map<String, Object> data = (Map<String, Object>) body.get("data");
        assertThat(data.get("token")).asString().isNotBlank();
        Map<String, Object> user = (Map<String, Object>) data.get("user");
        assertThat(user.get("username")).isEqualTo("admin");
        assertThat((List<?>) user.get("permissions")).hasSizeGreaterThanOrEqualTo(24);
    }

    @Test
    @DisplayName("登录后可读取科室选项和待收费列表")
    void authenticatedReadEndpoints() {
        String token = token("admin", "admin123");

        ResponseEntity<Map> departments = exchange("/api/options/departments", token);
        assertThat(departments.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat((List<?>) departments.getBody().get("data")).hasSize(3);

        ResponseEntity<Map> pending = exchange("/api/settlements/pending", token);
        assertThat(pending.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(pending.getBody()).containsEntry("code", 0);

        ResponseEntity<Map> patients = exchange("/api/patients?page=1&size=10", token);
        assertThat(patients.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(patients.getBody()).containsEntry("code", 0);
    }

    @Test
    @DisplayName("未登录访问受保护接口返回 401")
    void anonymousRequestRejected() {
        ResponseEntity<Map> resp = rest.getForEntity("/api/patients", Map.class);
        assertThat(resp.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    private Map<String, Object> login(String username, String password) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, String>> entity = new HttpEntity<>(
                Map.of("username", username, "password", password), headers);
        return rest.postForObject("/api/auth/login", entity, Map.class);
    }

    private String token(String username, String password) {
        Map<String, Object> body = login(username, password);
        Map<String, Object> data = (Map<String, Object>) body.get("data");
        return (String) data.get("token");
    }

    private ResponseEntity<Map> exchange(String url, String token) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(token);
        return rest.exchange(url, HttpMethod.GET, new HttpEntity<>(headers), Map.class);
    }
}
