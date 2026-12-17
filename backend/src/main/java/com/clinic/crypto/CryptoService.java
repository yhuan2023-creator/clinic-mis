package com.clinic.crypto;

import com.clinic.common.exception.BizException;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.Mac;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;

/**
 * 敏感数据加解密与盲索引。
 *
 * <p>AES-256-GCM：密文格式 Base64(12字节IV || 密文 || 16字节Tag)。
 * HMAC-SHA256：同一明文归一化后得到稳定盲索引，供等值查询使用，不可逆。</p>
 */
@Service
public class CryptoService {

    private static final int IV_LENGTH = 12;
    private static final int TAG_BITS = 128;

    private final SecretKeySpec aesKey;
    private final SecretKeySpec hmacKey;
    private final SecureRandom random = new SecureRandom();

    public CryptoService(CryptoProperties properties) {
        byte[] aes = Base64.getDecoder().decode(properties.getAesKey());
        byte[] hmac = Base64.getDecoder().decode(properties.getHmacKey());
        if (aes.length != 32) {
            throw new IllegalStateException("AES 密钥必须为 32 字节（AES-256），当前 " + aes.length + " 字节");
        }
        if (hmac.length < 32) {
            throw new IllegalStateException("HMAC 密钥至少 32 字节");
        }
        this.aesKey = new SecretKeySpec(aes, "AES");
        this.hmacKey = new SecretKeySpec(hmac, "HmacSHA256");
    }

    public String encrypt(String plain) {
        if (plain == null || plain.isBlank()) {
            return null;
        }
        try {
            byte[] iv = new byte[IV_LENGTH];
            random.nextBytes(iv);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, aesKey, new GCMParameterSpec(TAG_BITS, iv));
            byte[] encrypted = cipher.doFinal(plain.getBytes(StandardCharsets.UTF_8));
            byte[] out = new byte[iv.length + encrypted.length];
            System.arraycopy(iv, 0, out, 0, iv.length);
            System.arraycopy(encrypted, 0, out, iv.length, encrypted.length);
            return Base64.getEncoder().encodeToString(out);
        } catch (Exception e) {
            throw new BizException(500, "敏感数据加密失败");
        }
    }

    public String decrypt(String cipherText) {
        if (cipherText == null || cipherText.isBlank()) {
            return null;
        }
        try {
            byte[] all = Base64.getDecoder().decode(cipherText);
            byte[] iv = new byte[IV_LENGTH];
            byte[] body = new byte[all.length - IV_LENGTH];
            System.arraycopy(all, 0, iv, 0, IV_LENGTH);
            System.arraycopy(all, IV_LENGTH, body, 0, body.length);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, aesKey, new GCMParameterSpec(TAG_BITS, iv));
            return new String(cipher.doFinal(body), StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new BizException(500, "敏感数据解密失败，密钥可能不匹配");
        }
    }

    /** 盲索引：归一化后的 HMAC-SHA256，十六进制小写。 */
    public String blindIndex(String plain) {
        if (plain == null || plain.isBlank()) {
            return null;
        }
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(hmacKey);
            byte[] digest = mac.doFinal(normalize(plain).getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception e) {
            throw new BizException(500, "盲索引计算失败");
        }
    }

    private String normalize(String value) {
        return value.trim().replaceAll("[\\s-]", "").toUpperCase();
    }
}
