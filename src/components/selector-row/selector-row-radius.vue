<script setup lang="ts">
import type { SelectorRowRadiusModel } from '@/components/selector-row/SelectorRowRadiusModel'
import { MColor } from '@/utils/MColor'

const emit = defineEmits(['onSelector'])
const props = withDefaults(defineProps<{ list: SelectorRowRadiusModel[], idx?: number, containerColor?: MColor }>(), {
	idx: 0,
	containerColor: MColor.Yellow
})

function itemBg(index: number) {
	return index === props.idx ? props.containerColor : MColor.Transparent
}
</script>

<template>
	<view class="selector-row-radius" :style="`border:${containerColor} solid 3rpx`">
		<view v-for="(item, index) in list" :key="index" class="selector-row-radius-item"
			:style="`background:${itemBg(index)}`" @tap="emit('onSelector', index)">
			<text style="font-size: 24rpx;font-weight: bold">{{ item.content }}</text>
			<text v-if="item.hint != null" style="font-size: 20rpx">{{ item.hint }}</text>
		</view>
	</view>
</template>

<style scoped lang="scss">
.selector-row-radius {
	box-sizing: border-box;
	width: 100%;
	height: 73rpx;
	margin-top: 53rpx;
	border-radius: 50rpx;
	display: flex;
	flex-direction: row;
	padding: 6rpx;
	background: rgba(255, 253, 240, 1);

	.selector-row-radius-item {
		box-sizing: border-box;
		height: 100%;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: center;
		flex: 1;
		border-radius: 50rpx
	}
}
</style>