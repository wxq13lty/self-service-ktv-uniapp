<script setup lang="ts">
import { MColor } from '@/utils/MColor'
import { numberElseString } from '@/utils/MUtils'

interface Props {
	// style ?: object;
	width?: number | string
	height?: number | string
	padding?: number | string
	background?: MColor | string
	gap?: number | string
	borderRadius?: number | string
}

const props = withDefaults(defineProps<Props>(), {
	padding: 26,
	background: MColor.White,
	borderRadius: 16
})

const mStyle = {
	width: numberElseString(props.width),
	height: numberElseString(props.height),
	padding: numberElseString(props.padding),
	background: props.background,
	gap: `${numberElseString(props.gap, '0')} 0`,
	borderRadius: numberElseString(props.borderRadius)
	// ...props.style,
}
</script>

<template>
	<view class="m-base-column" :style="mStyle">
		<slot />
	</view>
</template>

<style scoped lang="scss">
.m-base-column {
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
}
</style>