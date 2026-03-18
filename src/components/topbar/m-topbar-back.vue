<script setup lang="ts">
import BaseTopbar from '@/components/topbar/base-topbar.vue'

interface Props {
  visibleBack?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  visibleBack: true
})

function onBack() {
  uni.navigateBack()
}
</script>

<template>
  <base-topbar>
    <view class="topbar-back">
      <view class="topbar-back-content">
        <image v-if="props.visibleBack" class="topbar-back-content-image" src="@/static/image/icon_back.png"
               @tap.stop="onBack" />
        <view class="topbar-back-content-title">
          <slot />
        </view>
      </view>
    </view>
  </base-topbar>
</template>

<style scoped lang="scss">
.topbar-back {
  width: 100%;

  .topbar-back-content {
    box-sizing: border-box;
    height: 89rpx;
    position: relative;

    .topbar-back-content-image {
      width: 36rpx;
      height: 24rpx;
      position: absolute;
      margin-left: 42rpx;
      top: 50%;
      transform: translateY(-50%);
    }

    .topbar-back-content-title {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 32rpx;
    }
  }
}
</style>