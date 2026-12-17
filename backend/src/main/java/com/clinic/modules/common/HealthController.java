package com.clinic.modules.common;

import com.clinic.common.api.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
public class HealthController {

    private final JdbcTemplate jdbc;

    public HealthController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/api/health")
    public ResponseEntity<ApiResponse<Map<String, Object>>> health() {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("app", "clinic-mis");
        data.put("time", LocalDateTime.now());
        try {
            jdbc.queryForObject("SELECT 1", Integer.class);
            data.put("database", "UP");
            data.put("status", "UP");
            return ResponseEntity.ok(ApiResponse.ok(data));
        } catch (Exception ex) {
            data.put("database", "DOWN");
            data.put("status", "DOWN");
            data.put("error", ex.getMessage());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(new ApiResponse<>(503, "database unavailable", data));
        }
    }
}
