import type { ApiResponse, ListInterface } from '@/api/types/common'
import type {
    CityListParams,
    CityListResponse,
    MerchantStoreDetailResponse,
    NearbyStoreListParams,
    NearbyStoreListResponse,
    OrderStatisticsParams,
    OrderStatisticsVO,
    RoomClassificationForm,
    RoomClassificationItem,
    RoomClassificationQuery,
    RoomCopyParams,
    RoomStateForm,
    RoomType,
    SaveStoreBroadcastParams,
    StoreBroadcastListResponse,
    StoreDetailResponse,
    StoreEditParams,
    StoreMemberDiscountDTO,
    StoreRoomForm,
    StoreRoomItem,
    StoreRoomQuery,
    StoreUserModel,
    StoreUserRequest,
    UpdateNotifyParams,
    UpdateStoreLocationParams
} from '@/api/types/store'
import type { BannerModel } from '@/model/BannerModel'
import type { GoodsOrderModel, GoodsOrderRequest } from '@/model/GoodsOrderModel'
import type { PageModel } from '@/model/PageModel'
import type { PageModelRecords } from '@/model/PageModelRecords'
import type { RechargeRulesModel, RechargeRulesRequest } from '@/model/RechargeRulesModel'
import type { RechargeTaoCanModel, RechargeTaoCanRequest } from '@/model/RechargeTaoCanModel'
// 门店列表
import { request } from '@/utils/request'

/**
 * 城市列表
 * @param data
 */
export function getCityList(data: CityListParams) {
    return request<ApiResponse<CityListResponse>>('GET', '/app-api/app/store/city', data)
}

/**
 * 附近门店
 * @param data
 */
export function getNearbyStore(data: NearbyStoreListParams) {
    return request<PageModel<StoreDetailResponse>>('POST', '/app-api/app/store/nearby', data)
}

/**
 * 门店列表
 */
export function getStoreList() {
    return request<StoreDetailResponse[]>('GET', `/app-api/app/manage/store/info/list`)
}
export type { CityListParams, CityListResponse, NearbyStoreListParams, NearbyStoreListResponse, StoreDetailResponse }

/**
 * 门店信息修改
 */
export function updateStoreInfo(data: StoreEditParams) {
    return request<boolean>('POST', '/app-api/app/manage/store/info', data)
}

/**
 * 门店详情
 */
export function getStoreInfo(storeId: number) {
    return request<StoreDetailResponse>('GET', `/app-api/app/manage/store/info?storeId=${storeId}`)
}

/**
 * 公告设置
 */
export function updateStoreNotify(data: UpdateNotifyParams) {
    return request<boolean>('POST', '/app-api/app/manage/store/info/notify', data)
}

/**
 * 门店定位修改
 */
export function updateStoreLocation(data: UpdateStoreLocationParams) {
    return request<boolean>('POST', '/app-api/app/manage/store/info/edit/location', data)
}

/**
 * 获取门店播报列表
 */
export function getStoreBroadcastList(storeId: number) {
    return request<StoreBroadcastListResponse[]>('GET', `/app-api/app/manage/store/info/broadcast?storeId=${storeId}`)
}

/**
 * 设置门店播报列表
 */
export function setStoreBroadcastList(storeId: number, data: SaveStoreBroadcastParams) {
    return request<boolean>('POST', `/app-api/app/manage/store/info/broadcast`, data)
}
export type { StoreEditParams }

/**
 * 场地列表
 */
export function getStoreRoomList(storeId: number) {
    return request<StoreRoomItem[]>('GET', `/app-api/app/manage/store/room?storeId=${storeId}`)
}

/**
 * 保存场地
 */
export function saveStoreRoom(data: Partial<StoreRoomForm>) {
    return request('POST', '/app-api/app/manage/store/room', data)
}

/**
 * 拷贝场地
 */
export function copyStoreRoom(data: Partial<RoomCopyParams>) {
    return request('POST', '/app-api/app/manage/store/room/copy', data)
}

/**
 * 修改场地状态
 */
