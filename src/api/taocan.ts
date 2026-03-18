import type { PageModelRecords } from '@/model/PageModelRecords'
import type { RechargeTaoCanRequest } from '@/model/RechargeTaoCanModel'
import type { TaoCanModel } from '@/model/TaoCanModel'
import { request } from '@/utils/request'

export function getTaoCanList(request1: RechargeTaoCanRequest) {
    return request<PageModelRecords<TaoCanModel>>('POST', '/app-api/tenant/package/list', request1)
}