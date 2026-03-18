<script setup lang="ts">
import type { StoreDetailResponse } from '@/api/store'
import type { RoomClassificationItem, StoreRoomItem } from '@/api/types/store'
import type OrderModel from '@/model/OrderModel'
import type { OrderRequest } from '@/model/OrderModel'
import type { ShouFeiModel } from '@/pages/home/store/ShouFeiModel'
import { onShow } from '@dcloudio/uni-app'
import { ref } from 'vue'
import { getOrderList } from '@/api/home/order'
import { getRoomClassificationList, getStoreInfo, getStoreRoomList } from '@/api/store'
import MBanner from '@/components/banner/m-banner.vue'
import MButton from '@/components/button/m-button.vue'
import HomeButton from '@/components/homeButton/homeButton.vue'
import MSwich from '@/components/swich/m-swich.vue'
import BottomLogoItem from '@/components/tabbar/bottom-logo-item.vue'
import Tabbar from '@/components/tabbar/tabbar.vue'
import TaoCan from '@/components/taocan/tao-can.vue'
import TimeProgress from '@/components/time-progress/time-progress.vue'
import MTopbarHome from '@/components/topbar/m-topbar-home.vue'
import YuDingPop from '@/components/yu-ding-pop/yu-ding-pop.vue'
import ShouFeiPop from '@/pages/home/store/ShouFeiPop.vue'
import { useAppStore } from '@/stores/app'
import { ImageInfo } from '@/utils/ImageInfo'
import { MColor } from '@/utils/MColor'

const storeItemList = [
  {
    src: ImageInfo.icon_location,
    name: '地图导航'
  },
  {
    src: ImageInfo.icon_phone,
    name: '门店客服'
  },
  {
    src: ImageInfo.icon_dao_dian_zhi_yin,
    name: '到店指引'
  },
  {
    src: ImageInfo.icon_wifi,
    name: 'WIFI联网'
  }
]

const categoryIndex = ref(0)
function clickCategory(index: number) {
  categoryIndex.value = index
}

function onBack() {
  uni.navigateBack()
}

const isOnlyLookUse = ref(false)
function clickOnlyLookUse() {
  isOnlyLookUse.value = !isOnlyLookUse.value
}

const appStore = useAppStore()

const storeInfo = ref<StoreDetailResponse>()
async function requestStoreInfo() {
  const res = await getStoreInfo(appStore.storeId!)
  storeInfo.value = res.data
}

const categoryList = ref<Partial<RoomClassificationItem>[]>([])
// 获取分类列表
async function fetchRoomClassificationList() {
  const res = await getRoomClassificationList(appStore.storeId!)
  categoryList.value = [{ id: 0, name: '全部' }, ...(res.data || [])]
}

const venueList = ref<StoreRoomItem[]>([])

// 获取场地列表
async function fetchStoreRoomList() {
  const res = await getStoreRoomList(appStore.storeId!)
  venueList.value = res.data || []
}

const firstOrder = ref<OrderModel>()

async function requestOrderList() {
  const request: OrderRequest = {
    storeId: appStore.storeId ?? 0,
    page: 1,
    size: 1
  }
  const res = await getOrderList(request)
  firstOrder.value = res.data?.records?.filter((item) => {
    return item.orderStatus === 2 || item.orderStatus === 3
  })?.[0]
}
function firstOrderStatusName() {
  switch (firstOrder.value?.orderStatus) {
    case 2:
      return '已预订'
    case 3:
      return '消费中'
    default:
      return ''
  }
}

onShow(() => {
  requestStoreInfo()
  fetchRoomClassificationList()
  fetchStoreRoomList()
  requestOrderList()
})

function storeRoomList() {
  return venueList.value.filter((value) => {
    const categoryId = categoryList.value[categoryIndex.value].id
    return (categoryId === 0 || categoryId === value.classification) && (!isOnlyLookUse.value || value.state === 1)
  })
}

