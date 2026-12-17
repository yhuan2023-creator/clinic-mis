package com.clinic.modules.system.mapper;

import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;

@Mapper
public interface BizSequenceMapper {

    @Insert("""
            INSERT INTO biz_sequence(seq_key, seq_date, seq_value)
            VALUES(#{key}, #{date}, 1)
            ON DUPLICATE KEY UPDATE seq_value = seq_value + 1
            """)
    int bump(@Param("key") String key, @Param("date") LocalDate date);

    @Select("SELECT seq_value FROM biz_sequence WHERE seq_key = #{key} AND seq_date = #{date}")
    long current(@Param("key") String key, @Param("date") LocalDate date);
}
