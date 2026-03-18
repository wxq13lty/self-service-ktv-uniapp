<script setup lang="ts">
import { computed } from 'vue'
import { MColor } from '@/utils/MColor'
import { numberElseString } from '@/utils/MUtils'

interface IProps {
  checked: boolean
  width?: number | string
  height?: number | string
}

const props = withDefaults(defineProps<IProps>(), {
  width: 60,
  height: 30
})
const mStyle = computed(() => ({
  width: numberElseString(props.width),
  height: numberElseString(props.height),
  background: props.checked ? MColor.Green : MColor.LightGray
}))

const mStyleContent = computed(() => ({
  marginLeft: props.checked ? 'auto' : '0'
}))
</script>

<template>
  <view class="container" :style="mStyle">
    <view class="container-content" :style="mStyleContent" />
  </view>
</template>

<style lang="scss">
.container {
  box-sizing: border-box;
  border-radius: 50rpx;
  padding: 2rpx;

}

.container-content {
  height: 100%;
  border-radius: 50rpx;
  aspect-ratio: 1;
  background-color: white;
}
</style>