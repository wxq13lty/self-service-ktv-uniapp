<script setup lang="ts">
import BaseTopbar from '@/components/topbar/base-topbar.vue'
import {ImageInfo} from "@/utils/ImageInfo";

function goToSao() {
  uni.scanCode({
    scanType: ['qrCode'],
    success: (res) => {
      console.log(res)
    }
  })
}
</script>

<template>
  <base-topbar>
    <view style="position: relative">
      <image :src="ImageInfo.icon_sao" style="width: 224rpx;height: 73rpx" @tap.stop="goToSao" />
      <image :src="ImageInfo.icon_logo_ktv"
        style="width: 162rpx;height: 73rpx;position: absolute;left: 50%;transform: translate(-50%)" />
    </view>
  </base-topbar>
</template>

<style scoped lang="scss">
.m-topbar-home {
  width: 100vw;
  display: flex;
  position: fixed;
  z-index: 4;
  flex-direction: column;
}

.container1 {
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;
  padding-left: 12rpx;
  padding-right: 12rpx;
}
</style>