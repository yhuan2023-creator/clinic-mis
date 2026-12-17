package com.clinic.seq;

import com.clinic.modules.system.mapper.BizSequenceMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BizNoServiceTest {

    @Mock
    private BizSequenceMapper mapper;

    @InjectMocks
    private BizNoService bizNoService;

    @Test
    @DisplayName("按日单号格式为 前缀+yyyyMMdd+4位序号")
    void dailyNumber() {
        LocalDate today = LocalDate.now();
        when(mapper.current("R", today)).thenReturn(12L);

        String no = bizNoService.next("R");

        assertThat(no).isEqualTo("R" + today.format(DateTimeFormatter.ofPattern("yyyyMMdd")) + "0012");
        verify(mapper).bump("R", today);
    }

    @Test
    @DisplayName("全局患者号格式为 P+6位序号，日期固定为 1970-01-01")
    void globalNumber() {
        LocalDate global = LocalDate.of(1970, 1, 1);
        when(mapper.current("P", global)).thenReturn(7L);

        String no = bizNoService.nextGlobal("P");

        assertThat(no).isEqualTo("P000007");
        verify(mapper).bump("P", global);
    }
}
