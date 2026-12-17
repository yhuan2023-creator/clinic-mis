package com.clinic.modules.system.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.clinic.modules.system.entity.SysConfig;
import com.clinic.modules.system.mapper.SysConfigMapper;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ConfigService {

    private final SysConfigMapper mapper;

    public ConfigService(SysConfigMapper mapper) {
        this.mapper = mapper;
    }

    @Cacheable(cacheNames = "config", key = "#key")
    public String get(String key, String defaultValue) {
        SysConfig config = mapper.selectOne(new LambdaQueryWrapper<SysConfig>()
                .eq(SysConfig::getConfigKey, key).last("LIMIT 1"));
        return config == null || config.getConfigValue() == null ? defaultValue : config.getConfigValue();
    }

    public String get(String key) {
        return get(key, null);
    }

    public List<SysConfig> list() {
        return mapper.selectList(new LambdaQueryWrapper<SysConfig>().orderByAsc(SysConfig::getConfigKey));
    }

    @CacheEvict(cacheNames = "config", allEntries = true)
    public void update(String key, String value) {
        SysConfig config = mapper.selectOne(new LambdaQueryWrapper<SysConfig>()
                .eq(SysConfig::getConfigKey, key).last("LIMIT 1"));
        if (config == null) {
            config = new SysConfig();
            config.setConfigKey(key);
            config.setConfigValue(value);
            mapper.insert(config);
        } else {
            config.setConfigValue(value);
            mapper.updateById(config);
        }
    }
}
