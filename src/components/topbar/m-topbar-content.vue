<script setup lang="ts">
import BaseTopbar from '@/components/topbar/base-topbar.vue'
import { TopBarBackSrcStyle } from '@/components/topbar/TopBarBackSrcStyle'
import IconBack from '@/static/image/icon_back.png'
import { MColor } from '@/utils/MColor'
import {ImageInfo} from "@/utils/ImageInfo";

interface Props {
  title?: string
  visibleBackSrc?: boolean
  backSrcStyle?: TopBarBackSrcStyle
  background?: MColor | string
  enabledBack?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  visibleBackSrc: false,
  enabledBack: true,
  backSrcStyle: TopBarBackSrcStyle.Back,
  background: MColor.Yellow
})

const emit = defineEmits(['onBack'])

const mStyle = {
  background: props.background
}

function onBack() {
  if (props.enabledBack) {
    uni.navigateBack()
  } else {
    emit('onBack')
  }
}

const backSrc: () => string = () => {
  switch (props.backSrcStyle) {
    case TopBarBackSrcStyle.Back:
      return IconBack
    case TopBarBackSrcStyle.Home:
      return ImageInfo.icon_home_white
  }
}

const backSrcBackStyle = {
  width: '36rpx',
  height: '24rpx',
  marginLeft: '42rpx'
}
const backStyleHomeStyle = {
  width: '58rpx',
  height: '58rpx',
  marginLeft: '28rpx'
}
function backSrcStyle() {
  switch (props.backSrcStyle) {
    case TopBarBackSrcStyle.Back:
      return backSrcBackStyle
    case TopBarBackSrcStyle.Home:
      return backStyleHomeStyle
  }
}
</script>

<template>
  <view class="topbar-content" :style="mStyle">
    <base-topbar>
      <view class="m-topbar-content">
        <view v-if="props.visibleBackSrc || props.title != null" class="m-topbar-content-top">
          <image v-if="props.visibleBackSrc" class="m-topbar-content-top-image" :src="backSrc()" :style="backSrcStyle()"
            @tap.stop="onBack" />
          <view class="m-topbar-content-top-title">
            {{ props.title }}
          </view>
        </view>
      </view>
    </base-topbar>
    <slot />
  </view>
</template>

<style scoped lang="scss">
.topbar-content {
  width: 100%;
  display: flex;
  flex-direction: column;
}

.m-topbar-content {
  box-sizing: border-box;
  position: relative;
  display: flex;
  flex-direction: column;

  .m-topbar-content-bg {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    z-index: 1;
  }

  .m-topbar-content-top {
    box-sizing: border-box;
    height: 89rpx;
    position: relative;

    .m-topbar-content-top-image {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
    }

    .m-topbar-content-top-title {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 32rpx;
    }
  }
}
</style>