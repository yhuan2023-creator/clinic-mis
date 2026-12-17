package com.clinic.modules.appointment.client;

import com.clinic.common.exception.BizException;
import com.clinic.config.MiniProgramProperties;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;

/** 调用微信 jscode2session，把 wx.login 的临时 code 换成 openid/unionid。 */
@Component
public class WxLoginClient {

    private final MiniProgramProperties properties;
    private final ObjectMapper objectMapper;

    public WxLoginClient(MiniProgramProperties properties, ObjectMapper objectMapper) {
        this.properties = properties;
        this.objectMapper = objectMapper;
    }

    public WxSession code2Session(String code) {
        if (!StringUtils.hasText(properties.getAppid()) || !StringUtils.hasText(properties.getSecret())) {
            throw new BizException(500, "小程序 AppID/AppSecret 未配置，请设置 WX_APPID、WX_SECRET 并关闭 WX_MOCK");
        }
        try {
            String body = RestClient.create()
                    .get()
                    .uri(properties.getLoginUrl(), uri -> uri
                            .queryParam("appid", properties.getAppid())
                            .queryParam("secret", properties.getSecret())
                            .queryParam("js_code", code)
                            .queryParam("grant_type", "authorization_code")
                            .build())
                    .accept(MediaType.APPLICATION_JSON)
                    .retrieve()
                    .body(String.class);
            JsonNode node = objectMapper.readTree(body == null ? "{}" : body);
            int errcode = node.path("errcode").asInt(0);
            if (errcode != 0) {
                throw new BizException(401, "微信登录失败：" + node.path("errmsg").asText("未知错误"));
            }
            String openid = node.path("openid").asText(null);
            if (!StringUtils.hasText(openid)) {
                throw new BizException(401, "微信登录失败：未返回 openid");
            }
            return new WxSession(openid, node.path("unionid").asText(null));
        } catch (BizException e) {
            throw e;
        } catch (Exception e) {
            throw new BizException(502, "微信登录服务暂时不可用");
        }
    }

    public record WxSession(String openId, String unionId) {
    }
}
