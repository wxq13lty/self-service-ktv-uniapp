<script setup lang="ts">
import type { MFlexProps } from '@/components/base/flex/MFlexProps'
import { MFlexAlignItems } from '@/components/base/flex/MFlexAlignItems'
import { MFlexDirection } from '@/components/base/flex/MFlexDirection'
import { MFlexDisplay } from '@/components/base/flex/MFlexDisplay'
import { MFlexJustifyContent } from '@/components/base/flex/MFlexJustifyContent'
import { numberElseString } from '@/utils/MUtils'

const props = withDefaults(defineProps<MFlexProps>(), {
  flexWeight: 'auto',
  display: MFlexDisplay.InlineFlex,
  direction: MFlexDirection.Column,
  borderCircleRadius: false,
  justifyContent: MFlexJustifyContent.Start,
  alignItems: MFlexAlignItems.Start
  // borderRadius: 15,
  // padding: 12
})

const borderRadiusString = numberElseString(props.borderRadius)
const borderRadiusStyle = {
  borderTopLeftRadius: numberElseString(props.borderTopLeftRadius, borderRadiusString),
  borderTopRightRadius: numberElseString(props.borderTopRightRadius, borderRadiusString),
  borderBottomLeftRadius: numberElseString(props.borderBottomLeftRadius, borderRadiusString),
  borderBottomRightRadius: numberElseString(props.borderBottomRightRadius, borderRadiusString)
}

const marginString = numberElseString(props.margin)
const paddingString = numberElseString(props.padding)
const gapString = numberElseString(props.gap, '0rpx')
const gapAll = `${numberElseString(props.gapVertical, gapString)} ${numberElseString(props.gapHorizontal, gapString)}`

const mStyle = {
  width: numberElseString(props.width),
  height: numberElseString(props.height),
  flex: 1,
  display: props.display,
  flexDirection: props.direction,
  justifyContent: props.justifyContent,
  alignItems: props.alignItems,
  marginLeft: numberElseString(props.marginLeft, marginString),
  marginTop: numberElseString(props.marginTop, marginString),
  marginRight: numberElseString(props.marginRight, marginString),
  marginBottom: numberElseString(props.marginBottom, marginString),
  background: props.background,
  boxSizing: 'border-box',
  ...(props.borderCircleRadius ? { borderRadius: '50rpx' } : borderRadiusStyle),
  border: `${props.borderColor} solid ${props.borderWidth}`,
  paddingTop: numberElseString(props.paddingTop, paddingString),
  paddingBottom: numberElseString(props.paddingBottom, paddingString),
  paddingLeft: numberElseString(props.paddingLeft, paddingString),
  paddingRight: numberElseString(props.paddingRight, paddingString),
  gap: gapAll
  // ...props.style,
}
</script>

<template>
  <view class="base-flex-column" :style="mStyle">
    <slot />
  </view>
</template>

<style scoped lang="scss">
.base-flex-column {
}
</style>