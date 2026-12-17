package com.clinic.modules.admin.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.clinic.common.api.PageResult;
import com.clinic.common.audit.AuditLog;
import com.clinic.modules.system.mapper.AuditLogMapper;
import com.clinic.common.audit.Audit;
import com.clinic.common.exception.BizException;
import com.clinic.modules.admin.dto.AdminDtos;
import com.clinic.modules.doctor.entity.Drug;
import com.clinic.modules.doctor.entity.LabItemCatalog;
import com.clinic.modules.doctor.mapper.DrugMapper;
import com.clinic.modules.doctor.mapper.LabItemCatalogMapper;
import com.clinic.modules.system.entity.SysConfig;
import com.clinic.modules.system.entity.SysRole;
import com.clinic.modules.system.entity.SysUser;
import com.clinic.modules.system.mapper.SysConfigMapper;
import com.clinic.modules.system.mapper.SysRoleMapper;
import com.clinic.modules.system.mapper.SysUserMapper;
import com.clinic.modules.system.service.ConfigService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    private final SysUserMapper userMapper;
    private final SysRoleMapper roleMapper;
    private final DrugMapper drugMapper;
    private final LabItemCatalogMapper labItemMapper;
    private final SysConfigMapper configMapper;
    private final AuditLogMapper auditMapper;
    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwordEncoder;
    private final ConfigService configService;

    public AdminService(SysUserMapper userMapper, SysRoleMapper roleMapper, DrugMapper drugMapper,
                        LabItemCatalogMapper labItemMapper, SysConfigMapper configMapper,
                        AuditLogMapper auditMapper, JdbcTemplate jdbc, PasswordEncoder passwordEncoder,
                        ConfigService configService) {
        this.userMapper = userMapper;
        this.roleMapper = roleMapper;
        this.drugMapper = drugMapper;
        this.labItemMapper = labItemMapper;
        this.configMapper = configMapper;
        this.auditMapper = auditMapper;
        this.jdbc = jdbc;
        this.passwordEncoder = passwordEncoder;
        this.configService = configService;
    }

    public PageResult<Map<String, Object>> users(int page, int size, String keyword) {
        StringBuilder where = new StringBuilder(" WHERE 1=1 ");
        java.util.List<Object> args = new java.util.ArrayList<>();
        if (StringUtils.hasText(keyword)) {
            where.append(" AND (u.username LIKE ? OR u.real_name LIKE ?) ");
            String like = "%" + keyword.trim() + "%";
            args.add(like);
            args.add(like);
        }
        Long total = jdbc.queryForObject("SELECT COUNT(*) FROM sys_user u " + where, Long.class, args.toArray());
        args.add(size);
        args.add((page - 1) * size);
        List<Map<String, Object>> rows = jdbc.queryForList("""
                SELECT u.id, u.username, u.real_name AS realName, u.phone, u.dept_id AS deptId,
                       d.name AS deptName, u.status, u.last_login_at AS lastLoginAt,
                       GROUP_CONCAT(DISTINCT r.name) AS roleNames,
                       GROUP_CONCAT(DISTINCT r.code) AS roleCodes
                FROM sys_user u
                LEFT JOIN department d ON d.id = u.dept_id
                LEFT JOIN sys_user_role ur ON ur.user_id = u.id
                LEFT JOIN sys_role r ON r.id = ur.role_id
                """ + where + " GROUP BY u.id ORDER BY u.id LIMIT ? OFFSET ?", args.toArray());
        return PageResult.of(rows, total == null ? 0 : total, page, size);
    }

    public List<SysRole> roles() {
        return roleMapper.selectList(new LambdaQueryWrapper<SysRole>().orderByAsc(SysRole::getId));
    }

    @Transactional
    @Audit(action = "ADMIN_USER_CREATE", module = "admin", bizType = "USER")
    public SysUser createUser(AdminDtos.UserReq req) {
        Long count = userMapper.selectCount(new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getUsername, req.username().trim()));
        if (count > 0) {
            throw new BizException("用户名已存在");
        }
        SysUser user = new SysUser();
        user.setUsername(req.username().trim());
        user.setPassword(passwordEncoder.encode(req.password()));
        user.setRealName(req.realName().trim());
        user.setPhone(StringUtils.hasText(req.phone()) ? req.phone().trim() : null);
        user.setDeptId(req.deptId());
        user.setStatus(req.status() == null ? 1 : req.status());
        userMapper.insert(user);
        assignRole(user.getId(), req.roleCode());
        return user;
    }

    @Transactional
    @Audit(action = "ADMIN_USER_UPDATE", module = "admin", bizType = "USER")
    public SysUser updateUser(Long id, AdminDtos.UserUpdateReq req) {
        SysUser user = userMapper.selectById(id);
        if (user == null) {
            throw new BizException(404, "用户不存在");
        }
        user.setRealName(req.realName().trim());
        user.setPhone(StringUtils.hasText(req.phone()) ? req.phone().trim() : null);
        user.setDeptId(req.deptId());
        if (req.status() != null) {
            user.setStatus(req.status());
        }
        if (StringUtils.hasText(req.password())) {
            if (req.password().length() < 6) {
                throw new BizException("密码至少 6 位");
            }
            user.setPassword(passwordEncoder.encode(req.password()));
        }
        userMapper.updateById(user);
        if (StringUtils.hasText(req.roleCode())) {
            jdbc.update("DELETE FROM sys_user_role WHERE user_id = ?", id);
            assignRole(id, req.roleCode());
        }
        return user;
    }

    @Transactional
    @Audit(action = "ADMIN_USER_RESET_PASSWORD", module = "admin", bizType = "USER")
    public void resetPassword(Long id, String password) {
        SysUser user = userMapper.selectById(id);
        if (user == null) {
            throw new BizException(404, "用户不存在");
        }
        user.setPassword(passwordEncoder.encode(password));
        userMapper.updateById(user);
    }

    @Transactional
    @Audit(action = "ADMIN_USER_TOGGLE", module = "admin", bizType = "USER")
    public SysUser toggleUser(Long id) {
        SysUser user = userMapper.selectById(id);
        if (user == null) {
            throw new BizException(404, "用户不存在");
        }
        if ("admin".equals(user.getUsername())) {
            throw new BizException("不能停用内置管理员");
        }
        user.setStatus(user.getStatus() != null && user.getStatus() == 1 ? 0 : 1);
        userMapper.updateById(user);
        return user;
    }

    private void assignRole(Long userId, String roleCode) {
        Long roleId = userMapper.selectRoleIdByCode(roleCode);
        if (roleId == null) {
            throw new BizException("角色不存在：" + roleCode);
        }
        jdbc.update("INSERT IGNORE INTO sys_user_role(user_id, role_id) VALUES (?, ?)", userId, roleId);
    }

    public PageResult<Drug> drugs(int page, int size, String keyword) {
        LambdaQueryWrapper<Drug> wrapper = new LambdaQueryWrapper<Drug>().orderByAsc(Drug::getCode);
        if (StringUtils.hasText(keyword)) {
            wrapper.and(w -> w.like(Drug::getName, keyword.trim()).or().like(Drug::getCode, keyword.trim()));
        }
        Page<Drug> result = drugMapper.selectPage(new Page<>(page, size), wrapper);
        return PageResult.of(result.getRecords(), result.getTotal(), page, size);
    }

    @Transactional
    @Audit(action = "ADMIN_DRUG_SAVE", module = "admin", bizType = "DRUG")
    public Drug saveDrug(Long id, AdminDtos.DrugReq req) {
        Drug drug = id == null ? new Drug() : drugMapper.selectById(id);
        if (drug == null) {
            throw new BizException(404, "药品不存在");
        }
        if (id == null) {
            Long count = drugMapper.selectCount(new LambdaQueryWrapper<Drug>().eq(Drug::getCode, req.code().trim()));
            if (count > 0) {
                throw new BizException("药品编码已存在");
            }
        }
        drug.setCode(req.code().trim());
        drug.setName(req.name().trim());
        drug.setSpec(req.spec());
        drug.setUnit(req.unit());
        drug.setPrice(req.price());
        drug.setCategory(req.category().toUpperCase());
        drug.setStatus(req.status() == null ? 1 : req.status());
        if (id == null) {
            drug.setStockQty(0);
            drugMapper.insert(drug);
        } else {
            drugMapper.updateById(drug);
        }
        return drug;
    }

    public PageResult<LabItemCatalog> labItems(int page, int size, String keyword) {
        LambdaQueryWrapper<LabItemCatalog> wrapper = new LambdaQueryWrapper<LabItemCatalog>()
                .orderByAsc(LabItemCatalog::getCode);
        if (StringUtils.hasText(keyword)) {
            wrapper.and(w -> w.like(LabItemCatalog::getName, keyword.trim())
                    .or().like(LabItemCatalog::getCode, keyword.trim()));
        }
        Page<LabItemCatalog> result = labItemMapper.selectPage(new Page<>(page, size), wrapper);
        return PageResult.of(result.getRecords(), result.getTotal(), page, size);
    }

    @Transactional
    @Audit(action = "ADMIN_LAB_ITEM_SAVE", module = "admin", bizType = "LAB_ITEM")
    public LabItemCatalog saveLabItem(Long id, AdminDtos.LabItemReq req) {
        LabItemCatalog item = id == null ? new LabItemCatalog() : labItemMapper.selectById(id);
        if (item == null) {
            throw new BizException(404, "检验项目不存在");
        }
        if (id == null) {
            Long count = labItemMapper.selectCount(new LambdaQueryWrapper<LabItemCatalog>()
                    .eq(LabItemCatalog::getCode, req.code().trim()));
            if (count > 0) {
                throw new BizException("检验项目编码已存在");
            }
        }
        item.setCode(req.code().trim());
        item.setName(req.name().trim());
        item.setPrice(req.price());
        item.setUnit(req.unit());
        item.setRefRange(req.refRange());
        item.setStatus(req.status() == null ? 1 : req.status());
        if (id == null) {
            labItemMapper.insert(item);
        } else {
            labItemMapper.updateById(item);
        }
        return item;
    }

    public List<SysConfig> configs() {
        return configMapper.selectList(new LambdaQueryWrapper<SysConfig>().orderByAsc(SysConfig::getConfigKey));
    }

    @Transactional
    @Audit(action = "ADMIN_CONFIG_UPDATE", module = "admin", bizType = "CONFIG")
    public SysConfig updateConfig(String key, AdminDtos.ConfigReq req) {
        SysConfig config = configMapper.selectOne(new LambdaQueryWrapper<SysConfig>()
                .eq(SysConfig::getConfigKey, key).last("LIMIT 1"));
        if (config == null) {
            throw new BizException(404, "参数不存在");
        }
        config.setConfigValue(req.value());
        if (StringUtils.hasText(req.remark())) {
            config.setRemark(req.remark());
        }
        configMapper.updateById(config);
        configService.update(key, req.value());
        return config;
    }

    public PageResult<AuditLog> auditLogs(int page, int size, String action, String username) {
        LambdaQueryWrapper<AuditLog> wrapper = new LambdaQueryWrapper<AuditLog>()
                .orderByDesc(AuditLog::getId);
        if (StringUtils.hasText(action)) {
            wrapper.like(AuditLog::getAction, action.trim());
        }
        if (StringUtils.hasText(username)) {
            wrapper.like(AuditLog::getUsername, username.trim());
        }
        Page<AuditLog> result = auditMapper.selectPage(new Page<>(page, size), wrapper);
        return PageResult.of(result.getRecords(), result.getTotal(), page, size);
    }
}
