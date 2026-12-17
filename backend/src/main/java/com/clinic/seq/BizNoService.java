package com.clinic.seq;

import com.clinic.modules.system.mapper.BizSequenceMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
public class BizNoService {

    private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("yyyyMMdd");
    private static final LocalDate GLOBAL_DATE = LocalDate.of(1970, 1, 1);

    private final BizSequenceMapper mapper;

    public BizNoService(BizSequenceMapper mapper) {
        this.mapper = mapper;
    }

    /** 按日重置的单号，如 R202611210001。 */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public String next(String prefix) {
        LocalDate today = LocalDate.now();
        mapper.bump(prefix, today);
        long value = mapper.current(prefix, today);
        return prefix + today.format(DAY) + String.format("%04d", value);
    }

    /** 全局递增单号，用于患者档案号，如 P000001。 */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public String nextGlobal(String prefix) {
        mapper.bump(prefix, GLOBAL_DATE);
        long value = mapper.current(prefix, GLOBAL_DATE);
        return prefix + String.format("%06d", value);
    }
}
