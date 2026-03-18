export default interface OrderModel {
    id?: number//
    type?: number// 订单类型
    orderNo?: string// 订单号
    userId?: number// 用户id
    avatar?: string// 用户头像
    nickname?: string// 用户昵称
    mobile?: string// 用户手机号
    storeId?: number// 店铺id
    roomId?: number// 房间id
    startTime?: string// 开始时间
    endTime?: string// 结束时间
    orderStatus?: number// 订单状态 1、未支付 2、待消费 3、使用中 4、已完成 5、已取消
    balancePay?: number// 余额支付部分
    cashPay?: number// 个人支付部分
    totalAmount?: number// 订单总价
    couponId?: number// 优惠券id
    deposit?: number// 押金
    venueFee?: number// 场地费
    memberDeduction?: number// 会员抵抗
    createTime?: string// 创建时间
    roomName?: string// 房间名称
    expireTime?: string// 支付超时时间
    storeName?: string// 门店名称
    bannerUri?: string// 门店封面
    goodsNum?: number// 商品数量
    details?: OrderDetailsModel[]// 订单详情
    goodsVOS?: OrderGoodsVOS[]// 商品明细
    orderSource?: number// 0小程序,1抖音，2美团
    payStatus?: number// 0未支付,1已支付
    hours?: number// 时长（小时）
    isPlace?: number // 是否挂单 0否，1是
    isLock?: number // 是否锁单 0否，1是
    roomType?:string // 房间类型
    isChoose?: 0|1 // 是否选择商品
}

export interface OrderDetailsModel {
    id?: number//
    name?: string// 名称
    content?: string// 内容
    price?: number// 价格
}

export interface OrderGoodsVOS {
    id?: number//
    orderNo?: string// 订单号
    goodsId?: number// 商品id
    specId?: number// 规格id
    num?: number// 数量
    price?: number// 价格
    goodsName?: string// 商品名称
    specName?: string[]// 规格名称
}

export interface OrderRequest extends OrderModel {
    page: number
    size: number
}