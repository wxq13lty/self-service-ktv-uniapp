import type { RechargeAdd, RechargeResponse, RequestInterface } from '@/api/types/recharge'

import { request } from '@/utils/request'

export function add(data: RechargeAdd) {
    return request('POST', '/app-api/tenant/recharge/rule/add', data)
}
export function getList(data: RequestInterface) {
    return request<RechargeResponse>('POST', '/app-api/tenant/recharge/rule/list', data)
}
export function update(data: RechargeAdd) {
    return request('PUT', '/app-api/tenant/recharge/rule/update', data)
}
export function deleteData(data: { id: number }) {
    return request('PUT', `/app-api/tenant/recharge/rule/delete?id=${data.id}`)
}