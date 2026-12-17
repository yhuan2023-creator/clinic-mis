package com.clinic.common.util;

import com.clinic.common.exception.BizException;
import com.clinic.security.LoginUser;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static LoginUser currentOrNull() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof LoginUser user) {
            return user;
        }
        return null;
    }

    public static LoginUser current() {
        LoginUser user = currentOrNull();
        if (user == null) {
            throw new BizException(401, "登录已过期，请重新登录");
        }
        return user;
    }

    public static Long userId() {
        return current().getId();
    }

    public static boolean hasPermission(String code) {
        LoginUser user = currentOrNull();
        return user != null && user.getPermissions().contains(code);
    }

    public static boolean allScope() {
        LoginUser user = currentOrNull();
        return user != null && "ALL".equals(user.getDataScope());
    }
}
