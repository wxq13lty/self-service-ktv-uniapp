<script setup lang="ts">
import type { NearbyStoreListParams, StoreDetailResponse } from '@/api/store'
import type { StoreModel } from '@/model/StoreModel'
import { onMounted, reactive, ref } from 'vue'
import { getNearbyStore } from '@/api/store'
import MButton from '@/components/button/m-button.vue'
import LookPop from '@/components/look-pop/look-pop.vue'
import { MColor } from '@/utils/MColor'

interface Props {
  list?: StoreModel[]
}

defineProps<Props>()

const emit = defineEmits(['onDismiss', 'onSelector'])
function onDismiss() {
  emit('onDismiss')
}

const dataList = ref<StoreDetailResponse[]>()

const queryParams = reactive<NearbyStoreListParams>({
  longitude: 104.06,
  latitude: 30.67,
  search: '',
  city: '成都市',
  page: 1,
  pageSize: 10,
  offset: 0
})

onMounted(async () => {
  const res = await getNearbyStore(queryParams)
  dataList.value = res.data?.list ?? []
})

function onSelector(index: number) {
  emit('onSelector', dataList.value![index])
}
</script>

<template>
  <look-pop title="门店选择" :is-scrollable="false" @on-dismiss="onDismiss">
    <view class="selector-store-pop">
      <view style="height: 32rpx" />
      <view class="selector-store-pop-search">
        <image src="@/static/image/promotion/icon_search.png" />
        <input class="selector-store-pop-search-input" placeholder="搜索" :placeholderStyle="`color:${MColor.DarkGray}`">
        <m-button :padding-horizontal="26" :padding-vertical="11" :border-radius-circle="true"
          :background-color="MColor.Yellow" :font-size="32">
          搜索
        </m-button>
      </view>
      <view style="height: 32rpx" />
      <scroll-view scroll-y style="flex: 1;height: 75%">
        <view class="selector-store-pop-content">
          <view v-for="(item, index) in dataList" :key="index" class="selector-store-pop-store"
            @tap.stop="onSelector(index)">
            <image :src="item.bannerUri" />
            <view class="selector-store-pop-store-center">
              <view style="font-weight: bold;font-size: 28rpx">{{ item.name }}</view>
              <view style="font-size: 20rpx">{{ item.address }}</view>
            </view>
            <view :style="`width: 1rpx;height: 88rpx;margin: 0 50rpx;background:${MColor.Divider}`" />
            <view class="selector-store-pop-store-distance">
              <view style="font-size: 28rpx">500m</view>
              <view style="font-size: 24rpx">距离</view>
            </view>
          </view>
        </view>
        <view style="height: 100rpx" />
      </scroll-view>
    </view>
  </look-pop>
</template>

<style scoped lang="scss">
.selector-store-pop {
  flex: 1;
  height: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 0 12rpx;

  .selector-store-pop-search {
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    align-items: center;
    border-radius: 50rpx;
    padding: 10rpx 12rpx 10rpx 21rpx;
    box-shadow: 0 4rpx 8rpx rgba(0, 0, 0, 0.25);
    font-size: 32rpx;
    background: white;

    .selector-store-pop-search-input {
      flex: 1;
      margin: 0 19rpx;
    }

    image {
      width: 30rpx;
      height: 30rpx;
    }
  }

  .selector-store-pop-content {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
    overflow: scroll;
  }

  .selector-store-pop-store {
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    padding: 12rpx;
    border-radius: 16rpx;
    gap: 16rpx;
    background: white;
    align-items: center;

    image {
      width: 90rpx;
      height: 90rpx;
      border-radius: 16rpx;
    }

    .selector-store-pop-store-center {
      box-sizing: border-box;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .selector-store-pop-store-distance {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
  }
}
</style>