<script setup lang="ts">
import { MColor } from '@/utils/MColor'
</script>

<template>
  <view class="page-background" :style="`background:${MColor.BackgroundLinearGradient}`">
<!--    <view class="page-background-bg1" :style="'background:'+MColor.Background"/> -->
    <view class="page-background-bg2" :style="`background:${MColor.Yellow}`" />
    <scroll-view scroll-y class="page-background-content">
      <slot />
    </scroll-view>
  </view>
</template>

<style scoped lang="scss">
.page-background {
  position: relative;
  width: 100vw;
  height: 100%;
  box-sizing: border-box;

  .page-background-bg1 {
    position: absolute;
    width: 100%;
    height: 100%;
    z-index: 1;
  }

  .page-background-bg2 {
    position: absolute;
    width: 100%;
    height: 30vh;
    z-index: 2;
  }

  .page-background-content {
    display: flex;
    flex-direction: column;
    position: absolute;
    width: 100%;
    height: 100%;
    z-index: 3;
    flex: 1;
  }
}
</style>