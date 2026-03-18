export interface RechargeRulesModel {
    id?: number
    storeId?: number// 店铺id
    rechargeAmount?: number// 充值金额
    giftAmount?: number/// /赠送金额
    giftCommodity?: string[]// 赠送商品
}

export interface RechargeRulesRequest extends RechargeRulesModel {
    page?: number
    size?: number
}