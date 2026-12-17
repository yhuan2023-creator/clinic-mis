package com.clinic.crypto;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class MaskUtilTest {

    @Test
    @DisplayName("姓名只保留姓，其余用星号")
    void maskName() {
        assertThat(MaskUtil.name("张三")).isEqualTo("张*");
        assertThat(MaskUtil.name("欧阳娜娜")).isEqualTo("欧**");
        assertThat(MaskUtil.name("李")).isEqualTo("*");
        assertThat(MaskUtil.name(null)).isEmpty();
    }

    @Test
    @DisplayName("身份证保留前6后4")
    void maskIdCard() {
        assertThat(MaskUtil.idCard("110101199001011234")).isEqualTo("110101****1234");
        assertThat(MaskUtil.idCard("11010119900101123X")).isEqualTo("110101****123X");
    }

    @Test
    @DisplayName("手机号保留前3后4")
    void maskPhone() {
        assertThat(MaskUtil.phone("13800138000")).isEqualTo("138****8000");
    }

    @Test
    @DisplayName("短字符串全部打码，避免泄露")
    void shortValueFullyMasked() {
        assertThat(MaskUtil.idCard("1234567890")).isEqualTo("**********");
        assertThat(MaskUtil.phone("1234567")).isEqualTo("*******");
        assertThat(MaskUtil.generic("")).isEmpty();
    }
}
