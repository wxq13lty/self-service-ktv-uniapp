<script setup lang="ts">
import { MColor } from '@/utils/MColor'

interface Props {
  checked: boolean
}

const props = defineProps<Props>()
const mStyle = {
  borderRadius: '50rpx',
  border: `${MColor.DarkGray} solid ${props.checked ? 0 : '2rpx'}`,
  background: props.checked ? MColor.Orange : MColor.Transparent
}
</script>

<template>
  <view class="m-checked-tag" :style="mStyle">
    <slot />
  </view>
</template>

<style scoped lang="scss">
.m-checked-tag {
  box-sizing: border-box;
  //border-radius: 50rpx;
  font-size: 16rpx;
  padding: 4rpx 23rpx;
}
</style>