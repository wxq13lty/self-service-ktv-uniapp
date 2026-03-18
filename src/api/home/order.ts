import type { ListInterface } from '@/api/types/common'
import type { AppUserGoodsOrderDTO, ParamsGood } from '@/api/types/order'
import type { GoodsOrderModel } from '@/model/GoodsOrderModel'
import type { GoodsOrderRequest } from '@/model/GoodsOrderRequest'
import type OrderModel from '@/model/OrderModel'
import type { OrderRequest } from '@/model/OrderModel'
import type { PageModelRecords } from '@/model/PageModelRecords'
import type { RoomOrderRequest } from '@/model/RoomOrderRequest'
import { request } from '@/utils/request'

/**
 * 我的订单列表
 */
export function getOrderList(request1: ParamsGood) {
  return request<ListInterface<AppUserGoodsOrderDTO>>('POST', '/app-api/user/order/list', request1)
}

/**
 * 套餐/房间下单商户订单
 */
export function roomOrderAdd(info: any) {
  return request('POST', '/app-api/user/order/add', info)
}

/**
 * 套餐/房间订单详情
 */
export function getRoomOrderDetails(id: number) {
  return request('GET', `/app-api/user/order/view?id=${id}`)
}

/**
 * 商品订单添加
 */
export function goodsOrderAdd(request1: any) {
  return request('POST', '/app-api/user/goodsOrder/add', request1)
}

/**
 * 商品订单详情
 */
export function getGoodsOrderDetails(orderId: number) {
    return request<OrderModel>('GET', `/app-api/user/goodsOrder/view?id=${orderId}`)
}
// 预定订单列表（店铺订单）
export function getReservedOrder(request1: OrderRequest) {
    return request<PageModelRecords<OrderModel>>('POST', '/app-api/user/order/storeList', request1)
}

/**
 * 修改下单人
 * @param id 订单ID
 * @param userId 新下单人用户ID
 */
export function updateOrderUser(id: number, userId: number) {
    return request('PUT', `/app-api/user/order/updateUser?id=${id}&userId=${userId}`)
}