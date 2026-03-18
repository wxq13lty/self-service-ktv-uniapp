import type { StoreRoomItem } from '@/api/types/store'
import { request } from '@/utils/request'

export function getRoom(roomId: number) {
    return request<StoreRoomItem>('GET', `/app-api/app/manage/store/room/view?roomId=${roomId}`)
}
// 门店开门
export function openStore(storeId: number) {
    return request('GET', `/app-api/user/order/openStoreDoor?storeId=${storeId}`)
}