// 套餐模型
export interface TaoCanModel {
    id?: number//
    name?: string// 名称
    times?: number// 每日消费次数
    price?: number// 价格
    startHour?: string// 可用开始时间 小时
    endHour?: string// 可用结束时间 小时
    roomId?: number[]// 场地id
    storeId?: number// 店铺id
    limitQuantity?: number// 限购数量
    useDay?: number[]|string[]// 可用星期
    sort?: number// 排序码
    isRenewal?: number// 是否支持续费 0否1是
    balancePay?: number// 是否支持余额支付 0否1是
    isHoliday?: number// 是否节假日可用 0否1是
    state?: number// 状态
    days?: number// 可用天数
    hours?: number// 小时数
    packageType?: number// 套餐类型
    goodsNum?: any// 商品数量
    meiTuan?: string// 美团团购id
    douYin?: string// 抖音团购id
    detailVOS?: TaoCanGoodsModel[]// 套餐商品列表
    roomType?: number// 房间类型 查询条件
}

// 套餐商品
export interface TaoCanGoodsModel {
    id?: number//
    packageId?: number// 套餐id
    chooseType?: number// 1套餐商品 2自选商品
    optionalNum?: number// 可选数量
    num?: number// 商品数量
    goodsList?: TaoCanGoodsInfoModel[]// 套餐商品明细
}

// 套餐商品明细
export interface TaoCanGoodsInfoModel {
    id?: number//
    goodsId?: number// 商品id
    specId?: number[]// 规格明细
    detailId?: number// 套餐商品id
    goodsName?: string//
    specNames?: string[]//
    imgUri?: string//
    num?: number// 商品数量
    goodsPrice?: number// 商品价格
    specifications?: TaoCanGoodsInfoSpecificationsModel[]// 备注列表
}

// 套餐商品规格明细
export interface TaoCanGoodsInfoSpecificationsModel {
    id: number
    bindId: number// 规格id
    imgUri: any[]// 图片
    commodityId: number// 商品id
    score: number// 积分
    name: string// 选项名称
    scorePrice: number// 积分价格
    originalPrice: number// 原价
    discountedPrice: number// 优惠价
    inventory: number// 库存
    state: number// 状态
    createTime: string// 创建时间
    updateTime: string// 修改时间
}