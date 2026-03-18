// 编辑角色接口
export interface EditRoleParams {
    createTime?: string
    updateTime?: string
    creator?: string
    updater?: string
    deleted?: boolean
    id: number
    name?: string
    sort?: number
    storeId?: number
    remark?: string
    authList?: number []
    notifyAuthList?: number[]
    tenantId?: number
}

// 编辑员工接口
export interface editStaffParams {
    id: number
    roleId: number
    userId?: number
    name?: string
}
