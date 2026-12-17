package com.clinic.modules.appointment.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.clinic.modules.appointment.entity.ScheduleSlot;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;

public interface ScheduleSlotMapper extends BaseMapper<ScheduleSlot> {

    /** 原子占号：只有 OPEN 且未满的号源能成功，返回 1 表示占号成功。 */
    @Update("""
            UPDATE schedule_slot
               SET status = CASE WHEN booked + 1 >= capacity THEN 'FULL' ELSE 'OPEN' END,
                   booked = booked + 1
             WHERE id = #{id}
               AND status = 'OPEN'
               AND booked < capacity
            """)
    int hold(@Param("id") Long id);

    /** 取消预约时释放号源。 */
    @Update("""
            UPDATE schedule_slot
               SET booked = GREATEST(booked - 1, 0),
                   status = CASE WHEN status = 'FULL' THEN 'OPEN' ELSE status END
             WHERE id = #{id}
            """)
    int release(@Param("id") Long id);
}
