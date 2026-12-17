package com.clinic.crypto;

import com.clinic.common.exception.BizException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class CryptoServiceTest {

    private CryptoService crypto;

    @BeforeEach
    void setUp() {
        CryptoProperties properties = new CryptoProperties();
        properties.setAesKey(Base64.getEncoder().encodeToString("0123456789abcdef0123456789abcdef".getBytes(StandardCharsets.UTF_8)));
        properties.setHmacKey(Base64.getEncoder().encodeToString("hmac-key-0123456789abcdef0123456789abcdef".getBytes(StandardCharsets.UTF_8)));
        crypto = new CryptoService(properties);
    }

    @Test
    @DisplayName("AES-256-GCM 加解密可以还原中文、身份证和手机号")
    void encryptAndDecryptRoundTrip() {
        String plain = "张三|110101199001011234|13800138000";

        String cipher = crypto.encrypt(plain);
        String decrypted = crypto.decrypt(cipher);

        assertThat(cipher).isNotBlank().isNotEqualTo(plain);
        assertThat(decrypted).isEqualTo(plain);
    }

    @Test
    @DisplayName("同一明文两次加密产生不同密文（随机 IV）")
    void encryptionUsesRandomIv() {
        String a = crypto.encrypt("110101199001011234");
        String b = crypto.encrypt("110101199001011234");

        assertThat(a).isNotEqualTo(b);
        assertThat(crypto.decrypt(a)).isEqualTo(crypto.decrypt(b));
    }

    @Test
    @DisplayName("空值与空白值不加密，直接返回 null")
    void blankValuesReturnNull() {
        assertThat(crypto.encrypt(null)).isNull();
        assertThat(crypto.encrypt("   ")).isNull();
        assertThat(crypto.decrypt(null)).isNull();
        assertThat(crypto.blindIndex(" ")).isNull();
    }

    @Test
    @DisplayName("盲索引对大小写、空格和连字符归一化后保持稳定")
    void blindIndexIsNormalizedAndStable() {
        String a = crypto.blindIndex(" 110101-19900101-1234 ");
        String b = crypto.blindIndex("110101199001011234");
        String c = crypto.blindIndex("110101199001011234x");

        assertThat(a).isEqualTo(b).matches("[0-9a-f]{64}");
        assertThat(c).isNotEqualTo(b);
    }

    @Test
    @DisplayName("篡改密文后解密失败，抛出业务异常而不是返回乱码")
    void tamperedCipherFails() {
        String cipher = crypto.encrypt("13800138000");
        String tampered = cipher.substring(0, cipher.length() - 2)
                + (cipher.endsWith("A") ? "B" : "A")
                + cipher.substring(cipher.length() - 1);

        assertThatThrownBy(() -> crypto.decrypt(tampered))
                .isInstanceOf(BizException.class)
                .hasMessageContaining("解密失败");
    }

    @Test
    @DisplayName("AES 密钥不是 32 字节时启动即失败")
    void invalidAesKeyRejected() {
        CryptoProperties properties = new CryptoProperties();
        properties.setAesKey(Base64.getEncoder().encodeToString("short-key".getBytes(StandardCharsets.UTF_8)));
        properties.setHmacKey(Base64.getEncoder().encodeToString("hmac-key-0123456789abcdef0123456789abcdef".getBytes(StandardCharsets.UTF_8)));

        assertThatThrownBy(() -> new CryptoService(properties))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("AES 密钥必须为 32 字节");
    }
}
