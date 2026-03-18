<script setup lang="ts">
import { MColor } from '@/utils/MColor'

interface Props {
  visibleTitle?: boolean
  visibleNeedPay?: boolean
}

withDefaults(defineProps<Props>(), {
  visibleTitle: true,
  visibleNeedPay: true
})
</script>

<template>
  <view class="zhi-fu-info">
    <view class="row-center" style="font-size: 34rpx;font-weight: bold">
      <text>支付详情</text>
      <view class="row">
        <text>总计</text>
        <view style="width: 16rpx" />
        <text :style="`color:${MColor.Red}`">¥</text>
        <text :style="`color:${MColor.Red}`">17398</text>
      </view>
    </view>
    <view class="row-center">
      <text>场地费</text>
      <text>¥17398</text>
    </view>
    <view class="row-center">
      <text>押金</text>
      <view class="row">
        <text :style="`font-size: 20rpx;color:${MColor.DarkGray}`">（剩余押金可退）</text>
        <text>¥17398</text>
      </view>
    </view>
    <view class="row-center">
      <text>优惠券</text>
      <text :style="`color:${MColor.Red}`">-¥11.00</text>
    </view>
    <view class="row-center">
      <text>会员折扣</text>
      <text>-￥0.00</text>
    </view>
    <view v-if="visibleNeedPay"
      :style="`height: 2rpx;margin-top: 4rpx;margin-bottom: 16rpx;background: ${MColor.Divider}`" />
    <view v-if="visibleNeedPay" class="row-center" :style="`font-size: 28rpx;color: ${MColor.Red}`">
      <text>需支付：</text>
      <text>-￥0.00</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.zhi-fu-info {
  box-sizing: border-box;
  display: flex;
  padding: 20rpx;
  background: white;
  flex-direction: column;
  font-size: 28rpx;
  gap: 15rpx;

}

.row-center {
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.row {
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  align-items: center;
}
</style>