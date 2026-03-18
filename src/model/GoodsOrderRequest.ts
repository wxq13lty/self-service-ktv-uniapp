// 商品订单提交
export interface GoodsOrderRequest {
    storeId?: number// 店铺id
    roomId?: number// 房间id
    packageId?: number// 套餐id
    userOrderNo?: string// 用户订单号
    detailList?: GoodsOrderDetailRequest[]// 订单详情
}

export interface GoodsOrderDetailRequest {
    id: number// 商品id
    orderNo?: string// 订单号
    goodsId: number// 商品id
    specId: number[]// 规格id
    num: number// 数量
}