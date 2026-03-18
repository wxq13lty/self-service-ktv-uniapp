<script setup lang="ts">
import MButton from '@/components/button/m-button.vue'
import { MColor } from '@/utils/MColor'
import { numberElseString } from '@/utils/MUtils'
import {ImageInfo} from "@/utils/ImageInfo";

const props = withDefaults(defineProps<IProps>(), {
  showClick: false,
  zIndex: 999 + 1,
  isScrollable: true,
  padding: 0
})

const emits = defineEmits(['onDismiss'])

function onDismiss() {
  emits('onDismiss')
}

interface IProps {
  title?: string
  showClick?: boolean
  zIndex?: number
  isScrollable?: boolean
  padding?: number | string
}

const mStyle = {
  zIndex: props.zIndex,
  padding: numberElseString(props.padding)
}
</script>

<template>
  <view class="look-pop" :style="mStyle">
    <view class="look-pop-fixed" @touchmove.stop.prevent>
      <view class="look-pop-content">
        <view
          style="width: 100%;padding: 20rpx;box-sizing: border-box;display: flex;justify-content: space-between;align-items: center;">
          <view style="font-size: 48rpx;font-weight: bold">{{ title }}</view>
          <image :src="ImageInfo.icon_cha"
            style="box-sizing: border-box;width: 42rpx;height: 42rpx;padding: 5rpx" @click="onDismiss" />
        </view>
        <scroll-view :scroll-y="props.isScrollable" style="flex: 1;height: 1rpx">
          <slot />
        </scroll-view>
        <m-button v-if="showClick" text="我知道了" :width="372" :height="91" :font-size="40"
          :background-color="MColor.YellowLinearGradient" style="margin-top: 148rpx" @tap.stop="onDismiss" />
        <view style="height: 37rpx" />
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.look-pop {
  width: 100vw;
  height: 100vh;
  position: fixed;
  z-index: 9999;
  //background: rgba(77, 77, 77, 0.52);
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  pointer-events: none;

  .look-pop-fixed {
    width: 100%;
    height: 100%;
    background: rgba(77, 77, 77, 0.52);
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    pointer-events: all;
  }

  .look-pop-content {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
		min-height: 50%;
    max-height: 75%;
    margin-top: auto;
    border-radius: 29rpx 29rpx 0 0;
    background: linear-gradient(0deg, rgba(245, 245, 245, 1) 0%, rgba(253, 241, 0, 1) 100%);
    padding: 12rpx;
  }
}
</style>