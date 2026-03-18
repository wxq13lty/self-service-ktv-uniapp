<script setup lang="ts">
import {onMounted, reactive, ref} from 'vue'
import {useAppStore} from '@/stores/app'
import { isLoggedIn } from '@/utils'
import MButton from "@/components/button/m-button.vue";
import {MColor} from "@/utils/MColor";
import MBanner from "@/components/banner/m-banner.vue";
import MTopbarHome from "@/components/topbar/m-topbar-home.vue";
import HomeButton from "@/components/homeButton/homeButton.vue";
import Tabbar from "@/components/tabbar/tabbar.vue";
import {getBannerList, getCityList, getNearbyStore, type StoreDetailResponse} from "@/api/store";
import {getAuthList} from "@/api/auth";
import type {CityListParams, CityListResponse, NearbyStoreListParams} from "@/api/types/store";
import BottomLogoItem from "@/components/tabbar/bottom-logo-item.vue";
import type {BannerModel} from "@/model/BannerModel";
import {onShow} from "@dcloudio/uni-app";
import {ImageInfo} from "@/utils/ImageInfo";

const appStore = useAppStore()
const bannerList = ref<BannerModel[]>()
async function requestBannerList() {
  const res = await getBannerList()
  bannerList.value = res.data ?? []
}

const dataLists = ref<StoreDetailResponse[]>()
// 查询参数
const queryParams = reactive<NearbyStoreListParams>({
  longitude: 104.06,
  latitude: 30.67,
  search: '',
  city: '成都市',
  page: 1,
  pageSize: 10,
  offset: 0
})
// 获取附近门店列表逻辑
async function handleGetNearbyStore() {
  try {
    const res = await getNearbyStore(queryParams)
    if (res && res.code === 0) {
      const apiList = (res.data?.list) || []
      dataLists.value = [...apiList]
    } else {
      uni.showToast({
        icon: 'error',
        title: '门店列表获取失败'
      })
    }
  } catch (error) {
    console.error('获取门店列表失败', error)
  }
}
function goToStore(id: number) {
  appStore.setStoreId(id)
  uni.navigateTo({
    url: `/pages/home/store/list/index?id=${id}`
  })
}

function clickHomeBtn() {
  uni.showToast({ title: '点击了HomeButtom' })
}

// 请求城市列表
async function handleGetCityList() {
  console.log('获取城市列表')
  const featchData: CityListParams = {
    'tenant-id': 10001
  }
  const res = await getCityList(featchData)
  if (res && res.code === 0) {
    console.log('城市列表', res.data)
  }
}
onMounted(async () => {
  if (!isLoggedIn()) return

  try {
    const res = await getAuthList()
    if (res && res.code === 0) {
      // 处理后续权限逻辑
    } else {
      throw new Error(res?.msg || '权限获取失败')
    }
  } catch (err) {
    console.log(err)
    uni.showToast({
      icon: 'none',
      title: '权限获取失败'
    })
  }
})
onShow(() => {
  // 尝试隐藏原生TabBar（仅小程序有效，H5忽略）
  uni.hideTabBar({
    fail: () => {
      // H5环境会失败，忽略
    }
  })
	requestBannerList()
  uni.getLocation({
    success: (res) => {
      // 更新经纬度
      queryParams.longitude = res.longitude
      queryParams.latitude = res.latitude
      // 获取列表
      handleGetNearbyStore()
    },
    fail: (err) => {
      console.log('获取位置失败', err)
      // 即使定位失败，也可以用默认经纬度请求一次
      handleGetNearbyStore()
    }
  })
})
</script>

