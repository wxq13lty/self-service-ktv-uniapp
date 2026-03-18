// 查询权限列表响应体
export interface AuthListResponse {

    createTime: string
    updateTime: string
    creator: string
    updater: string
    deleted: boolean
    authId: number
    authName: string
    authKey: string
    sortId: number
    parentId: number
    tenantId: number
    type: string
}
