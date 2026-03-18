<script setup lang="ts">
import { MColor } from '@/utils/MColor'
</script>

<template>
  <view class="money-all-discount">
    <view class="money-all-discount-row">
      <text style="font-size: 26rpx">总计：</text>
      <text :style="`color:${MColor.Red}`">¥</text>
      <text :style="`color:${MColor.Red}`">99.9</text>
    </view>
    <view class="money-all-discount-row" :style="`color:${MColor.DarkGray}`">
      <text>已优惠：</text>
      <text>¥</text>
      <text>10.0</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.money-all-discount {
  display: inline-flex;
  flex-direction: column;
  gap: 6rpx;
  font-size: 24rpx;

  .money-all-discount-row {
    display: inline-flex;
    flex-direction: row;
    align-items: center;
  }
}
</style>