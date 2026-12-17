package com.clinic.modules.auth.service;

import com.clinic.common.exception.BizException;
import com.clinic.common.util.SecurityUtils;
import com.clinic.modules.auth.dto.AuthDtos;
import com.clinic.modules.system.entity.SysUser;
import com.clinic.modules.system.mapper.SysUserMapper;
import com.clinic.security.JwtProperties;
import com.clinic.security.JwtUtil;
import com.clinic.security.LoginUser;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final JwtProperties jwtProperties;
    private final SysUserMapper userMapper;

    public AuthService(AuthenticationManager authenticationManager, JwtUtil jwtUtil,
                       JwtProperties jwtProperties, SysUserMapper userMapper) {
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
        this.jwtProperties = jwtProperties;
        this.userMapper = userMapper;
    }

    public AuthDtos.LoginResp login(AuthDtos.LoginReq req) {
        Authentication authentication;
        try {
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(req.username().trim(), req.password()));
        } catch (DisabledException e) {
            throw new BizException(403, "账号已停用，请联系管理员");
        } catch (AuthenticationException e) {
            throw new BizException(401, "用户名或密码错误");
        }
        LoginUser user = (LoginUser) authentication.getPrincipal();
        SysUser update = new SysUser();
        update.setId(user.getId());
        update.setLastLoginAt(LocalDateTime.now());
        userMapper.updateById(update);

        String token = jwtUtil.generate(user);
        return new AuthDtos.LoginResp(token, "Bearer",
                jwtProperties.getExpireHours() * 3600L, toInfo(user));
    }

    public AuthDtos.UserInfo me() {
        return toInfo(SecurityUtils.current());
    }

    public static AuthDtos.UserInfo toInfo(LoginUser user) {
        return new AuthDtos.UserInfo(user.getId(), user.getUsername(), user.getRealName(),
                user.getDeptId(), user.getDeptName(), user.getRoles(), user.getPermissions(),
                user.getDataScope());
    }
}