const zhanKai = ref(-1)
function clickZhanKai(index: number) {
  if (zhanKai.value === index) {
    zhanKai.value = -1
  } else {
    zhanKai.value = index
  }
}

const yuDingIndex = ref(-1)
function clickYuDing(index: number) {
  console.log('点击了显示更多预定')
  yuDingIndex.value = index
}
function dismissYuDing() {
  yuDingIndex.value = -1
}

const shouFeiList: ShouFeiModel[] = [
  {
    time: '09:00-12:00',
    yaJin: 60,
    vipPriceList: [{
      type: 1,
      name: '白银',
      price: 23.88
    }, {
      type: 2,
      name: '黄金',
      price: 22.22
    }, {
      type: 3,
      name: '钻石',
      price: 20.99
    }, {
      type: 4,
      name: '黑金',
      price: 19.9
    }]
  },
  {
    time: '14:00-18:00',
    vipPriceList: [{
      type: 1,
      name: '白银',
      price: 19.99
    }, {
      type: 2,
      name: '黄金',
      price: 18.66
    }, {
      type: 3,
      name: '钻石',
      price: 17.47
    }, {
      type: 4,
      name: '黑金',
      price: 15.99
    }]
  }
]

const shouFeiIndex = ref(-1)
function clickShouFei(index: number) {
  shouFeiIndex.value = index
}

function goToStore(id: number, taoCanId?: number) {
  uni.navigateTo({
    url: `/pages/home/store/index?id=${id}${taoCanId ? `&taoCanId=${taoCanId}` : ''}`
  })
}
function goToStoreRoom() {
  uni.navigateTo({
    url: '/pages/home/store/room/PageStoreRoom'
  })
}
</script>

