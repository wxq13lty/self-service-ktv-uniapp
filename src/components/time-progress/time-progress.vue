<script setup lang="ts">
import type { StoreRoomOrderModel } from '@/api/types/store'
import { MColor } from '@/utils/MColor'
import {ImageInfo} from "@/utils/ImageInfo";

interface Props {
  list?: StoreRoomOrderModel[]
}

withDefaults(defineProps<Props>(), {
  list: () => []
})

const emits = defineEmits(['clickMore'])
const nowHour = new Date().getHours()
const initTimes: number[] = []
for (let i = 0; i < 24; i++) {
  let showHour = nowHour + i
  if (showHour >= 24) {
    showHour = showHour - 24
  }
  initTimes.push(showHour)
}

const notAvailableList: number[] = []
// for (let i = 0; i < props.list.length; i++) {
//   const item = props.list[i];
//   for (let j = 0; j < item.count; j++) {
//     notAvailableList.push(item.hour + j)
//   }
// }

// 是否可用
function isAvailable(hour: number) {
  return !notAvailableList.includes(hour)
}

function onClickMore() {
  // clickYuDingShow()
  emits('clickMore')
}

// const yuDingShow = ref(false)
// const clickYuDingShow = () => {
// 	yuDingShow.value = !yuDingShow.value
// }

function content() {

}
</script>

<template>
  <!--	<yu-ding-pop v-if="yuDingShow" @onDismiss="clickYuDingShow()"></yu-ding-pop> -->
  <view>
    <view class="time-progress-top" :style="`background: ${MColor.DarkGray}`">
      <view v-for="(item, index) in initTimes" :key="index" class="time-progress-top-item"
        :style="`background: ${isAvailable(item) ? MColor.LightGray : MColor.Orange}`" />
    </view>
    <view class="time-progress-bottom">
      <view v-for="(item, index) in initTimes" :key="index" class="time-progress-bottom-item">
        <text>{{ item }}</text>
      </view>
    </view>
    <view style="height: 12rpx" />
    <view style="display: flex;flex-direction: row;align-items: center;font-size: 24rpx">
      <view :style="`border-radius: 50rpx;width: 10rpx;height: 10rpx;background:${MColor.Orange}`" />
      <text style="margin-left: 6rpx">不可用</text>
      <view style="margin-left: 14rpx" />
      <view :style="`border-radius: 50rpx;width: 10rpx;height: 10rpx;background:${MColor.DarkGray}`" />
      <text style="margin-left: 6rpx">可预订</text>
      <swiper v-if="list.length > 0" :indicator-dots="true" :autoplay="true" :interval="2000" :duration="1000"
        :circular="true" style="margin-left: auto">
        <swiper-item v-for="(item, index) in list" :key="index">
          <view style="display: flex;flex-direction: row;align-items: center;">
            <image :src="ImageInfo.icon_business_hours" />
            <text :style="`margin-left: 6rpx;color: ${MColor.Orange}`">{{ content(item) }}</text>
          </view>
        </swiper-item>
      </swiper>
      <text style="margin-left: 14rpx" @tap.stop="onClickMore()">更多</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.time-progress-top {
  width: 100%;
  height: 10rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  overflow: hidden;
  gap: 2rpx;
  border-radius: 33rpx;

  .time-progress-top-item {
    flex: 1;
    height: 100%;
  }
}

.time-progress-bottom {
  width: 100%;
  height: 30rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  overflow: hidden;

  .time-progress-bottom-item {
    height: 100%;
    flex: 1;
    font-size: 16rpx;
    text-align: center;
  }
}
</style>