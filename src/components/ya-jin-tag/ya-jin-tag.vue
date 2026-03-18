<script setup lang="ts">
import MButton from '@/components/button/m-button.vue'
import { MColor } from '@/utils/MColor'
import {ImageInfo} from "@/utils/ImageInfo";
</script>

<template>
  <view class="ya-jin-tag">
    <m-button style="width: 110rpx;border-radius: 18rpx;"
              :background-color="MColor.Yellow"
              :src-left-spacing="6"
              :font-size="24"
              :src-left="ImageInfo.icon_money">
押金
    </m-button>
    <view style="display: flex;flex-direction: row;align-items: center;font-size: 24rpx;margin: 5rpx 15rpx">
      <slot />
      <text style="text-align: center;flex: 1;font-size: 24rpx">元</text>
    </view>
  </view>
</template>

<style scoped lang="scss">
.ya-jin-tag {
  height: 100%;
  border-radius: 16rpx;
  display: flex;
  flex-direction: row;
  box-sizing: border-box;
  padding: 2rpx;
  border: black solid 3rpx;
  align-items: center;
}
</style>