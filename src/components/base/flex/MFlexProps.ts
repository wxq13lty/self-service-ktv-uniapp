import type { MFlexAlignItems } from '@/components/base/flex/MFlexAlignItems'
import type { MFlexDirection } from '@/components/base/flex/MFlexDirection'
import type { MFlexDisplay } from '@/components/base/flex/MFlexDisplay'
import type { MFlexJustifyContent } from '@/components/base/flex/MFlexJustifyContent'
import type { MColor } from '@/utils/MColor'

export interface MFlexProps {
    style?: object
    width?: number | string
    height?: number | string
    flexWeight?: number
    display?: MFlexDisplay
    direction?: MFlexDirection
    justifyContent?: MFlexJustifyContent
    alignItems?: MFlexAlignItems
    margin?: number | string
    marginLeft?: number | string
    marginTop?: number | string
    marginRight?: number | string
    marginBottom?: number | string
    background?: string | MColor
    borderCircleRadius?: boolean
    borderRadius?: number | string
    borderTopLeftRadius?: number | string
    borderTopRightRadius?: number | string
    borderBottomLeftRadius?: number | string
    borderBottomRightRadius?: number | string
    borderColor?: string | MColor
    borderWidth?: number | string
    padding?: number | string
    paddingTop?: number | string
    paddingBottom?: number | string
    paddingLeft?: number | string
    paddingRight?: number | string
    gap?: number | string
    gapVertical?: number | string
    gapHorizontal?: number | string
}