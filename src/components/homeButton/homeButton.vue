<script setup lang="ts">
import { MColor } from '@/utils/MColor'

interface Pros {
  isClick?: boolean
  icon?: string
  leftContent: string
  leftColor?: MColor
  rightContent: string
  rightColor?: MColor
}

const pros = withDefaults(defineProps<Pros>(), {
  isClick: true
})
const leftColor = pros.isClick ? pros.leftColor : MColor.LightGray
const leftStyle = {
  'background-color': leftColor
}
const rightColor = pros.isClick ? pros.rightColor : MColor.DarkGray
const rightStyle = {
  position: 'absolute',
  background: rightColor,
  width: '100%',
  height: '100%'
}

const showIcon = pros.icon !== undefined
</script>

<template>
  <view class="content-list-item-right-button" :style="leftStyle">
    <view class="content-list-item-right-button-left">
      <image v-if="showIcon" :src="pros.icon" style="width: 30rpx;height: 30rpx;margin-right: 12rpx" />
      {{ pros.leftContent }}
    </view>
    <view style="width: 190rpx;height: 100%;position: relative;">
      <view class="content-list-item-right-button-right" :style="rightStyle" />
      <text style="position: absolute;margin-left: 67rpx;text-align: center;top: 50%;transform: translate(0,-50%);">
        {{ pros.rightContent }}
      </text>
    </view>
  </view>
</template>

<style lang="scss">
.content-list-item-right-button {
  width: 100%;
  height: 47rpx;
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  border-radius: 15rpx;
  overflow: hidden;
  font-size: 24rpx;
}

.content-list-item-right-button-left {
  flex: 1;
  text-align: center;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center
}

.content-list-item-right-button-right {
  display: flex;
  flex-direction: column;
  transform: skew(-45deg);
  margin-left: 20rpx;
}
</style>