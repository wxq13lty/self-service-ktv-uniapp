<script setup lang="ts">
import { MColor } from '@/utils/MColor'
import {ImageInfo} from "@/utils/ImageInfo";

interface Props {
  now: number
  minNumber?: number
  maxNumber?: number
}

const props = withDefaults(defineProps<Props>(), {
  minNumber: 0,
  maxNumber: 999
})

const emit = defineEmits(['onChange'])

const mStyle = {
  background: MColor.Orange,
  borderRadius: '50rpx'
}

const nowRef = props.now
function clickAddSub(change: number) {
 let nowRef1 = nowRef + change
  if (nowRef1 < props.minNumber) {
    nowRef1 = props.minNumber
  }
  if (nowRef1 > props.maxNumber) {
    nowRef1 = props.maxNumber
  }
  emit('onChange', nowRef1)
}
</script>

<template>
  <view class="m-add-sub">
    <image class="add-sub" :src="ImageInfo.icon_sub" :style="mStyle" @tap="clickAddSub(-1)" />
    <view style="width: 10rpx" />
    <text style="font-size: 24rpx">{{ nowRef }}</text>
    <view style="width: 10rpx" />
    <image class="add-sub" :src="ImageInfo.icon_add" :style="mStyle" @tap="clickAddSub(1)" />
  </view>
</template>

<style scoped lang="scss">
.m-add-sub {
  display: flex;
  flex-direction: row;
  align-items: center;
}

.add-sub {
  width: 26rpx;
  height: 26rpx;
  text-align: center;
  font-size: 13rpx;
  font-weight: bold;
  padding: 4rpx;

  image {
    width: 18rpx;
    height: 18rpx;
  }
}
</style>