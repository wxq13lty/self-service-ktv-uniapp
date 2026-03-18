import type { TaoCanModel } from '@/model/TaoCanModel'

export interface NearbyStoreListParams {
    longitude: number
    latitude: number
    search: string
    city: string
    page: number
    pageSize: number
    offset: number
}

export interface NearbyStoreListResponse {
    id: number
    name: string
    bannerUri: string
    province: string
    city: string
    district: string
    address: string
    businessHoursStart: Array<number>
    businessHoursStop: Array<number>
    longitude: number
    latitude: number
    tag: string[]
    wifiSid: string
    wifiPwd: string
    state: number
    distance: number
    freeRoom: number
    totalRoom: number
}

export interface CityListParams {
    'tenant-id'?: number
}

export interface CityListResponse {
    city: []
}

/**
 * 门店列表、详情响应数据接口
 */
export interface StoreDetailResponse {
    /** 标识 */
    id: number

    /** 门店名称 */
    name: string

    /** 门店封面URI */
    bannerUri: string

    /** 广告banner（字符串数组） */
    bannerAdvUri: string[]

    /** 省份 */
    province: string

    /** 市 */
    city: string

    /** 区 */
    district: string

    /** 详细地址 */
    address: string

    /** 营业开始时间（建议格式：HH:mm，如 "09:00"） */
    businessHoursStart: number[]

    /** 营业结束时间（建议格式：HH:mm，如 "22:00"） */
    businessHoursStop: number[]

    /** 经度 */
    longitude: number

    /** 纬度 */
    latitude: number

    /** 门店标签（JSON 数组，但实际为字符串数组） */
    tag: string[]

    /** WIFI 名称 */
    wifiSid: string

    /** WIFI 密码 */
    wifiPwd: string

    /** 客服微信 */
    customerServiceWechat: string

    /** 过期时间（ISO 8601 日期字符串，如 "2025-12-31"） */
    expireTime: string // date 类型在 JSON 中为 string

    /** 企业微信 Hook URL */
    wechatHook: string

    /** 门店指引图片 URI */
    locationGuidanceUri: string

    /** 抖音门店标识 */
    douyinStoreId: string

    /** 支持全国通用余额 */
    generalBalanceSupport: boolean

    /** 发票支持 */
    invoiceSupport: boolean

    /** 自带酒水支持 */
    selfDrinksSupport: boolean

    /** 支持取消订单 */
    cancelOrderSupport: boolean

    /** 下单须知 */
    orderingInstructions: string

    /** 退款说明 */
    refundInstructions: string

    /** 公告类型：1=图文, 2=图片 */
    notifyType: number // string(byte) 实际传输为数字字符串或整数，建议用 number

    /** 公告内容 */
    notify: string

    /** 门店状态：1=开业中, 0=筹备中 */
    state: number // integer(int32)

    distance: number

    // 使用中房间数量
    freeRoom: number
    // 总房间数量
    totalRoom: number
}

/**
 * 门店编辑参数
 */
/**
 * 门店编辑参数
 * 根据数据库表结构：带 [v] 的为必填项
 */
export interface StoreEditParams {
    /** 标识 (PRI) */
    id: number

    /** 门店名称 [v] */
    name: string

    /** 门店封面URI [v] */
    bannerUri: string

    /** 广告banner（字符串数组） */
    bannerAdvUri?: string[]

    /** 省份 [v] */
    province: string

    /** 市 [v] */
    city: string

    /** 区 [v] */
    district: string

    /** 详细地址 [v] */
    address: string

    /** 营业开始时间 [v] */
    businessHoursStart: string

    /** 营业结束时间 [v] */
    businessHoursStop: string

    /** 经度 [v] */
    longitude: number

    /** 纬度 [v] */
    latitude: number

    /** 门店标签 [v] (JSON数组) */
    tag: string[]

    /** 门店状态 [v] 1=开业中, 0=筹备中 */
    state: number

    /** 过期时间 [v] */
    expireTime: string

    // --- 以下为非必填项 ---

