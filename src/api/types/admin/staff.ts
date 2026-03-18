/**
 * 新增/编辑员工
 */
export interface SavaStaffParams {
    id?: number
    userId: number
    name: string
    roleId: number
    mobile: string
    storeId: number
}

/**
 * 员工列表响应数据接口
 */
export interface StaffListResponse {
    id: number
    avatar: string
    name: string
    roleName: string
    mobile: string
}