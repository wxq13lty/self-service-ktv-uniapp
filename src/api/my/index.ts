import { request } from '@/utils/request'
/**
 * 获取用户信息
 */
export function getUserInfo(storeId: number) {
    return request('GET', `/app-api/app/store/personal/info`, { storeId })
}
/**
 * 退出登录
 */
export function logout() {
    return request<boolean>('POST', '/admin-api/system/auth/logout')
}
/**
 * 获取会员等级
 */
export function getMemberLevel(data: any) {
    return request('GET', `/app-api/app/store/personal/member/rule`, data)
}