    /** WIFI 名称 */
    wifiSid?: string

    /** WIFI 密码 */
    wifiPwd?: string

    /** 客服微信 */
    customerServiceWechat?: string

    /** 企业微信 Hook URL */
    wechatHook?: string

    /** 门店指引图片 URI */
    locationGuidanceUri?: string

    /** 抖音门店标识 */
    douyinStoreId?: string

    /** 支持全国通用余额 */
    generalBalanceSupport?: boolean

    /** 发票支持 */
    invoiceSupport?: boolean

    /** 自带酒水支持 */
    selfDrinksSupport?: boolean

    /** 支持取消订单 */
    cancelOrderSupport?: boolean

    /** 下单须知 */
    orderingInstructions?: string

    /** 退款说明 */
    refundInstructions?: string

    /** 公告类型 */
    notifyType?: number | string

    /** 公告内容 */
    notify?: string
}

/**
 * 门店公告更新请求参数
 */
export interface UpdateNotifyParams {
    /** 门店标识 */
    storeId?: number

    /** 公告类型 1: 图文 2:图片 */
    notifyType?: number

    /** 公告内容 */
    notify?: string
}

/**
 * 修改门店位置的请求参数
 */
export interface UpdateStoreLocationParams {
    /** 门店ID（必填） */
    storeId: number

    /** 省份 */
    province?: string

    /** 市 */
    city?: string

    /** 区 */
    district?: string

    /** 详细地址 */
    address?: string

    /** 经度 */
    longitude?: number

    /** 纬度 */
    latitude?: number
}

/**
 * 播报类型枚举
 */
export type BroadcastType
    = | 'WELCOME'
    | 'ORDER_START'
    | 'RENEW'
    | 'BEFORE_END_30'
    | 'BEFORE_END_15'
    | 'BEFORE_END_5'
    | 'ORDER_END'

/**
 * 门店播报信息
 */
export interface StoreBroadcastListResponse {
    /** 创建时间 */
    createTime: string // ISO 8601 格式，如 "2025-04-05T10:30:00Z"

    /** 更新时间 */
    updateTime: string

    /** 创建人 */
    creator: string

    /** 修改人 */
    updater: string

    /** 是否已删除 */
    deleted: boolean

    /** 主键ID */
    id: number // integer(int64)

    /** 所属门店ID */
    storeId: number // integer(int64)

    /** 播报类型（枚举） */
    broadcastType: BroadcastType

    /** 状态（byte 类型，实际为字符串） */
    state: string

    /** 播报内容 */
    content: string
}

/**
 * 单条播报信息
 */
export interface BroadcastItem {
    /** 创建时间（可选） */
    createTime?: string // ISO 8601 格式，如 "2025-04-05T10:30:00Z"

    /** 更新时间（可选） */
    updateTime?: string

    /** 创建人（可选） */
    creator?: string

    /** 修改人（可选） */
    updater?: string

    /** 是否已删除 */
    deleted?: boolean

    /** 主键ID（可选，更新时传） */
    id?: number // integer(int64)

    /** 所属门店ID */
    storeId: number // integer(int64) → 必填

    /** 播报类型（枚举） */
    broadcastType: BroadcastType

    /** 状态（byte 字符串） */
    state: string

    /** 播报内容 */
    content: string
}

/**
 * 门店播报保存请求参数
 */
export interface SaveStoreBroadcastParams {
    /** 门店ID（必填） */
    storeId: number // integer(int64)

    /** 播报列表（数组） */
    broadcast: BroadcastItem[]
}

// 场地价格项 - 原价
export interface RoomPriceItem {
    /* 价格标识 */
    id: number

    /* 开始时间 - 小时 */
    hourStart: number

    /* 结束时间 - 小时 */
    hourStop: number

    /* 价格 */
    price: number
}

// 场地价格项 - 优惠价
export interface DiscountPriceItem {
    /* 价格标识 */
    id: number

    /* 开始时间 - 小时 */
    hourStart: number

    /* 结束时间 - 小时 */
    hourStop: number

