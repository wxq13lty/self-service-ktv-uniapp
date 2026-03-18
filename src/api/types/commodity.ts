export interface Specification {
    /**
     * id 新增不用传
     */
    id?: number

    /**
     * 规格id
     */
    bindId?: number

    /**
     * 图片
     */
    imgUri?: string[]

    /**
     * 商品id
     */
    commodityId?: number

    /**
     * 积分
     */
    score: number

    /**
     * 选项名称
     */
    name: string

    /**
     * 积分价格
     */
    scorePrice?: number

    /**
     * 原价
     */
    originalPrice: number

    /**
     * 优惠价
     */
    discountedPrice?: number

    /**
     * 库存
     */
    inventory?: number

    /**
     * 状态
     */
    state?: number
}
export interface SpecificationGroups {
    /**
     * id 新增不用传
     */
    id?: number
    /**
     * 商品规则组名称
     */
    name?: string
    /**
     * 商品规格组	状态
     */
    state?: number
    /**
     * 商品规格
     */
    specifications: Specification[],
    /**是否备注*/
    isRemark:0|1|never
}
export interface addCommodityT {
    /**
     * 商品id 新增不用传
     */
    id?: number

    /**
     * 门店id
     */
    storeId: number

    /**
     * 分类id
     */
    bindId: number

    /**
     * 图片信息
     */
    imgUri: string[]

    /**
     * 积分价格
     */
    scorePrice: number

    /**
     * 原价格
     */
    originalPrice: number

    /**
     * 优惠价
     */
    discountedPrice: number

    /**
     * 商品名称
     */
    name: string

    /**
     * 商品库存
     */
    inventory: number

    /**
     * 限购 -1不限购
     */
    purchaseLimit: number

    /**
     * 限购时间
     */
    purchaseRestrictionDay: number

    /**
     * 是否支持余额支付 1: 支持 0: 不支持
     */
    balancePay: number

    /**
     * 是否支持会员折扣
     */
    memberDiscount: number

    /**
     * 是否积分商品 1: 积分商品 0: 非积分商品
     */
    scoreCommodity: number

    /**
     * 可用时间-开始
     */
    availableStart: string

    /**
     * 可用时间-结束
     */
    availableStop: string

    /**
     * 可用时间-小时-开始
     */
    availableHourStart: number

    /**
     * 可用时间-小时-结束
     */
    availableHourStop: number

    /**
     * 周内可用天[1,2,3,4,5,6,7]
     */
    availableWeek: number[]
    /**
     * 规格 组
     */
    specificationGroups: SpecificationGroups[]
    /**
     * 单位
     */
    unit: string
    state?: number
    salesNum?: number
}

/**
 * 商品分类
 */
export interface Classification {
    /** 商品id */
    id?: number|null
    /** 分类名称 */
    name?: string
    /** 排序码 */
    sort?: number
    /**	门店id */
    storeId: number
}