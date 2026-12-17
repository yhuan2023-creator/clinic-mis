package com.clinic.modules.appointment.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.clinic.common.exception.BizException;
import com.clinic.common.util.SecurityUtils;
import com.clinic.config.MiniProgramProperties;
import com.clinic.modules.appointment.client.WxLoginClient;
import com.clinic.modules.appointment.dto.MpDtos;
import com.clinic.modules.appointment.entity.MpUser;
import com.clinic.modules.appointment.mapper.MpUserMapper;
import com.clinic.modules.auth.service.AuthService;
import com.clinic.modules.system.entity.SysUser;
import com.clinic.modules.system.mapper.SysUserMapper;
import com.clinic.security.JwtProperties;
import com.clinic.security.JwtUtil;
import com.clinic.security.LoginUser;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.UUID;

@Service
public class MiniProgramAuthService {

    private final MiniProgramProperties properties;
    private final WxLoginClient wxLoginClient;
    private final MpUserMapper mpUserMapper;
    private final SysUserMapper sysUserMapper;
    private final MpPatientService mpPatientService;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final JwtProperties jwtProperties;
    private final UserDetailsService userDetailsService;
    private final JdbcTemplate jdbcTemplate;

    public MiniProgramAuthService(MiniProgramProperties properties, WxLoginClient wxLoginClient,
                                  MpUserMapper mpUserMapper, SysUserMapper sysUserMapper,
                                  MpPatientService mpPatientService, PasswordEncoder passwordEncoder,
                                  JwtUtil jwtUtil, JwtProperties jwtProperties,
                                  UserDetailsService userDetailsService, JdbcTemplate jdbcTemplate) {
        this.properties = properties;
        this.wxLoginClient = wxLoginClient;
        this.mpUserMapper = mpUserMapper;
        this.sysUserMapper = sysUserMapper;
        this.mpPatientService = mpPatientService;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.jwtProperties = jwtProperties;
        this.userDetailsService = userDetailsService;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional
    public MpDtos.LoginResp login(MpDtos.LoginReq req) {
        String openId;
        String unionId = null;
        if (properties.isMock()) {
            if (!StringUtils.hasText(req.deviceId())) {
                throw new BizException(400, "开发模式登录需要 deviceId，请在小程序中生成并持久化一个设备标识");
            }
            openId = "mock_" + sha256(req.deviceId().trim()).substring(0, 40);
        } else {
            WxLoginClient.WxSession session = wxLoginClient.code2Session(req.code().trim());
            openId = session.openId();
            unionId = session.unionId();
        }

        MpUser mpUser = mpUserMapper.selectOne(new LambdaQueryWrapper<MpUser>()
                .eq(MpUser::getOpenId, openId).last("LIMIT 1"));
        if (mpUser == null) {
            mpUser = createMpUser(openId, unionId, req);
        } else {
            if (mpUser.getStatus() == null || mpUser.getStatus() != 1) {
                throw new BizException(403, "该微信账号已被停用");
            }
            MpUser update = new MpUser();
            update.setId(mpUser.getId());
            update.setLastLoginAt(LocalDateTime.now());
            if (StringUtils.hasText(req.nickname())) {
                update.setNickname(req.nickname().trim());
            }
            if (StringUtils.hasText(req.avatarUrl())) {
                update.setAvatarUrl(req.avatarUrl());
            }
            mpUserMapper.updateById(update);
            mpUser.setNickname(StringUtils.hasText(req.nickname()) ? req.nickname().trim() : mpUser.getNickname());
            mpUser.setAvatarUrl(StringUtils.hasText(req.avatarUrl()) ? req.avatarUrl() : mpUser.getAvatarUrl());
        }

        SysUser sysUser = sysUserMapper.selectById(mpUser.getSysUserId());
        if (sysUser == null || sysUser.getStatus() == null || sysUser.getStatus() != 1) {
            throw new BizException(403, "小程序账号关联的院内账号不可用");
        }
        LoginUser loginUser = (LoginUser) userDetailsService.loadUserByUsername(sysUser.getUsername());
        String token = jwtUtil.generate(loginUser);
        return new MpDtos.LoginResp(token, "Bearer", jwtProperties.getExpireHours() * 3600L,
                AuthService.toInfo(loginUser), mpPatientService.listForUser(mpUser.getId()));
    }

    public MpDtos.MeResp me() {
        LoginUser loginUser = SecurityUtils.current();
        MpUser mpUser = mpUserMapper.selectOne(new LambdaQueryWrapper<MpUser>()
                .eq(MpUser::getSysUserId, loginUser.getId()).last("LIMIT 1"));
        if (mpUser == null) {
            throw new BizException(403, "当前账号不是小程序用户");
        }
        return new MpDtos.MeResp(AuthService.toInfo(loginUser),
                mpPatientService.listForUser(mpUser.getId()));
    }

    private MpUser createMpUser(String openId, String unionId, MpDtos.LoginReq req) {
        String username = "mp_" + sha256(openId).substring(0, 24);
        SysUser sysUser = new SysUser();
        sysUser.setUsername(username);
        sysUser.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
        sysUser.setRealName(StringUtils.hasText(req.nickname()) ? req.nickname().trim() : "微信用户");
        sysUser.setStatus(1);
        sysUserMapper.insert(sysUser);

        Long roleId = sysUserMapper.selectRoleIdByCode("PATIENT");
        if (roleId == null) {
            throw new BizException(500, "系统缺少 PATIENT 角色，请先初始化小程序权限");
        }
        jdbcTemplate.update("INSERT IGNORE INTO sys_user_role(user_id, role_id) VALUES (?, ?)",
                sysUser.getId(), roleId);

        MpUser mpUser = new MpUser();
        mpUser.setOpenId(openId);
        mpUser.setUnionId(unionId);
        mpUser.setNickname(StringUtils.hasText(req.nickname()) ? req.nickname().trim() : "微信用户");
        mpUser.setAvatarUrl(req.avatarUrl());
        mpUser.setSysUserId(sysUser.getId());
        mpUser.setStatus(1);
        mpUser.setLastLoginAt(LocalDateTime.now());
        mpUserMapper.insert(mpUser);
        return mpUser;
    }

    private String sha256(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }
}
