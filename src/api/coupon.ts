import type { activityT, Coupon, CouponRequest, CouponResponse } from '@/api/types/coupon'
import { request } from '@/utils/request'
/** 添加优惠券 */
export function addCoupon(data: Coupon) {
    return request<string>('POST', '/app-api/tenant/coupon/add', data)
}
/** *优惠券列表 */
export function CouponList(data: CouponRequest) {
    return request<CouponResponse>('POST', '/app-api/tenant/coupon/list', data)
}
/** 添加活动 */
export function addEvent(data: activityT) {
    return request<string>('POST', '/app-api/tenant/coupon/addEvent', data)
}
/** 修改优惠券 */
export function CouponDetail(data: Coupon) {
    return request<string>('PUT', '/app-api/tenant/coupon/update', data)
}
/** 删除优惠券 */
export function Coupondelete(id: number) {
    return request('PUT', `/app-api/tenant/coupon/delete?id=${id}`)
}
/**
 * 活动列表
 */
export function getEventList() {
    return request('POST', '/app-api/tenant/coupon/eventList', {})
}
/** 赠送用户优惠券 */
export function couponListUser(data: { storeId: number, userId: number, bindId: number, type: number }) {
    return request('POST', '/app-api/tenant/coupon/sendToUser', data)
}
/** 修改活动 */
export function updateEvent(data: any) {
    return request('POST', '/app-api/tenant/coupon/updateEvent', data)
}
/**门店用户优惠券*/
export function getUserCouponList(userId:number) {
    return request('GET', '/app-api/app/manage/store/user/coupon', {userId:userId})
}