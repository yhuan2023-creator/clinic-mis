package com.clinic.common.audit;

import com.clinic.common.util.SecurityUtils;
import com.clinic.modules.system.mapper.AuditLogMapper;
import com.clinic.security.LoginUser;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Service
public class AuditService {

    private static final Logger log = LoggerFactory.getLogger(AuditService.class);

    private final AuditLogMapper mapper;

    public AuditService(AuditLogMapper mapper) {
        this.mapper = mapper;
    }

    public void record(String action, String module, String bizType, String bizId, String detail) {
        try {
            AuditLog entry = new AuditLog();
            LoginUser user = SecurityUtils.currentOrNull();
            if (user != null) {
                entry.setUserId(user.getId());
                entry.setUsername(user.getUsername());
            }
            entry.setAction(action);
            entry.setModule(module);
            entry.setBizType(bizType);
            entry.setBizId(bizId);
            entry.setDetail(truncate(detail, 4000));
            entry.setIp(clientIp());
            mapper.insert(entry);
        } catch (Exception e) {
            // 审计失败不能吞掉业务，但必须留下系统日志，便于后续补偿。
            log.error("审计日志写入失败 action={} module={} detail={}", action, module, detail, e);
        }
    }

    public void record(String action, String module, String bizType, String bizId) {
        record(action, module, bizType, bizId, null);
    }

    private String truncate(String value, int max) {
        if (value == null || value.length() <= max) {
            return value;
        }
        return value.substring(0, max) + "...[truncated]";
    }

    private String clientIp() {
        ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attrs == null) {
            return null;
        }
        HttpServletRequest request = attrs.getRequest();
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