<template>
  <view class="container" :style="`background: ${MColor.BackgroundLinearGradient}`">
    <m-topbar-home />
    <scroll-view scroll-y style="width: 100%;flex: 1;height: 1px">
      <view class="content">
        <view class="top">
          <m-banner :banner-list="bannerList?.map(model => { return model.imgUri! }) ?? []" />
        </view>
        <view class="content-search">
          <view @click="handleGetCityList">
            <m-button :src-left-spacing="8" :src-left-size="46" :src-left="ImageInfo.icon_logo" :src-right-spacing="4"
              :src-right-size="20" :src-right="ImageInfo.icon_arrow_down" @m_click="handleGetCityList">
              成都市
            </m-button>
          </view>
          <view style="background-color: rgba(166, 166, 166, 1);width: 2rpx;height: 100%;margin-left: 16rpx;" />
          <image :src="ImageInfo.icon_search" style="width: 26rpx;height: 26rpx;margin-left: 16rpx;" />
          <input class="content-search-search" placeholder="搜索门店" style="margin-left: 8rpx;">
          <m-button class="content-search-button" :font-size="24" :width="95" :height="52" :border-radius-circle="true"
            :background-color="MColor.Yellow">
            搜索
          </m-button>
        </view>

        <view v-for="(item, index) in dataLists" :key="index" class="content-list" style="margin-top: 14rpx;">
          <view class="content-list-item" @tap="goToStore(item.id)">
            <image :src="item.bannerUri" style="width: 244rpx;height: 244rpx;" />
            <view class="content-list-item-right">
              <view style="display: flex;flex-direction: row;align-items: center;font-weight: bold;">
                <view>{{ item.name }}</view>
                <image class="color-main"
                  style="width: 40rpx;height: 40rpx;padding: 5rpx;border-radius: 50rpx;margin-left: auto;"
                  :src="ImageInfo.icon_call_phone" />
              </view>
              <view style="display: flex;flex-direction: row;font-size: 20rpx;">
                <image :src="ImageInfo.icon_location"
                  style="width: 26rpx;height: 26rpx;margin-top: 5rpx;" />
                <view style="margin-left: 8rpx;flex: 1;padding-right: 50rpx;">{{ item.address }}</view>
              </view>
              <view style="display: flex;flex-wrap: wrap;gap: 6rpx 12rpx;">
                <view v-for="(itemtag, m) in item.tag" :key="m" class="content-list-item-right-tag">
                  {{ itemtag }}
                </view>
              </view>
              <view style="margin-top: 14rpx;display: flex;flex-direction: row;align-items: center;">
                <image :src="ImageInfo.icon_business_hours" style="width: 28rpx;height: 28rpx;" />
                <view style="font-size: 20rpx;display: flex;flex-direction: row;margin-left: 8rpx">
                  <view>营业时间</view>
                  <view style="font-weight: bold; ">
                    {{ item.businessHoursStart[0].toString().padStart(2, "0") }}
                    :
                    {{ item.businessHoursStart[1].toString().padStart(2, "0") }}
                    -
                    {{ item.businessHoursStop[0].toString().padStart(2, "0") }}
                    :
                    {{ item.businessHoursStop[1].toString().padStart(2, "0") }}
                  </view>
                </view>
                <image :src="ImageInfo.icon_distance"
                  style="width: 28rpx;height: 28rpx;margin-left: auto;" />
                <view style="font-size: 20rpx;display: flex;flex-direction: row;margin-left: auto ;">
                  <text>距您</text>
                  <text style="font-weight: bold;">{{ item.distance.toFixed(1) }}</text>
                  <text>Km</text>
                </view>
              </view>
              <home-button v-if="item.state === 0" style="margin-top: 18rpx" left-content="筹备中" right-content="筹备中"
                is-click @tap.stop />
              <home-button v-if="item.state === 1" style="margin-top: 18rpx"
                :left-content="`${(item.freeRoom ?? 0) >= (item.totalRoom ?? 0) ? '满房' : '空闲'}${item.freeRoom ?? 0}/${item.totalRoom ?? 0}`"
                right-content="预定" is-click
                :left-color="(item.freeRoom ?? 0) < (item.totalRoom ?? 0) ? MColor.Green : MColor.Red"
                :right-color="MColor.Yellow" @tap.stop="clickHomeBtn" />
            </view>
          </view>
        </view>
        <bottom-logo-item />
      </view>
    </scroll-view>
    <tabbar />
  </view>
</template>

<style lang="scss" scoped>
.container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.color-main {
  background-color: $uni-color-yellow;
}

.content {
  //flex: 1;
  width: 100%;
  height: 100%;
  background-color: #FFF5F5F5;
}

.top {
  //background: $uni-color-yellow;
  padding-bottom: 12rpx;
  position: relative;
}

.content-search {
  margin-top: 8rpx;
  // width: auto;
  height: 50rpx;
  border-radius: 15rpx;
  background-color: white;
  margin-left: 36rpx;
  margin-right: 36rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 9rpx 12rpx;
  font-size: 28rpx;

  .content-search-search {
    color: $uni-color-black;
  }

  .content-search-button {
    margin-left: auto;
  }
}

.content-list {
  margin-left: 12rpx;
  margin-right: 12rpx;

  .content-list-item {
    display: flex;
    flex-direction: row;
    //align-items: center;
    border-radius: 15rpx;
    background-color: white;
    padding: 12rpx;

    .content-list-item-right {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      margin-left: 14rpx;

      .content-list-item-right-tag {
        box-sizing: border-box;
        border-radius: 50rpx;
        background-color: $uni-color-yellow;
        margin-top: 12rpx;
        display: flex;
        flex-direction: row;
        justify-content: center;
        align-items: center;
        padding-left: 20rpx;
        padding-right: 20rpx;
        padding-top: 8rpx;
        padding-bottom: 8rpx;
        font-size: 18rpx;
      }
    }
  }
}
</style>