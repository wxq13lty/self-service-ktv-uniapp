<script setup lang="ts">

import {ImageInfo} from "@/utils/ImageInfo";
</script>

<template>
  <view class="notice-pop" @touchmove.stop.prevent>
    <view class="notice-pop-content">
      <image style="width: 162rpx;height: 73rpx" :src="ImageInfo.icon_logo_ktv" />
      <image style="width: 287rpx;height: 130rpx;position: absolute;margin-right: 0"
             :src="ImageInfo.icon_notice_logo" />
    </view>
  </view>
</template>

<style scoped lang="scss">
.notice-pop {
  width: 100vw;
  height: 100vh;
  position: fixed;
  z-index: 999;
  display: flex;
  flex-direction: column;
  background: rgba(77, 77, 77, 0.52);

  .notice-pop-content {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    max-height: 75%;
    width: 100%;
    margin-left: 12rpx;
    margin-right: 12rpx;
    border-radius: 40rpx;
    background: linear-gradient(139.71deg, rgba(255, 237, 237, 1) 0%, rgba(239, 255, 204, 1) 52.22%, rgba(249, 255, 181, 1) 100%);
    box-shadow: 0 0 40.64rpx rgba(255, 255, 255, 0.27), inset 0 10.16rpx 10.16rpx rgba(255, 255, 255, 0.53);
  }
}
</style>