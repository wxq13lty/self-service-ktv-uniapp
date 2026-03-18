export interface Coupon {
    id?: number
    name: string
    storeId: number
    /** 优惠券类型 1: 折扣券 2: 抵扣券 3: 商品券 4: 时长券 */
    type: 1 | 2 | 3 | 4
    /** 绑定可使用的商品类别 */
    bindCommodityType?: number
    /** 状态 	状态 1: 已启用 0: 未启用 -1: 禁用 */
    state: -1 | 0 | 1
    /** 开始时间 */
    startTime: string
    /** 结束时间 */
    expiredTime: string
    /** 优惠券类容 */
    content: any[]
    /** 优惠券面值 */
    availableAmount: number
    /** 天数 */
    days: number
    /** 分页查询 */
    page?: number
    /** 分页数量 */
    size?: number
    /** 启用金额 */
    useAmount: number
    /** 是否节假日启用 */
    isHoliday: 0 | 1
    /** 商品单位 */
    unit?: string
    /** 是否已删除 */
    deleted?: boolean
    /** 使用门店 */
    storeName?: string
}

export interface CouponRequest {
    id?: number
    storeId: number
    name?: string
    type?: 1 | 2 | 3 | 4
    bindCommodityType?: number
    startTime?: string
    expiredTime?: string
    content?: any[]
    availableAmount?: number
    days?: number
    useAmount?: number
    isHoliday?: 0 | 1
    state?: 0 | 1
    page: number
    size: number
}
export interface CouponResponse {
    size: number
    total: number
    records: Coupon[]
    pages: number
    current: number
}
export interface activityT {
    id?: number
    /** 活动名称 */
    eventName: string
    /** 店铺id */
    storeId: number
    /** 优惠券id */
    couponId: number
    /** 活动结束时间 */
    endTime: string
    /** 活动开始时间 */
    startTime: string
    /**	优惠券数量 */
    num: number
    /** 活动状态 */
    state: number
}