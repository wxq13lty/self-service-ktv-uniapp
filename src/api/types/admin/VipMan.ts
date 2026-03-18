/**
 * 会员等级规则 (请求参数)
 */
export interface VipRightDTO {
    id?: number
    type: string
    content: number
}

/**
 * 会员等级规则 (响应数据)
 */
export interface VipRuleListResponse {
    id: number
    name: string
    level: number
    score: number // "成长值"
    rights: VipRightDTO[]
}

/**
 * 修改/保存规则 - 请求参数
 */
export interface EditVipRuleParams {
    id: number // 规则 ID
    storeId?: number // 门店 ID (接口文档标注 false，可能是可选)
    level: number // 等级
    score: number // 成长值
    rights: VipRightDTO[] // 权益列表
}
