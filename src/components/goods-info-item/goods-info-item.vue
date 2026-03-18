<script setup lang="ts">
import TabSelectorBg from '@/components/tab-selector/tab-selector-bg.vue'
import { MColor } from '@/utils/MColor'
import { fileUrl } from '@/utils/request'
</script>

<template>
  <view class="goods-info-item">
    <image :src="`${fileUrl}normal_goods.png`" style="width: 80rpx;height: 80rpx;border-radius: 16rpx" />
    <view style="width: 16rpx" />
    <view class="goods-info-item-center">
      <view>商品名称</view>
      <tab-selector-bg :list="['规格一', '规格二']" :spacing="14" item-padding="4rpx 6rpx" :item-border-radius="16"
                       :is-wrap="true" :unchecked-font-size="16" :enabled="false" :unchecked-background="MColor.DarkGray"
                       :unchecked-font-color="MColor.White" />
      <view :style="`font-size: 20rpx;color: ${MColor.Red}`">¥90.20</view>
    </view>
    <view style="height: 80rpx;display: flex;flex-direction: column;justify-content: center">
      X2
    </view>
  </view>
</template>

<style scoped lang="scss">
.goods-info-item {
  box-sizing: border-box;
  padding: 20rpx 32rpx;
  background: white;
  display: flex;
  flex-direction: row;

  .goods-info-item-center {
    flex: 1;
    margin-left: 16rpx;
    height: 100%;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 4rpx;
  }
}
</style>