<template>
  <yu-ding-pop v-if="yuDingIndex !== -1" @on-dismiss="dismissYuDing()" />
  <view class="content" :style="`background:${MColor.Background}`">
    <m-topbar-home />
    <scroll-view scroll-y style="flex: 1;height: 1rpx">
      <m-banner :banner-list="storeInfo?.bannerAdvUri ?? []" />
      <view
        :style="`box-sizing: border-box;display: flex;flex-direction: column;padding: 12rpx;background:${MColor.Yellow}`">
        <view class="store">
          <view class="store-top">
            <view>
              <view class="store-top-item">
                <view style="font-weight: bold;font-size: 28rpx;flex: 1;">{{ storeInfo?.name }}</view>
                <view class="store-top-item">
                  <image :src="ImageInfo.icon_distance" />
                  <view style="font-size: 20rpx;">距您2km</view>
                </view>
              </view>
              <view class="store-top-item" style="margin-top: 6rpx;">
                <image :src="ImageInfo.icon_location_gray" />
                <view style="font-size: 20rpx;margin-left: 8rpx;">{{ storeInfo?.address }}</view>
              </view>
            </view>
            <m-button :width="182" :height="67" :border-radius-circle="true" class="store-top-button"
              :background-color="MColor.Yellow" :font-size="24" @tap.stop="onBack()">
              切换门店
            </m-button>
          </view>
          <view style="height: 33rpx;" />
          <view class="store-bottom">
            <view v-for="(item, index) in storeItemList" :key="index" class="store-bottom-item">
              <image :src="item.src" />
              <view style="margin-left: 8rpx;">{{ item.name }}</view>
            </view>
          </view>
        </view>
      </view>
      <view v-if="firstOrder != null" class="venue" @tap.stop="goToStoreRoom">
        <view class="venue-content">
          <image :src="ImageInfo.NormalPicture" style="width: 160rpx;height: 160rpx;" />
          <view
            style="flex: 1;margin-left: 12rpx;margin-right: 12rpx;display: flex;flex-direction: column;justify-content: space-between;">
            <view style="display: flex;flex-direction: row;align-items: center;">
              <text>场地号</text>
              <text style="font-weight: bold;font-size: 48rpx;margin-left: 12rpx;">{{ firstOrder?.storeName }}</text>
            </view>
            <text>{{ firstOrder?.startTime }} {{ firstOrder?.endTime }}</text>
            <home-button :icon="ImageInfo.icon_distance" :left-content="`门禁密码：${firstOrder?.storeName}`" right-content="开门"
              :left-color="MColor.Yellow" :right-color="MColor.Green" />
          </view>
        </view>
        <text class="venue-yuding" :style="`background:${MColor.Yellow}`">{{ firstOrderStatusName() }}</text>
      </view>
      <view style="display: flex;flex-direction: row;align-items: center;width: 100%;margin-top: 12rpx;">
        <image :src="ImageInfo.icon_tab_ktv" style="flex: 1;height: 106rpx;" />
        <image :src="ImageInfo.icon_tab_qipai" style="flex: 1;height: 106rpx;" />
        <image :src="ImageInfo.icon_tab_taiqiu" style="flex: 1;height: 106rpx;" />
        <image :src="ImageInfo.icon_tab_wangba" style="flex: 1;height: 106rpx;" />
      </view>

      <view :style="`background:${MColor.Divider};width:100%;height:2rpx`" />

      <view style="display: flex;flex-direction: row;margin-top: 12rpx;padding: 0 12rpx">
        <scroll-view scroll-x style="flex: 1;width: 1rpx" :show-scrollbar="false">
          <view style="display: flex;flex-direction: row;gap: 0 39rpx;flex: 1;align-items: center;">
            <view v-for="(item, index) in categoryList" :key="index"
              style="display: flex;flex-direction: column;align-items: center;" @tap.stop="clickCategory(index)">
              <view style="white-space: nowrap">{{ item.name }}</view>
              <view v-if="index === categoryIndex"
                style="width: 80%;height: 5rpx;background-color: black;margin-top: 5rpx;" />
            </view>
          </view>
        </scroll-view>
        <view style="margin-left: 50rpx;display: flex;flex-direction: row;align-items: center"
          @tap.stop="clickOnlyLookUse()">
          <m-swich :checked="isOnlyLookUse" />
          <text style="font-size: 22rpx;margin-left: 10rpx">只看可用</text>
        </view>
      </view>
      <view class="store-list">
        <view v-for="(item, index) in storeRoomList()" :key="index" class="store-list-item" @tap="goToStore(item.id)">
          <view style="display: flex;flex-direction: row">
            <image :src="ImageInfo.NormalPicture" style="width: 234rpx;height: 215rpx;" />
            <view class="store-list-item-right">
              <text style="font-size: 32rpx;">{{ item.name }}</text>
              <view style="display: flex;flex-wrap: wrap;gap: 0 12rpx;">
                <view v-for="item1, m in item.tag" :key="m">
                  <m-button :font-size="18" :padding-left="20" :padding-right="20" :padding-top="5" :padding-bottom="5"
                    :background-color="MColor.Yellow">
                    {{ item1 }}
                  </m-button>
                </view>
              </view>
              <m-button v-for="(item1) in item.price" :font-size="18" :border-width="2" :border-color="MColor.BlackGray"
                :padding-horizontal="20" :padding-vertical="5">
                {{ item1.hourStart.toString().padStart(2, "0") }} ~
                {{ item1.hourStop.toString().padStart(2, "0") }}时，{{ item1.price }}元/小时
              </m-button>
            </view>
          </view>
          <view style="display: flex;flex-direction: row;margin-top: 10rpx;">
            <m-button :background-color="MColor.BlackGray" :text-color="MColor.White" :font-size="24" :width="234"
              :height="51">
              {{ item.classificationName }}
            </m-button>
            <home-button left-content="空闲中" right-content="预定" style="flex: 1;margin-left: 12rpx"
              :left-color="MColor.LightGreen" :right-color="MColor.Green" />
          </view>
          <view style="height: 12rpx" />
          <time-progress :list="[]" style="width: 100%" @click-more="clickYuDing(index)" />
          <view style="height: 12rpx" />
          <view :style="`height: 2rpx;width: 100%;background: ${MColor.Divider}`" />
          <view style="height: 12rpx" />
          <view style="display: flex;flex-direction: row;font-size: 28rpx;align-items: center;">
            <view v-for="() in item.defaultCommodityId"
              style="box-sizing: border-box;display: flex;flex-direction: row;flex: 1">
              <text>{{ item.description }}</text>
              <text :style="`marginLeft:6rpx;fontWeight:bold;color: ${MColor.Red}`">¥20.9</text>
            </view>
            <m-button style="width: 112rpx;height: 53rpx;margin-left: auto" :src-right="ImageInfo.icon_arrow_down_yellow"
              :src-right-spacing="4" @tap.stop="clickZhanKai(index)">
              {{ zhanKai === index ? '收起' : '展开' }}
            </m-button>
          </view>
          <view style="height: 12rpx" />
          <view v-if="zhanKai === index" style="display: flex;flex-direction: column;font-size: 24rpx;gap: 20rpx">
            <view v-for="item1, m in item.packageList" :key="m">
              <tao-can :data="item1" @on-click-buy="goToStore(item.id, item1.id)" />
            </view>
          </view>
        </view>
      </view>
      <shou-fei-pop v-if="shouFeiIndex !== -1" :data-list="shouFeiList" @on-dismiss="clickShouFei(-1)" />
      <bottom-logo-item />
      <tabbar :checked-index="0" />
    </scroll-view>
  </view>
