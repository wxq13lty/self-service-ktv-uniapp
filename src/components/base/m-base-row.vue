<script setup lang="ts">
import { MColor } from '@/utils/MColor'
import { numberElseString } from '@/utils/MUtils'

interface Props {
  style?: object
  width?: number | string
  height?: number | string
  padding?: number | string
  background?: MColor | string
  gap?: number | string
  borderRadius?: number | string
}

const props = withDefaults(defineProps<Props>(), {
  padding: 0,
  background: MColor.Transparent
})
const emit = defineEmits(['click'])

const mStyle = {
  width: numberElseString(props.width),
  height: numberElseString(props.height),
  padding: numberElseString(props.padding),
  background: props.background,
  gap: `${numberElseString(props.gap, '0')} 0`,
  borderRadius: numberElseString(props.borderRadius)
}
</script>

<template>
  <view class="m-base-column" :style="mStyle" @click="emit('click')">
    <slot />
  </view>
</template>

<style scoped lang="scss">
.m-base-column {
  box-sizing: border-box;
  border-radius: 16rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
}
</style>