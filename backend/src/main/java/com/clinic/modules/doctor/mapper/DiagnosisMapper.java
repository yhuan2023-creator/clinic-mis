package com.clinic.modules.doctor.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.clinic.modules.doctor.entity.Diagnosis;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface DiagnosisMapper extends BaseMapper<Diagnosis> {
}
