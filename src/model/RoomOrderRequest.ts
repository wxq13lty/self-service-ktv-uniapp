// 房间/套餐订单下单模型
export interface RoomOrderRequest {
    userId?: number// 用户id
    storeId?: number// 店铺id
    roomId?: number// 房间id
    startTime?: string// 开始时间
    endTime?: string// 结束时间
    goods?: RoomOrderGoodsRequest[]// 商品列表
    packageId?: number// 套餐id，当为套餐时必传，非套餐时候不传
}

export interface RoomOrderGoodsRequest {
    goodsId: number// 商品id
    specId: number[]// 商品规格id
    num: number// 商品数量
}