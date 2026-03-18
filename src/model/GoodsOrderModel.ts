export interface GoodsOrderModel {
    id?: number// id
    userId?: number// 用户id
    orderNo?: string// 订单号
    couponId?: number// 优惠券id
    roomId?: number// 房间id
    packageId?: number// 套餐id
    totalAmount?: number// 订单总价
    payType?: number// 支付方式
    expireTime?: string// 订单超时时间
    deliveryType?: number// 取货方式
    storeId?: number// 店铺id
    storeName?: string// 店铺id
    discountAmount?: number// 优惠金额
    actualAmount?: number// 实付金额
    orderStatus?: number// 订单状态
    pickCode?: string// 取货码
    detailList?: GoodsOrderDetailModel[]// 订单详情
    createTime?: string// 创建时间
    goodsVOS?: GoodsOrderVOS[]// 商品明细
}

export interface GoodsOrderDetailModel {
    id?: number// id
    orderNo?: string// 订单号
    goodsId?: number// 商品id
    specId?: number[]// 规格id
    num?: number// 数量
    price?: number// 价格
}

export interface GoodsOrderVOS {
    id?: number// id
    orderNo?: string// 订单号
    goodsId?: number// 商品id
    specId?: number// 规格id
    num?: number// 数量
    price?: number// 价格
    goodsName?: string// 商品名称
    specName?: string[]// 规格名称
}

export interface GoodsOrderRequest extends GoodsOrderModel {
    page: number
    size: number
}