    /* 价格 */
    price: number
}

// 场地/房间列表项
export interface StoreRoomItem {
    /* 标识 */
    id: number

    /* 门店标识 */
    bindId: number

    /* 分类标识 */
    classification: number

    /* 分类名称 */
    classificationName: string

    /* 房间名称 */
    name: string

    /* 房间类别 1: KTV */
    type: 1

    /* 房间类型 */
    typeId: number

    /* 房间默认商品/套餐 */
    defaultCommodityId: number

    /* 房间商品/套餐 JSON数组 */
    commodityId: Record<string, unknown>[]

    /* 房间介绍 */
    description: string

    /* 状态 0:空闲 1:使用中 2:清洁 -1:禁用 3:维修 */
    state: -1 | 0 | 1 | 2 | 3

    /* 房间标签 */
    tag: string[]

    /* */
    micKey: string

    /* */
    micKeySec: string

    /* 低消 */
    lowAttenuation: number

    /* 押金 */
    deposit: number

    /* 是否开启保洁 */
    cleaning: boolean

    /* 是否预定 */
    reserve: boolean

    /* 消费中 门 常开 */
    consumptionNormallyOpen: boolean

    /* 自动上电 */
    automaticPowerOn: boolean

    /* 是否允许更换场地 */
    changeSite: boolean

    /* 管理员开电时间 - 分钟 */
    administratorPowerOnTime: number

    /* 允许提前开始时间 - 小时 */
    liftStart: number

    /* 禁用时间-开始 */
    disableTimeStart: number[]

    /* 禁用时间-结束 */
    disableTimeStop: number[]

    /* 房间价格 - 原价 */
    price: RoomPriceItem[]

    /* 房间价格 - 优惠价格 */
    discountPrices: DiscountPriceItem[]

    /* 排序 */
    sort: number

    packageList: TaoCanModel[]
    orderVOList: StoreRoomOrderModel[]

    // 当前消费订单编号
    orderNo?: string
}

// 门店包间/场地订单列表
export interface StoreRoomOrderModel {
    startTime: string
    endTime: string
    orderStatus: number
}

// 场地表单 - 价格
export interface StoreRoomPrice {
    id?: number
    storeId: number
    availableHourStart: number
    availableHourStop: number
    originalPrice: number
}

// 场地表单
export interface StoreRoomForm {
    /** 标识 */
    id?: number

    /** 绑定租户门店 */
    bindId: number

    /** 房间类型标识 */
    classification: number

    /** 场地图片列表 */
    bannerUri: string[]

    /** 房间名称 */
    name: string

    /** 房间类别 1: KTV */
    type: number

    /** 房间类型 */
    typeId: number

    /** 房间默认商品/套餐 */
    defaultCommodityId: number

    /** 房间商品/套餐 JSON数组 */
    commodityId: number[]

    /** 房间介绍 */
    description: string

    /** 状态 1: 空闲 0:使用中 */
    state: 0 | 1

    /** 房间标签 */
    tag: string[]

    /** 房间排序 */
    sort: number

    /** 点歌机KEY */
    micKey: string

    /** 点歌机KEY */
    micKeySec: string

    /** 预付费价格 */
    prepaidPrice: number

    /** 低消 */
    lowAttenuation: number

    /** 押金 */
    deposit: number

    /** 是否开启保洁 */
    cleaning: boolean

    /** 是否预定 */
    reserve: boolean

    /** 消费中 门 常开 */
    consumptionNormallyOpen: boolean

    /** 自动上电 */
    automaticPowerOn: boolean

    /** 是否允许更换场地 */
    changeSite: boolean

    /** 管理员开电时间 - 分钟 */
    administratorPowerOnTime: number

    /** 允许提前开始时间 - 小时 */
    liftStart: number

    /** 禁用时间 */
    disableTimeStart: string

    /** 禁用时间-结束 */
    disableTimeStop: string

    /** 价格 */
    price: Partial<StoreRoomPrice>[]
}

