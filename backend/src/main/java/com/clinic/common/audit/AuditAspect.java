package com.clinic.common.audit;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.stereotype.Component;

import java.util.Iterator;
import java.util.Map;
import java.util.Set;

@Aspect
@Component
public class AuditAspect {

    private static final Set<String> SENSITIVE = Set.of(
            "password", "idcard", "phone", "cardno", "insuranceno", "diagnosis", "remark", "token");

    private final ObjectMapper objectMapper;
    private final AuditService auditService;

    public AuditAspect(ObjectMapper objectMapper, AuditService auditService) {
        this.objectMapper = objectMapper;
        this.auditService = auditService;
    }

    @Around("@annotation(audit)")
    public Object around(ProceedingJoinPoint joinPoint, Audit audit) throws Throwable {
        String detail = describe(joinPoint.getArgs());
        try {
            Object result = joinPoint.proceed();
            auditService.record(audit.action(), audit.module(), audit.bizType(), null, detail);
            return result;
        } catch (Throwable e) {
            auditService.record(audit.action() + "_FAILED", audit.module(), audit.bizType(), null,
                    detail + ", error=" + e.getMessage());
            throw e;
        }
    }

    private String describe(Object[] args) {
        try {
            ArrayNode array = objectMapper.createArrayNode();
            for (Object arg : args) {
                if (arg == null || arg instanceof ServletRequest || arg instanceof ServletResponse) {
                    continue;
                }
                JsonNode node = objectMapper.valueToTree(arg);
                mask(node);
                array.add(node);
            }
            return objectMapper.writeValueAsString(array);
        } catch (Exception e) {
            return "\"args unavailable\"";
        }
    }

    private void mask(JsonNode node) {
        if (node == null) {
            return;
        }
        if (node.isObject()) {
            ObjectNode object = (ObjectNode) node;
            Iterator<Map.Entry<String, JsonNode>> fields = object.fields();
            while (fields.hasNext()) {
                Map.Entry<String, JsonNode> field = fields.next();
                String key = field.getKey().toLowerCase();
                if (SENSITIVE.stream().anyMatch(key::contains)) {
                    object.put(field.getKey(), "***");
                } else {
                    mask(field.getValue());
                }
            }
        } else if (node.isArray()) {
            node.forEach(this::mask);
        }
    }
}
