import type { GoodsClassModel } from '@/model/GoodsClassModel'
import { request } from '@/utils/request'

/**
 * 获取商品分类列表
 * @param storeId
 */
export function getGoodsClassList(storeId: number) {
    return request<GoodsClassModel[]>('GET', `/app-api/classification/list?storeId=${storeId}`)
}

/**
 * 获取商品列表
 * @param storeId
 * @param bindId
 */
export function getGoodsList(storeId: number, bindId?: number) {
    return request<GoodsClassModel[]>('GET', `/app-api/classification/list?storeId=${storeId}&bindId=${bindId}`)
}