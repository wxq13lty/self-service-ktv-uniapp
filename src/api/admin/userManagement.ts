// 获取用户分页列表
import type { BalanceType, UserBalanceUpdateParams, UserListResponse, UserManParams } from '@/api/types/admin/userManagement'
import type { ListInterface } from '@/api/types/common'
import { request } from '@/utils/request'
/**
 * 导出用户管理
 */
export type {
    UserListResponse,
    UserManParams
}
export function getUserList(data: UserManParams) {
    return request<ListInterface<UserListResponse>>('POST', '/app-api/app/manage/store/user/list', data)
}
/**
 * 拉黑用户
 * @param data
 */
export function blackUser(data: number) {
    return request<boolean>('GET', `/app-api/app/manage/store/user/unlock?userId=${data}`)
}
/**
 * 取消拉黑用户
 * @param data
 */
export function unBlackUser(data: number) {
    return request<boolean>('GET', `/app-api/app/manage/store/user/lock?userId=${data}`)
}

/**
 * 调整用户余额
 * @param data
 */
export function updateUserBalance(data: UserBalanceUpdateParams) {
    const url = `/app-api/app/manage/store/user/balance/edit`
    return request<boolean>('POST', url, data)
}
export type {
    BalanceType,
    UserBalanceUpdateParams
}

/**
 * 查询用户所有门店余额
 */
export function getUserStoreBalance(data: number) {
    return request<any>('GET', `/app-api/app/manage/store/user/balance?userId=${data}`)
}
