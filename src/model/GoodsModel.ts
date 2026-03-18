export interface GoodsModel {
    id?: number// 商品id
    imgUri?: string[]// 图片信息
    scorePrice?: number// 积分价格
    originalPrice?: number// 原价格
    discountedPrice?: number// 优惠价
    name?: string// 商品名称
    inventory?: number// 商品库存
    purchaseLimit?: number// 限购 -1不限购
    purchaseRestrictionDay?: number// 限购时间
    balancePay?: number// 是否支持余额支付 1: 支持 0: 不支持
    memberDiscount?: number// 是否支持会员折扣
    scoreCommodity?: number// 是否积分商品 1: 积分商品 0: 非积分商品
    availableStart?: string// 可用时间-开始
    availableStop?: string// 可用时间-结束
    availableHourStart?: number// 可用时间-小时-开始
    availableHourStop?: number// 可用时间-小时-结束
    availableWeek?: number[]// 周内可用天[1,2,3,4,5,6,7]
    specificationGroups?: GoodsSpecificationGroupsModel[]// 规格明细
    unit?: string// 单位
    state?: string// 状态
    salesNum?: number// 销量
    bindId?: number// 分类id
}

export interface GoodsSpecificationGroupsModel {
    id?: number//
    name?: string// 名称
    state?: number// 状态
    createTime?: string// 创建时间
    updateTime?: string// 修改时间
    specifications?: GoodsSpecificationGroupsSpecificationsModel[]// 规格明细
}

export interface GoodsSpecificationGroupsSpecificationsModel {
    id?: number//
    bindId?: number// 规格id
    imgUri?: string[]// 图片
    commodityId?: number// 商品id
    score?: number// 积分
    name?: string// 选项名称
    scorePrice?: number// 积分价格
    originalPrice?: number// 原价
    discountedPrice?: number// 优惠价
    inventory?: number// 库存
    state?: number// 状态
    createTime?: string// 创建时间
    updateTime?: string// 修改时间
}