import type { addCommodityT } from '@/api/types/commodity'
import type { StoreDetailResponse, StoreRoomItem } from '@/api/types/store'
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
    // 当前所选门店 - 用户端
    const storeId = ref<number | null>(1)
    const factory = ref<'YC' | 'JH'>('JH')

    function setStoreId(data: typeof storeId.value) {
        storeId.value = data
    }

    // 当前所选门店 - 商户端
    const merchantStoreId = ref<number | null>(1)

    function setMerchantStoreId(data: typeof merchantStoreId.value) {
        merchantStoreId.value = data
    }

    // 当前所选门店 - 管理端
    const adminStore = ref<StoreDetailResponse | null>(null)

    function setAdminStore(data: StoreDetailResponse | null) {
        adminStore.value = data;
    }

    // 当前编辑的场地项
    const currentStoreRoom = ref<StoreRoomItem | null>(null)

    function setCurrentStoreRoom(data: typeof currentStoreRoom.value) {
        currentStoreRoom.value = data
    }

    const promotionSelectorStore = ref<StoreDetailResponse>()

    function setPromotionSelectorStore(data: StoreDetailResponse) {
        promotionSelectorStore.value = data
    }

    // 当前选择的商品数据
    const selectedGoods = ref<addCommodityT | null>(null)

    function setSelectedGoods(data: typeof selectedGoods.value) {
        selectedGoods.value = data
    }

    // 点歌台绑定的房间信息
    const requestSongRoom = ref<StoreRoomItem>()

    function setRequestSongRoom(data: StoreRoomItem) {
        requestSongRoom.value = data
    }

    return {
        storeId,
        setStoreId,
        
        factory,

        merchantStoreId,
        setMerchantStoreId,

        adminStore,
        setAdminStore,

        currentStoreRoom,
        setCurrentStoreRoom,

        promotionSelectorStore,
        setPromotionSelectorStore,

        selectedGoods,
        setSelectedGoods,

        requestSongRoom,
        setRequestSongRoom
    }
})
export const userRommId = defineStore('userRoomId', () => { 
    const roomId = ref<any>('43')
    function setRoomId(data: typeof roomId.value) {
        roomId.value = data
    }
    return {
        roomId,
        setRoomId
    }
}
)
export const userSocket = defineStore('userSocket', () => { 
    const socket = ref<any>(null)
    const latestMessage = ref<any>(null)
    const messageList = ref<any[]>([])

    function setSocket(data: typeof socket.value) {
        socket.value = data
    }

    function setLatestMessage(data: any) {
        latestMessage.value = data
        messageList.value.push(data)
        // // 限制列表长度，防止内存过大
        // if (messageList.value.length > 50) {
        //     messageList.value.shift()
        // }
    }

    function clearMessages() {
        latestMessage.value = null
        messageList.value = []
    }

    return {
        socket,
        latestMessage,
        messageList,
        setSocket,
        setLatestMessage,
        clearMessages
    }
}
)
