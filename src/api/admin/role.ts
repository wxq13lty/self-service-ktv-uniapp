import type { RoleAdd, RoleListResponse } from '@/api/types/admin/role'
import { request } from '@/utils/request'

/**
 * 角色列表
 */
export function getRuleList(data: number) {
    return request<RoleListResponse[]>('GET', `/app-api/app/manage/store/role/list?storeId=${data}`)
}

/**
 * 新增角色
 */
export function addRole(data: RoleAdd) {
    return request<boolean>('POST', '/app-api/app/manage/store/role/save', data)
}

/**
 * 删除角色
 */
export function deleteRole(roleId: RoleAdd) {
    return request<boolean>('GET', `/app-api/app/manage/store/role/delete?id=${roleId.id}`)
}

/**
 * 编辑角色
 */
export function editRole(data: RoleAdd) {
    return request<boolean>('POST', '/app-api/app/manage/store/role/save', data)
}