export function setStoreRoomState(params: RoomStateForm) {
    return request('GET', '/app-api/app/manage/store/room/state', params)
}

/**
 * 删除场地
 */
export function deleteStoreRoomById(roomId: number) {
    return request('GET', `/app-api/app/manage/store/room/delete?roomId=${roomId}`)
}

/**
 * 场地分类列表
 */
export function getRoomClassificationList(storeId: number) {
    return request<RoomClassificationItem[]>('GET', `/app-api/app/manage/store/room/classification?storeId=${storeId}`)
}

/**
 * 场地分类保存
 */
export function saveRoomClassification(data: RoomClassificationForm) {
    return request<boolean>('POST', '/app-api/app/manage/store/room/classification/save', data)
}

/**
 * 场地分类删除
 */
export function deleteRoomClassificationById(id: number) {
    return request('GET', `/app-api/app/manage/store/room/classification/delete?id=${id}`)
}

/**
 * 充值规则列表
 */
export function getRechargeRuleList(model: RechargeRulesRequest) {
    return request<PageModelRecords<RechargeRulesModel>>('POST', '/app-api/tenant/recharge/rule/list', model)
}
/**
 * 充值套餐列表
 */
export function getRechargeTaoCanList(request1: RechargeTaoCanRequest) {
    return request<PageModelRecords<RechargeTaoCanModel>>('POST', '/app-api/tenant/package/list', request1)
}

/**
 * 场地类型列表
 */
export function getRoomTypeList(storeId: number) {
    return request<RoomClassificationForm[]>('GET', `/app-api/app/manage/store/room/typeList?storeId=${storeId}`)
}

/**
 * 场地类型保存
 */
export function saveRoomType(data: RoomClassificationForm) {
    return request<boolean>('POST', '/app-api/app/manage/store/room/saveType', data)
}

/**
 * 场地类型删除
 */
export function deleteRoomTypeById(id: number) {
    return request('PUT', `/app-api/app/manage/store/room/deleteType?id=${id}`)
}

/**
 * 商户端首页场地列表查询
 */
export function queryStoreRoomList(data: StoreRoomQuery) {
    return request<ListInterface<RoomType>>('POST', `/app-api/app/store/room`, data)
}

/**
 * 商户端首页场地分类查询
 */
export function queryRoomClassificationList(params: RoomClassificationQuery) {
    return request<RoomClassificationForm[]>('GET', '/app-api/app/manage/store/room/classification', params)
}

/**
 * 商品订单列表
 */
export function getGoodsOrderList(request1: GoodsOrderRequest) {
    return request<PageModelRecords<GoodsOrderModel>>('POST', '/app-api/user/goodsOrder/list', request1)
}

/**
 * 会员规则列表
 * /app-api/app/manage/store/discount
 */
export function getMemberRuleList(storeId: number) {
    return request<StoreMemberDiscountDTO>('GET', `/app-api/app/manage/store/discount?storeId=${storeId}`)
}
/**
 * 会员规则保存
 * /app-api/app/manage/store/discount
 */
export function saveMemberRule(data: StoreMemberDiscountDTO) {
    return request<boolean>('POST', '/app-api/app/manage/store/discount', data)
}

/**
 * 首页轮播图列表
 */
export function getBannerList() {
    return request<BannerModel[]>('GET', '/app-api/tenant/banner/list')
}

/**
 * 门店用户列表
 */
export function getStoreUserList(request1: StoreUserRequest) {
    return request<StoreUserModel>('POST', '/app-api/app/manage/store/user/list', request1)
}

// 门店经营情况
export function getStoreBusinessSituation(data: { storeId: number, startTime?: string | number, endTime?: string | number }) {
    return request<MerchantStoreDetailResponse>('POST', `/app-api/app/store/businessOverview`, data)
}

/**
 * 订单统计（场地统计）
 * @param data 请求参数
 */
export function getOrderStatistics(data: OrderStatisticsParams) {
    return request<OrderStatisticsVO[]>('POST', '/app-api/app/store/orderStatistics', data)
}