</template>

<style lang="scss" scoped>
.content {
  display: flex;
  flex-direction: column;
  width: 100vm;
  height: 100vh;
}

.store {
  box-sizing: border-box;
  border-radius: 8rpx;
  background-color: white;
  //margin-left: 12rpx;
  //margin-right: 12rpx;
  //margin-top: 12rpx;
  padding: 12rpx;

  .store-top {
    box-sizing: border-box;
    padding: 12rpx;
    background: white;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;

    .store-top-item {
      display: flex;
      flex-direction: row;
      // justify-content: center;
      align-items: center;

      image {
        width: 30rpx;
        height: 30rpx;
      }
    }

    .store-top-button {
      margin-left: 26rpx;
    }
  }

  .store-bottom {
    display: flex;
    flex-direction: row;
    justify-content: space-between;

    .store-bottom-item {
      display: flex;
      flex-direction: row;
      align-items: center;
      font-size: 25rpx;

      image {
        width: 36rpx;
        height: 36rpx;
      }
    }
  }
}

.venue {
  box-sizing: border-box;
  width: 100%;
  height: 184rpx;
  font-size: 28rpx;
  position: relative;
  overflow: clip;

  .venue-content {
    box-sizing: border-box;
    width: 100%;
    display: flex;
    flex-direction: row;
    padding: 12rpx;
    background-color: white;
    border-radius: 15rpx;
  }

  .venue-yuding {
    box-sizing: border-box;
    font-size: 28rpx;
    padding: 4rpx 28rpx;
    border-radius: 0 0 0 16rpx;
    top: 0;
    right: 0;
    position: absolute;
  }
}

.tab {
  .tab-normal {
    font-size: 28rpx;
  }

  .tab-selector {
    font-size: 32rpx;
    font-weight: bold;
  }
}

.store-list {
  box-sizing: border-box;
  width: 100%;
  margin-top: 12rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;

  .store-list-item {
    box-sizing: border-box;
    padding: 12rpx;
    border-radius: 15rpx;
    background-color: white;
    display: flex;
    flex-direction: column;

    .store-list-item-right {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      gap: 12rpx 0;
      margin-left: 12rpx;
      font-size: 18rpx
    }
  }
}
</style>