package com.clinic.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Base64;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtUtilTest {

    private JwtUtil jwtUtil;

    @BeforeEach
    void setUp() {
        JwtProperties properties = new JwtProperties();
        properties.setSecret(Base64.getEncoder().encodeToString(
                "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
                        .getBytes(java.nio.charset.StandardCharsets.UTF_8)));
        properties.setExpireHours(2);
        jwtUtil = new JwtUtil(properties);
    }

    @Test
    @DisplayName("生成的 JWT 可解析出用户名、用户ID和姓名")
    void generateAndParse() {
        LoginUser user = new LoginUser(9L, "cashier01", "x", "收费员", 1L, "普内科",
                true, Set.of("settlement:view"), Set.of("CASHIER"), "SELF");

        String token = jwtUtil.generate(user);
        Claims claims = jwtUtil.parse(token);

        assertThat(jwtUtil.username(token)).isEqualTo("cashier01");
        assertThat(claims.get("uid", Number.class).longValue()).isEqualTo(9L);
        assertThat(claims.get("name", String.class)).isEqualTo("收费员");
    }

    @Test
    @DisplayName("被篡改的 JWT 必须校验失败")
    void tamperedTokenRejected() {
        LoginUser user = new LoginUser(1L, "admin", "x", "管理员", null, null,
                true, Set.of(), Set.of("ADMIN"), "ALL");
        String token = jwtUtil.generate(user);
        String tampered = token.substring(0, token.length() - 2) + "xx";

        assertThatThrownBy(() -> jwtUtil.parse(tampered)).isInstanceOf(JwtException.class);
    }

    @Test
    @DisplayName("其他密钥签发的 JWT 不能通过校验")
    void foreignTokenRejected() {
        JwtProperties other = new JwtProperties();
        other.setSecret(Base64.getEncoder().encodeToString(
                "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"
                        .getBytes(java.nio.charset.StandardCharsets.UTF_8)));
        JwtUtil otherUtil = new JwtUtil(other);
        LoginUser user = new LoginUser(1L, "admin", "x", "管理员", null, null,
                true, Set.of(), Set.of("ADMIN"), "ALL");

        String foreign = otherUtil.generate(user);

        assertThatThrownBy(() -> jwtUtil.parse(foreign)).isInstanceOf(JwtException.class);
    }
}
