import type { SavaStaffParams, StaffListResponse } from '@/api/types/admin/staff'
import { request } from '@/utils/request'

/**
 * 员工列表
 */
export function getStaffList(storeId: number) {
    return request<StaffListResponse[]>('GET', `/app-api/app/manage/store/role/staff?storeId=${storeId}`)
}

/**
 * 新增员工
 */
export function saveStaff(data: SavaStaffParams) {
    return request<boolean>('POST', '/app-api/app/manage/store/role/staff/save', data)
}

/**
 * 删除员工
 */
export function deleteStaff(staffId: number) {
    return request<boolean>('GET', `/app-api/app/manage/store/role/staff/delete?id=${staffId}`)
}