export interface RechargeTaoCanModel {
    id?: number// id
    name?: string// 名称
    times?: number// 套餐时长
    price?: number// 价格
    startHour?: number// 可用开始时间 小时
    endHour?: number// 可用结束时间 小时
    roomId?: number[]// 场地id
    storeId?: number// 店铺id
    limitQuantity?: number// 限购数量
    useDay?: number[]// 可用星期
    sort?: number// 排序码
    isRenewal?: number// 是否支持续费 0否1是
    balancePay?: number// 是否支持余额支付 0否1是
    isHoliday?: number// 是否节假日可用 0否1是
    state?: number// 状态
    days?: number// 可用天数
    hours?: number// 小时数
    packageType?: number// 套餐类型
}

export interface RechargeTaoCanRequest extends RechargeTaoCanModel {
    page?: number
    size?: number
}