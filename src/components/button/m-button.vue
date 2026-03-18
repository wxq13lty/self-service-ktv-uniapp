<script setup lang="ts">
import type { MColor } from '@/utils/MColor'
import { MButtonDisplay } from '@/components/button/MButtonDisplay'
import { numberElseString } from '@/utils/MUtils'

defineOptions({
  name: 'MButton'
})

const props = withDefaults(defineProps<Props>(), {
  srcLeftCircle: false,
  borderRadiusCircle: false,
  borderRadius: 15,
  borderWidth: 2,
  text: '',
  display: MButtonDisplay.InlineFlex
})

const emits = defineEmits(['click'])

interface Props {
  style?: CSSStyleDeclaration | object | never
  width?: number | string
  height?: number | string
  weight?: number
  marginTop?: number | string
  padding?: number | string
  paddingHorizontal?: number | string
  paddingVertical?: number | string
  paddingLeft?: number | string
  paddingTop?: number | string
  paddingRight?: number | string
  paddingBottom?: number | string
  background?: string | MColor
  backgroundColor?: MColor
  borderRadiusCircle?: boolean
  borderRadius?: number | string
  borderTopLeftRadius?: number | string
  borderTopRightRadius?: number | string
  borderBottomLeftRadius?: number | string
  borderBottomRightRadius?: number | string
  borderWidth?: number | string
  borderColor?: MColor
  text?: string
  text1?: string
  textColor?: MColor
  fontSize?: number | string
  textEnd?: string
  textEndColor?: MColor
  fontSizeEnd?: number | string
  srcLeftSpacing?: number | string
  srcLeftSize?: number | string
  srcLeft?: string
  srcLeftCircle?: boolean
  srcRightSpacing?: number | string
  srcRightSize?: number | string
  srcRight?: string
  srcEndSpacing?: number | string
  srcEndSize?: number | string
  srcEnd?: string
  display?: MButtonDisplay | string
}

const widthString = numberElseString(props.width)
const heightString = numberElseString(props.height)
const marginTopString = numberElseString(props.marginTop)
const paddingString = numberElseString(props.padding)
const paddingHorizontalString = numberElseString(props.paddingHorizontal, paddingString)
const paddingVerticalString = numberElseString(props.paddingVertical, paddingString)
const paddingLeftString = numberElseString(props.paddingLeft, paddingHorizontalString)
const paddingTopString = numberElseString(props.paddingTop, paddingVerticalString)
const paddingRightString = numberElseString(props.paddingRight, paddingHorizontalString)
const paddingBottomString = numberElseString(props.paddingBottom, paddingVerticalString)
const borderRadiusString = numberElseString(props.borderRadius)
const borderTopLeftRadiusString = numberElseString(props.borderTopLeftRadius, borderRadiusString)
const borderTopRightRadiusString = numberElseString(props.borderTopRightRadius, borderRadiusString)
const borderBottomLeftRadiusString = numberElseString(props.borderBottomLeftRadius, borderRadiusString)
const borderBottomRightRadiusString = numberElseString(props.borderBottomRightRadius, borderRadiusString)
const borderWidthString = numberElseString(props.borderWidth)
const fontSizeString = numberElseString(props.fontSize)
const srcLeftSpacingString = numberElseString(props.srcLeftSpacing)
const srcLeftSizeString = numberElseString(props.srcLeftSize, '28rpx')
const srcRightSpacingString = numberElseString(props.srcRightSpacing)
const srcRightSizeString = numberElseString(props.srcRightSize, '28rpx')
const srcEndSpacingString = numberElseString(props.srcEndSpacing)
const srcEndSizeString = numberElseString(props.srcEndSize, '28rpx')
const fontSizeEndString = numberElseString(props.fontSizeEnd, fontSizeString)

const background = props.backgroundColor ?? props.background

const containerBorderRadiusStyle = {
  borderTopLeftRadius: borderTopLeftRadiusString,
  borderTopRightRadius: borderTopRightRadiusString,
  borderBottomLeftRadius: borderBottomLeftRadiusString,
  borderBottomRightRadius: borderBottomRightRadiusString
}

const containerStyle = {
  width: widthString,
  height: heightString,
  display: props.display,
  ...(props.weight === null ? {} : { flex: props.weight }),
  marginTop: marginTopString,
  ...(props.borderRadiusCircle ? { borderRadius: '50rpx' } : containerBorderRadiusStyle),
  background,
  borderWidth: borderWidthString,
  borderColor: props.borderColor,
  border: `${props.borderColor} solid ${borderWidthString}`,
  paddingLeft: paddingLeftString,
  paddingTop: paddingTopString,
  paddingRight: paddingRightString,
  paddingBottom: paddingBottomString,
  ...props.style
}

const contentTextStyle = {
  fontSize: fontSizeString,
  color: props.textColor
}

const visibleSrcLeft = props.srcLeft != null
const imageStyleLeft = {
  width: srcLeftSizeString,
  height: srcLeftSizeString,
  marginRight: srcLeftSpacingString,
  borderRadius: props.srcLeftCircle ? '50rpx' : 0
}

const visibleSrcRight = props.srcRight != null

const imageStyleRight = {
  width: srcRightSizeString,
  height: srcRightSizeString,
  marginLeft: srcRightSpacingString
}

const endTextStyle = {
  fontSize: fontSizeEndString,
  color: props.textEndColor
}

const visibleTextEnd = props.textEnd != null

const visibleSrcEnd = props.srcEnd != null
const imageStyleEnd = {
  width: srcEndSizeString,
  height: srcEndSizeString,
  marginLeft: srcEndSpacingString
}

const visibleText1 = props.text1 != null

function onClick() {
  emits('click')
}
defineExpose({
  onClick
})
</script>

<template>
  <view class="content" :style="containerStyle">
    <image v-if="visibleSrcLeft" :src="props.srcLeft" :style="imageStyleLeft" />
    <view class="content-text" :style="contentTextStyle">
      <slot />
      <view>{{ props.text }}</view>
      <view v-if="visibleText1">{{ props.text1 }}</view>
    </view>
    <image v-if="visibleSrcRight" :src="props.srcRight" :style="imageStyleRight" mode="aspectFill" />
    <view v-if="visibleTextEnd || visibleSrcEnd" style="margin-left: auto" />
    <view v-if="visibleTextEnd" :style="endTextStyle">{{ textEnd }}</view>
    <image v-if="visibleSrcEnd" :src="props.srcEnd" :style="imageStyleEnd" mode="aspectFill" />
  </view>
</template>

<style lang="scss">
//.m-button{
//  box-sizing: border-box;
//  display: inline-flex;
//  align-items: center;
//  justify-content: center;
//}
.content {
  box-sizing: border-box;
  //display: inline-flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  display: flex;
  width: 100%;

  .content-text {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
  }
}
</style>