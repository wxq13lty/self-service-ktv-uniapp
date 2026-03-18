<script setup lang="ts">
defineProps<{ number: number }>()
const emit = defineEmits(['change'])
</script>

<template>
  <view class="number-wrapper">
    <view class="number-btn u-center" :class="{ active: number > 0 }" @click="number > 0 && emit('change', 'minus')">
      -
    </view>
    <view>{{ number }}</view>
    <view class="number-btn u-center" :class="{ active: number > 0 }" @click="emit('change', 'add')">+</view>
  </view>
</template>

<style scoped lang="scss">
.number-wrapper {
  display: flex;
  align-items: center;
  width: 90rpx;
  height: 26rpx;
  gap: 0 10rpx;
}

.number-btn {
  width: 26rpx;
  height: 26rpx;
  background-color: #EBEBEB;
  border-radius: 50%;

  &.active {
    background-color: #FFEC3B;
  }
}
</style>