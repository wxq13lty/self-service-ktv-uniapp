/**
 * 角色列表响应数据接口
 */
export interface RoleListResponse {
    createTime: string
    updateTime: string
    creator: string
    updater: string
    deleted: boolean
    id: number
    name: string
    sort: number
    storeId: number
    remark: string
    authList: number[]
    notifyAuthList: number[]
    tenantId: number
}

/**
 * 角色实体（用于新增/修改角色）
 */
export interface RoleAdd {
    /** 创建时间（可选） */
    createTime?: string // ISO 8601 格式，如 "2025-04-05T10:30:00Z"

    /** 更新时间（可选） */
    updateTime?: string

    /** 创建人（可选） */
    creator?: string

    /** 修改人（可选） */
    updater?: string

    /** 是否已删除 */
    deleted?: boolean

    /** 主键ID（新增时不传，更新时传） */
    id?: number // integer(int64)

    /** 角色名称（必填） */
    name: string

    /** 显示顺序（整数，越小越靠前） */
    sort: number // integer(int32)

    /** 门店ID（必填） */
    storeId: number // integer(int64)

    /** 备注 */
    remark?: string

    /** 权限列表（权限ID数组） */
    authList?: number[] // array of integer(int64)

    /** 通知权限列表（通知权限ID数组） */
    notifyAuthList?: number[] // array of integer(int64)

    /** 租户编号 */
    tenantId?: number // integer(int64)
}