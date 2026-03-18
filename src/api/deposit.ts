import type { ListInterface } from '@/api/types/common'
import type {DepositItem, DepositRecordItem, DepositRecordList} from '@/api/types/deposit'
import { request } from '@/utils/request'

/**
 * 寄存列表
 */
export function getDepositList(data: Partial<DepositItem>) {
    return request<ListInterface<DepositRecordList>>('POST', '/app-api/user/deposit/list', data)
}

/**
 * 寄存商品
 */
export function addDeposit(data: Partial<DepositItem>) {
    return request('POST', '/app-api/user/deposit/add', data)
}

/**
 * 寄存详情
 */
export function getDepositDetails(id: number) {
    return request<DepositRecordList>('GET', `/app-api/user/deposit/view?id=${id}`)
}

/**
 * 添加取出记录
 */
export function addDepositRecord(data: Partial<DepositRecordItem>) {
    return request('POST', '/app-api/user/deposit/record/add', data)
}
