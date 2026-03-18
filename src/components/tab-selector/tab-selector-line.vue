<script setup lang="ts">
import { MColor } from '@/utils/MColor'
import { numberElseString } from '@/utils/MUtils'

interface Props {
  list: string[]
  selectorIndex?: number
  checkedFontSize?: number | string
  uncheckedFontSize?: number | string
  width?: number | string
  background?: MColor | string
}

const props = withDefaults(defineProps<Props>(), {
  selectorIndex: 0,
  checkedFontSize: 16,
  uncheckedFontSize: 14
})

const emit = defineEmits(['onChange'])

const mStyle = {
  width: numberElseString(props.width),
  background: numberElseString(props.background)
}

const textStyleTrue = {
  color: MColor.BlackGray,
  fontsize: numberElseString(props.checkedFontSize)
}
const textStyleFalse = {
  color: MColor.DarkGray,
  fontsize: numberElseString(props.uncheckedFontSize)
}

function textStyle(index: number) {
  return props.selectorIndex === index ? textStyleTrue : textStyleFalse
}

const indicatorStyleTrue = {
  background: MColor.BlackGray
}
const indicatorStyleFalse = {
  background: MColor.Transparent
}

function indicatorStyle(index: number) {
  return props.selectorIndex === index ? indicatorStyleTrue : indicatorStyleFalse
}
</script>

<template>
  <view class="tab-selector-line" :style="mStyle">
    <view v-for="(item, index) in list" :key="index" class="tab-selector-line-tab" @tap.stop="emit('onChange', index)">
      <text :style="textStyle(index)">{{ item }}</text>
      <view class="tab-selector-line-tab-indicator" :style="indicatorStyle(index)" />
    </view>
  </view>
</template>

<style scoped lang="scss">
.tab-selector-line {
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;

  .tab-selector-line-tab {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    align-items: center;
    gap: 4rpx;

    .tab-selector-line-tab-indicator {
      width: 100%;
      height: 4rpx;
    }
  }
}
</style>