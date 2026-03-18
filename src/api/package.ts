import type { ListInterface } from '@/api/types/common'
import type { StorePackageForm, StorePackageItem, StorePackageQuery } from '@/api/types/package'
import { request } from '@/utils/request'

/**
 * 套餐列表
 */
export function getStorePackageList(data: StorePackageQuery) {
    return request<ListInterface<StorePackageItem>>('POST', '/app-api/tenant/package/list', data)
}

/**
 * 添加套餐
 */
export function addStorePackage(data: StorePackageForm) {
    return request('POST', '/app-api/tenant/package/add', data)
}

/**
 * 修改套餐
 */
export function updateStorePackage(data: Partial<StorePackageForm>) {
    return request('PUT', '/app-api/tenant/package/update', data)
}

/**
 * 删除套餐
 */
export function deleteStorePackageById(id: number) {
    return request('PUT', `/app-api/tenant/package/delete?id=${id}`)
}

/**
 * 套餐详情
 */
export function getStorePackageDetails(id: string) {
    return request<StorePackageItem>('GET', `/app-api/tenant/package/view?id=${id}`)
}

/**
 * 删除套餐商品
 */
export function deleteStorePackageDetail(id: number) {
    return request('DELETE', `/app-api/tenant/package/deletePackageDetail?id=${id}`)
}

/**
 * 删除套餐商品详情
 */
export function deleteStorePackageGoodsDetail(id?: number) {
    return request('DELETE', `/app-api/tenant/package/deleteGoodsDetail?id=${id}`)
}
