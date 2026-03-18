<script setup lang="ts">
import type { BasePopProps } from '@/components/base-pop/BasePopProps'

const props = withDefaults(defineProps<BasePopProps>(), {
  alignment: 'center',
  zIndex: 999
})

function alignItemsStyle() {
  switch (props.alignment) {
    case 'center':
      return {
        alignItems: props.alignment
      }
    case 'right':
      return {
        alignItems: props.alignment
      }
    case 'left':
      return {
        alignItems: props.alignment
      }
    default:
      return {}
  }
}

function justifyContentStyle() {
  switch (props.alignment) {
    case 'center':
      return {
        justifyContent: props.alignment
      }
    case 'top':
      return {
        justifyContent: 'start'
      }
    case 'bottom':
      return {
        justifyContent: 'end'
      }
    default:
      return {}
  }
}

const mStyle = {
  ...alignItemsStyle(),
  ...justifyContentStyle(),
  zIndex: props.zIndex
}
</script>

<template>
  <view class="base-pop" :style="mStyle">
    <slot />
  </view>
</template>

<style scoped lang="scss">
.base-pop {
  width: 100vw;
  height: 100vh;
  position: fixed;
  z-index: 999;
  background: rgba(77, 77, 77, 0.52);
  display: flex;
  flex-direction: column;

  .base-pop-content {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    max-height: 75%;
    margin-top: auto;
    border-radius: 29rpx 29rpx 0 0;
    background: linear-gradient(0deg, rgba(245, 245, 245, 1) 0%, rgba(253, 241, 0, 1) 100%);
    padding: 12rpx;
  }
}
</style>