// 场地拷贝
export interface RoomCopyParams {
    /** 场地标识 */
    roomId: number
    /** 场地名称 */
    name: string
    /** 场地类别 1: KTV */
    type: number
    /** 场地分类 */
    classification: number
}

// 场地分类项
export interface RoomClassificationItem {
    /* */
    createTime: string

    /* */
    updateTime: string

    /* */
    creator: string

    /* */
    updater: string

    /* */
    deleted: boolean

    /* */
    id: number

    /* */
    storeId: number

    /* */
    name: string

    /* */
    state: 0 | 1
}

export interface RoomClassificationForm {
    /* */
    id?: number

    /* */
    storeId: number

    /* */
    name: string

    /* */
    state: 0 | 1
}

export interface StoreRoomQuery {
    storeId: number
    classification?: number
    roomType?: string
    page: number
    pageSize: number
}

export interface RoomClassificationQuery {
    storeId: number
    roomType: 'KTV' | 'CHESS' | 'BILLIARD' | 'INTERNET_BAR'
}

export interface RoomStateForm {
    roomId: string
    state: 'FREE' | 'APPLY' | 'CLEAN' | 'SERVICE' | 'DISABLE'
}

export interface RightsT {
    id?: number
    type: number
    content: string
}

export interface StoreMemberDiscountDTO {
    id?: number
    storeId: number
    score: number
    level: number
    rights: RightsT[]
}

// 房间/场地类型
export interface RoomType {
	id: number // 标识
	bindId: number // 门店标识
	classification: number // 分类标识
	name: string // 房间名称
	type: number // 房间类别 1: KTV
	defaultCommodityId: number // 房间默认商品套餐
	commodityId: number[] // 房间商品套餐 JSON数组
	description: string // 房间介绍
	state: string // 状态 1: 空闲 0:使用中 2：维护中
	tag: string[] // 房间标签
	micKey: string // 点歌机KEY
	micKeySec: string // 点歌机SEC
	lowAttenuation: number // 低消
	deposit: number // 押金
	cleaning: boolean // 是否开启保洁
	reserve: boolean // 是否预定
	consumptionNormallyOpen: boolean // 消费中 门 常开
	automaticPowerOn: boolean // 自动上电
	changeSite: boolean // 是否允许更换场地
	administratorPowerOnTime: number // 管理员开电时间 - 分钟
	liftStart: number // 允许提前开始时间 - 小时
	disableTimeStart: string // 禁用时间开始
	disableTimeStop: string // 禁用时间结束
	prices: StoreRoomPriceVO[] // 房间价格 - 原价
	discountPrices: StoreRoomPriceVO[] // 房间价格 - 优惠价格
	powerSupply: number // 1开0关
}

// 房间价格VO
export interface StoreRoomPriceVO {
	id: number // 价格标识
	hourStart: number // 开始时间 - 小时
	hourStop: number // 结束时间 - 小时
	price: number // 价格
}

// 商户端门店详情类型
export interface MerchantStoreDetailResponse {
    totalAmount: number // 总金额
    totalOrderNum: number // 总订单数
    balanceIncome: number // 充值收入
    orderIncome: number // 预定收入
    goodsIncome: number // 商品收入
    newUser: number // 新用户
    newMember: number // 新会员
    oldMember: number // 复购客户
    balancePay: number // 余额支付
    tuanGou: number // 团购收入
    platformPay: number // 平台收入
}

/** 门店用户列表 */
export interface StoreUserRequest {
    storeId?: number
    phone: string
    page: number
    pageSize: number
    offset?: number
}
/** 门店列表响应 */
export interface StoreUserModel {
    total: number
    list: StoreUserItem[]
}
/** 用户实例 */
export interface StoreUserItem {
    id: number
    mobile: string
    balance: number
    storeBalance: number
    coupon: number
    avatar: string
    nickName: string
}

/** 订单统计请求参数 */
export interface OrderStatisticsParams {
    storeId: number
    startTime?: string
    endTime?: string
}

/** 订单统计响应数据 */
export interface OrderStatisticsVO {
    roomName: string
    avgHour: number
}