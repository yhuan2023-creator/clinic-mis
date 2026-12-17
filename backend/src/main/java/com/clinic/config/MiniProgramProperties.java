package com.clinic.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/** 微信小程序登录配置。生产环境通过 WX_APPID / WX_SECRET / WX_MOCK 注入。 */
@Data
@Component
@ConfigurationProperties(prefix = "clinic.miniprogram")
public class MiniProgramProperties {

    /** 小程序 AppID。 */
    private String appid;
    /** 小程序 AppSecret，只从环境变量读取，不写入仓库。 */
    private String secret;
    /** 本地开发模式：不调用微信接口，用 deviceId 生成稳定的模拟 openid。 */
    private boolean mock = true;
    /** 微信 jscode2session 地址。 */
    private String loginUrl = "https://api.weixin.qq.com/sns/jscode2session";
}
