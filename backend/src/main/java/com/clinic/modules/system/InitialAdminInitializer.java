package com.clinic.modules.system;

import com.clinic.modules.system.entity.SysUser;
import com.clinic.modules.system.mapper.SysUserMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Set;

/**
 * 生产环境首次启动时创建唯一初始管理员。
 *
 * <p>不内置任何默认密码：用户名、密码必须通过环境变量
 * {@code CLINIC_ADMIN_USERNAME}、{@code CLINIC_ADMIN_PASSWORD} 注入。
 * 数据库已有用户时不做任何修改，避免覆盖现网账号。</p>
 */
@Component
@Profile("prod")
public class InitialAdminInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(InitialAdminInitializer.class);

    private static final Set<String> WEAK_PASSWORDS = Set.of(
            "admin123", "12345678", "123456789", "password", "Password1", "clinic123"
    );

    private final SysUserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    @Value("${clinic.bootstrap.username:admin}")
    private String username;

    @Value("${clinic.bootstrap.password:}")
    private String password;

    public InitialAdminInitializer(SysUserMapper userMapper,
                                   PasswordEncoder passwordEncoder,
                                   JdbcTemplate jdbcTemplate) {
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(ApplicationArguments args) {
        Long count = userMapper.selectCount(null);
        if (count != null && count > 0) {
            log.info("检测到已有用户，跳过初始管理员创建。");
            return;
        }

        String adminUsername = username == null ? "" : username.trim();
        if (adminUsername.isEmpty()) {
            throw new IllegalStateException("首次启动必须设置 CLINIC_ADMIN_USERNAME。");
        }
        if (password == null || password.isBlank()) {
            throw new IllegalStateException(
                    "首次启动必须设置 CLINIC_ADMIN_PASSWORD（至少 8 位，禁止使用默认密码）。");
        }
        if (password.length() < 8 || WEAK_PASSWORDS.contains(password)) {
            throw new IllegalStateException(
                    "CLINIC_ADMIN_PASSWORD 强度不足：至少 8 位，且不能使用常见弱口令。");
        }

        Long roleId = userMapper.selectRoleIdByCode("ADMIN");
        if (roleId == null) {
            throw new IllegalStateException("未找到 ADMIN 角色，请先导入 sql/schema.sql 与 sql/seed.sql。");
        }

        SysUser user = new SysUser();
        user.setUsername(adminUsername);
        user.setPassword(passwordEncoder.encode(password));
        user.setRealName("系统管理员");
        user.setStatus(1);
        userMapper.insert(user);
        jdbcTemplate.update("INSERT INTO sys_user_role (user_id, role_id) VALUES (?, ?)",
                user.getId(), roleId);

        log.warn("已创建初始管理员账号 [{}]。请登录后立即修改密码，并妥善保管 .env 文件。", adminUsername);
    }
}
