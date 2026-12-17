package com.clinic.modules.patient.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.clinic.modules.patient.entity.Patient;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface PatientMapper extends BaseMapper<Patient> {
}
