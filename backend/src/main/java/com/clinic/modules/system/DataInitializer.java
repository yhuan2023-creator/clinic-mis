package com.clinic.modules.system;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.clinic.modules.system.entity.SysUser;
import com.clinic.modules.system.mapper.SysUserMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * 演示环境账号初始化。仅在 clinic.demo.enabled=true 时执行。
 * 生产交付版默认关闭，改由 InitialAdminInitializer 创建唯一初始管理员。
 */
@Component
@ConditionalOnProperty(name = "clinic.demo.enabled", havingValue = "true")
public class DataInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private record SeedUser(String username, String password, String realName, Long deptId, String role) {
    }

    private static final List<SeedUser> USERS = List.of(
            new SeedUser("admin", "admin123", "系统管理员", null, "ADMIN"),
            new SeedUser("cashier01", "123456", "收费员小陈", 1L, "CASHIER"),
            new SeedUser("doctor01", "123456", "张伟", 1L, "DOCTOR"),
            new SeedUser("doctor02", "123456", "李强", 2L, "DOCTOR"),
            new SeedUser("doctor03", "123456", "王芳", 3L, "DOCTOR"),
            new SeedUser("pharmacist01", "123456", "药房小刘", null, "PHARMACIST"),
            new SeedUser("lab01", "123456", "检验科小赵", null, "LAB_TECH"),
            new SeedUser("nurse01", "123456", "护士小周", 1L, "NURSE"),
            new SeedUser("finance01", "123456", "财务小孙", null, "FINANCE")
    );

    private final SysUserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    public DataInitializer(SysUserMapper userMapper, PasswordEncoder passwordEncoder, JdbcTemplate jdbcTemplate) {
        this.userMapper = userMapper;
        this.passwordEncoder = passwordEncoder;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(ApplicationArguments args) {
        int created = 0;
        for (SeedUser seed : USERS) {
            SysUser existing = userMapper.selectOne(new LambdaQueryWrapper<SysUser>()
                    .eq(SysUser::getUsername, seed.username()).last("LIMIT 1"));
            Long userId;
            if (existing == null) {
                SysUser user = new SysUser();
                user.setUsername(seed.username());
                user.setPassword(passwordEncoder.encode(seed.password()));
                user.setRealName(seed.realName());
                user.setDeptId(seed.deptId());
                user.setStatus(1);
                userMapper.insert(user);
                userId = user.getId();
                created++;
            } else {
                userId = existing.getId();
            }
            Long roleId = userMapper.selectRoleIdByCode(seed.role());
            if (roleId != null) {
                jdbcTemplate.update("INSERT IGNORE INTO sys_user_role (user_id, role_id) VALUES (?, ?)",
                        userId, roleId);
            }
        }
        if (created > 0) {
            log.info("已创建 {} 个演示账号，默认管理员 admin/admin123", created);
        }
    }
}
