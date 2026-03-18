import type { TaoCanModel } from '@/model/TaoCanModel'
import { request } from '@/utils/request'

/**
 * 获取套餐详情
 */
export function getPackageDetails(packageId: number) {
    return request<TaoCanModel>('GET', `/app-api/tenant/package/view?id=${packageId}`)
}