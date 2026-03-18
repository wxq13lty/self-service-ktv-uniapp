import type {Pay, PayOrder} from '@/api/types/pay'
import { request } from '@/utils/request'

interface OrderAdd {
    userId?: string
    orderNo?: string
    ruleId?: number
    orderAmount?: number
}

// 创建订单
export function createOrder(params: Pay) {
    return request('POST', '/app-api/user/order/add', params)
}

// 支付
export function payWeixin(orderId: string) {
    return request('GET', `/app-api/app/manage/store/user/payOrder?orderNo=${orderId}`)
}
// 余额充值---创建订单
export function balanceOrderAdd(params: OrderAdd) {
    return request('POST', '/app-api/user/recharge/order/add', params)
}
// 取消订单
export function cancelOrder(orderId: number) {
    return request('PUT', '/app-api/user/order/cancel?id='+orderId)
}
// 开关房间门
export function openCloseDoor(storeId: number, roomId: number, open: boolean) {
    return request('GET', '/app-api/user/order/openRoomDoor', {
        open,
        storeId,
        roomId
    })
}
// 订单退款
export function refundOrder(data:{
    orderNo:string;
    refundReason:string;
    refundAmount:number;
    orderType:1|2;
    remark:string;
    imgUri:any[];
}) {
    return request('POST', '/app-api/user/order/refund',data)
}
// 开始订单
export function startOrder(orderId: number) {
    return request('PUT', '/app-api/user/order/startOrder?id='+orderId)
}
// 打开/关闭房间电源
export function openClosePower(storeId: number, roomId: number, open: boolean) {
    return request('GET', '/app-api/user/order/opPower', {
        open,
        storeId,
        roomId
    })
}
// 预定订单
export function bookOrder(params: Pay) {
    return request('POST', '/admin-api/admin/userOrder/reservationOrder', params)
}
//添加商品订单
export function addOrder(params: PayOrder) {
    return request('POST', '/app-api/user/goodsOrder/add', params)
}