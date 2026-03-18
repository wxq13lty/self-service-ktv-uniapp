import type { addCommodityT, Classification } from '@/api/types/commodity'
import { request } from '@/utils/request'
/**
 * 添加商品
 * /app-api/commodity/add
 */
export function addCommodity(data: addCommodityT) {
    return request<number>('POST', '/app-api/commodity/add', data)
}
/**
 * 修改商品
 */
export function updateCommodity(data: addCommodityT) {
    return request<string>('PUT', '/app-api/commodity/update', data)
}
/**
 * 删除商品
 */
export function deleteCommodity(id: number) {
    return request<string>('PUT', `/app-api/commodity/delete?id=${id}`)
}
/**
 * 商品详情
 */
export function getCommodityDetail(id: number) {
    return request<addCommodityT>('GET', `/app-api/commodity/view?id=${id}`)
}
/**
 * 根据规格获取商品列表
 */
export function getCommodityListBySpecification(bindId?: number | null, storeId?: number | null) {
    let params = ''
    if (bindId) {
        params = `bindId=${bindId}`
    }
    if (storeId) {
        params = `storeId=${storeId}`
    }
    if (bindId && storeId) {
        params = `bindId=${bindId}&storeId=${storeId}`
    }
    return request<addCommodityT[]>('GET', `/app-api/commodity/getList?${params}`)
}
/**
 * 添加商品分类
 */
export function addCommodityCategory(data: Classification) {
    return request<number>('POST', '/app-api/classification/add', data)
}
/**
 * 修改商品分类
 */
export function updateCommodityCategory(data: Classification) {
    return request<string>('PUT', '/app-api/classification/update', data)
}
/**
 * 门店分类信息列表
 */
export function getCommodityCategoryList(storeId: number) {
    return request<Classification[]>('GET', `/app-api/classification/list?storeId=${storeId}`)
}
/**
 * 删除商品分类
 */
export function deleteCommodityCategory(id: number, storeId: number) {
    return request<string>('DELETE', `/app-api/classification/delete?id=${id}&storeId=${storeId}`)
}