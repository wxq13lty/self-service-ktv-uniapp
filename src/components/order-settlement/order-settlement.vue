<script setup lang="ts">
import MButton from '@/components/button/m-button.vue'
import { MColor } from '@/utils/MColor'

const emit = defineEmits(['clickShoppingCart', 'clickCheckout'])
function clickShoppingCart() {
  console.log('clickShoppingCart')
  emit('clickShoppingCart')
}

function clickCheckout() {
  console.log('clickCheckout')
}
</script>

<template>
  <view class="order-settlement">
    <image src="@/static/image/order/icon_shopping_cart.png" style="width: 70rpx;height: 70rpx;"
      @tap="clickShoppingCart" />
    <view style="margin-left: 52rpx;font-size: 24rpx;flex: 1">
      <view style="display: inline-flex;flex-direction: row;align-items: center;justify-content: center;">
        <text style="font-size: 26rpx;margin-bottom: 8rpx">总计：</text>
        <text :style="`color: ${MColor.Red}`">¥99.9</text>
      </view>
      <view :style="`color:${MColor.DarkGray}`">商品数量：6</view>
    </view>
    <m-button :width="202" :height="78" :background-color="MColor.Yellow" @tap.stop="clickCheckout">去结算</m-button>
  </view>
</template>

<style scoped lang="scss">
.order-settlement {
  width: 100vw;
  height: 154rpx;
  background: white;
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  align-items: center;
}
</style>