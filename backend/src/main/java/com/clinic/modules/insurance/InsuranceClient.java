package com.clinic.modules.insurance;

import static com.clinic.modules.insurance.InsuranceModels.*;

/**
 * 医保平台适配层。业务模块只依赖本接口，不直接调用医保平台。
 */
public interface InsuranceClient {

    PreSettleResp preSettle(PreSettleReq req);

    SettleResp settle(SettleReq req);

    QueryResp query(String requestNo);

    ReverseResp reverse(ReverseReq req);
}
