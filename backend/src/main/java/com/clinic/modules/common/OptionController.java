package com.clinic.modules.common;

import com.clinic.common.api.ApiResponse;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/** 登录后即可读取的基础选项，供挂号、分诊、医生站等下拉框使用。 */
@RestController
@RequestMapping("/api/options")
public class OptionController {

    private final JdbcTemplate jdbc;

    public OptionController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/departments")
    public ApiResponse<List<Map<String, Object>>> departments() {
        return ApiResponse.ok(jdbc.queryForList(
                "SELECT id, code, name FROM department WHERE status = 1 ORDER BY sort_no, id"));
    }

    @GetMapping("/doctors")
    public ApiResponse<List<Map<String, Object>>> doctors(@RequestParam(required = false) Long deptId) {
        String sql = """
                SELECT u.id, u.real_name AS realName, u.dept_id AS deptId, d.name AS deptName
                FROM sys_user u
                JOIN sys_user_role ur ON ur.user_id = u.id
                JOIN sys_role r ON r.id = ur.role_id
                LEFT JOIN department d ON d.id = u.dept_id
                WHERE r.code = 'DOCTOR' AND u.status = 1
                """;
        if (deptId != null) {
            sql += " AND u.dept_id = ?";
            sql += " ORDER BY u.dept_id, u.id";
            return ApiResponse.ok(jdbc.queryForList(sql, deptId));
        }
        sql += " ORDER BY u.dept_id, u.id";
        return ApiResponse.ok(jdbc.queryForList(sql));
    }
}
