<script setup lang="ts">
import MButton from '@/components/button/m-button.vue'
import { MColor } from '@/utils/MColor'
import {ImageInfo} from "@/utils/ImageInfo";

interface Props {
  icon?: string
  name: string
  selectorCount?: number
  visibleSelectorCount?: boolean
  allCount?: number
  content?: string
  visibleArrowRight?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  content: '无可用',
  visibleSelectorCount: true,
  visibleArrowRight: true
})

function showIndex() {
  if (props.allCount === null || props.allCount <= 0) {
    return 1// 无可用
  } else if (props.selectorCount === null || props.selectorCount <= 0) {
    return 2// 可用*张
  } else {
    return 3// 已选*张
  }
}
</script>

<template>
  <view class="coupon-item">
    <image v-if="icon != null" :src="icon" style="width: 30rpx;height: 30rpx;" />
    <text style="margin-left: 6rpx">{{ name }}</text>
    <m-button v-if="showIndex() === 3 && visibleSelectorCount" :font-size="16" :text-color="MColor.Red"
              :border-color="MColor.Red"
              :padding-horizontal="6" :padding-vertical="4" style="margin-left: 6rpx" :border-width="2">
      已选{{ props.selectorCount }}张
    </m-button>
    <view style="margin-left: auto" />
    <text v-if="showIndex() === 1" :style="`color: ${MColor.DarkGray}`">无可用</text>
    <text v-if="showIndex() === 2" :style="`color: ${MColor.DarkGray};fontWeight:bold`">{{ props.allCount }}</text>
    <text v-if="showIndex() === 2" :style="`color: ${MColor.DarkGray}`">张可用</text>
    <text v-if="showIndex() === 3" :style="`color: ${MColor.Red}`">{{ props.content }}</text>
    <image v-if="visibleArrowRight" :src="ImageInfo.icon_arrow_right" style="width: 20rpx;height: 20rpx;margin-left: 10rpx" />
  </view>
</template>

<style scoped lang="scss">
.coupon-item {
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;
  font-size: 24rpx;
  padding: 5rpx 0;
}
</style>