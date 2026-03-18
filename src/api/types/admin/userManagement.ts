/**
 * 用户管理接口参数
 */
export interface UserManParams {
    storeId: number
    phone?: string
    page: number
    pageSize: number
    offset?: number
}

/**
 * 用户列表接口返回数据
 */
export interface UserListResponse {
    id: number
    nickname: string
    avatar: string
    status: number
    mobile: string
    balance: number
    storeBalance: number
    coupon: number
    storeName?: string
    lastOrderTime?: string
    points?: number
    growth?: number
}

/**
 * 调整用户余额
 */
export type BalanceType = 'STORE' | 'GENERAL' | 'POINTS' | 'GROW_UP'

// 接口请求参数定义
export interface UserBalanceUpdateParams {
    /**
     * 门店标识 (int64)
     */
    storeId: number

    /**
     * 用户标识 (int64)
     */
    userId: number

    /**
     * 备注
     */
    remark: string

    /**
     * 目标金额
     */
    targetBalance: number

    /**
     * 余额类型
     * 可选值: STORE(门店余额), GENERAL(通用余额), POINTS(积分), GROW_UP(成长值)
     */
    balanceType: BalanceType
}