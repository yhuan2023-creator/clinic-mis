package com.clinic.modules.doctor.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.clinic.modules.doctor.entity.PrescriptionItem;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface PrescriptionItemMapper extends BaseMapper<PrescriptionItem> {
}
