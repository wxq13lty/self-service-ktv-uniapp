<script setup lang="ts">
import { MColor } from '@/utils/MColor'
import { numberElseString } from '@/utils/MUtils'

interface Props {
  list: string[]
  selectorIndex?: number
  checkedFontSize?: number
  uncheckedFontSize?: number
  uncheckedBackground?: MColor | string
  uncheckedFontColor?: MColor | string
  width?: number | string
  background?: MColor | string
  spacing?: number | string
  padding?: number | string
  itemPadding?: number | string
  itemBorderRadius?: number | string
  isWrap?: boolean
  enabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  selectorIndex: -1,
  checkedFontSize: 16,
  uncheckedFontSize: 14,
  uncheckedBackground: MColor.LightGray,
  uncheckedFontColor: MColor.DarkGray,
  spacing: 8,
  itemBorderRadius: 50,
  isWrap: false,
  enabled: true
})

const emit = defineEmits(['onChange'])

const itemPaddingString = numberElseString(props.itemPadding, '2rpx 10rpx')

const mStyleScroll = {
  width: numberElseString(props.width),
  background: numberElseString(props.background)
}
const mStyleContent = {
  gap: numberElseString(props.spacing),
  padding: numberElseString(props.padding),
  flexWrap: props.isWrap ? 'wrap' : 'nowrap'
}

// const selectorIndex = ref(props.selectorIndex)
function clickIndex(index: number) {
  if (props.enabled) {
    // selectorIndex.value = index
    emit('onChange', index)
  }
}

const textStyleTrue = {
  background: MColor.Yellow,
  color: MColor.BlackGray,
  fontsize: numberElseString(props.checkedFontSize),
  padding: itemPaddingString,
  borderRadius: numberElseString(props.itemBorderRadius),
  boxShadow: '0px 2px 4px  rgba(0, 0, 0, 0.25)'
}
const textStyleFalse = {
  background: props.uncheckedBackground,
  color: props.uncheckedFontColor,
  fontsize: numberElseString(props.uncheckedFontSize),
  padding: itemPaddingString,
  borderRadius: numberElseString(props.itemBorderRadius)
}

function textStyle(index: number) {
  return props.selectorIndex === index ? textStyleTrue : textStyleFalse
}
</script>

<template>
  <scroll-view scroll-x class="tab-selector-bg-scroll" :style="mStyleScroll" :show-scrollbar="false">
    <view class="tab-selector-bg" :style="mStyleContent">
      <view v-for="(item, index) in list" :key="index" class="tab-selector-bg-tab"
            :style="textStyle(index)" @tap.stop="clickIndex(index)">
        {{ item }}
      </view>
    </view>
  </scroll-view>
</template>

<style scoped lang="scss">
.tab-selector-bg-scroll {
  box-sizing: border-box;
  width: 100%;
}

.tab-selector-bg {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  align-items: center;
  white-space: nowrap;

  .tab-selector-bg-tab {
    box-sizing: border-box;
    display: inline-flex;
    flex-direction: column;
    justify-content: center;
    //border-radius: 50rpx;
  }
}
</style>