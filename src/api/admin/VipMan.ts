import type { EditVipRuleParams, VipRuleListResponse } from '@/api/types/admin/VipMan'
import { request } from '@/utils/request'

/**
 * 获取会员等级规则列表
 * GET /app-api/app/manage/store/discount
 */
export function getVipInfoList(data: number) {
    return request<VipRuleListResponse[]>('GET', `/app-api/app/manage/store/discount?storeId=${data}`)
}

/**
 * 修改会员等级规则
 * POST /app-api/app/manage/store/discount
 */
export function editVipInfo(data: EditVipRuleParams) {
    return request<boolean>('POST', '/app-api/app/manage/store/discount', data)
}
export type { EditVipRuleParams, VipRuleListResponse }