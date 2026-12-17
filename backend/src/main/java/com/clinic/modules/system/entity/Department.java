package com.clinic.modules.system.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("department")
public class Department {

    @TableId(type = IdType.AUTO)
    private Long id;
    private String code;
    private String name;
    private Integer sortNo;
    private Integer status;
}
