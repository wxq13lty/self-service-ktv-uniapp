export interface StoreOrderModel {
    id?: number;
    type?: number;//订单类型
    orderNo?: string;//订单号
    userId?: number;//用户id
    storeId?: number;//店铺id
    storeName?: string;//店铺名称
    roomId?: number;//房间id
    roomName?: string;//房间名称
    startTime?: string;//开始时间
    endTime?: string;//结束时间
    hours?: number;//时长（小时）
    orderStatus?: number;//订单状态
    payStatus?: number;//支付状态 0-未支付 1-已支付
    balancePay?: number;//余额支付部分
    cashPay?: number;//个人支付部分
    totalAmount?: number;//订单总价
    couponId?: number;//优惠券id
    deposit?: number;//押金
    venueFee?: number;//场地费
    memberDeduction?: number;//会员抵抗
    source?: number;//订单来源 0-小程序 1-抖音 2-美团
    details?: StoreOrderDetailsModel[];//订单详情
    goodsVOS?: StoreOrderGoodsModel[];//商品明细
    createTime?: string;
}

export interface StoreOrderDetailsModel {
    id?: number//
    name?: string// 名称
    content?: string// 内容
    price?: number// 价格
}

export interface StoreOrderGoodsModel {
    id?: number//
    orderNo?: string// 订单号
    goodsId?: number// 商品id
    specId?: number// 规格id
    num?: number// 数量
    price?: number// 价格
}

export interface StoreOrderRequest extends StoreOrderModel {
    page: number
    size: number
}