<script setup lang="ts">
import { ImageInfo } from '@/utils/ImageInfo'

defineProps({
	imageUrl: {
		type: String,
		default: ImageInfo.ImageShoppingCartEmpty
	},
	text: {
		type: String,
		default: '空空如也~'
	}
})
</script>

<template>
	<view class="empty-state">
		<view class="empty-container">
			<image class="empty-img" :src="imageUrl" mode="aspectFit" />
			<text class="empty-text">{{ text }}</text>
		</view>
	</view>
</template>

<style lang="scss" scoped>
.empty-state {
	width: 100%;
	height: 100%;
	display: flex;
	justify-content: center;
	align-items: center;

	.empty-container {
		width: 250px;
		height: 275px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center; // 确保内部也居中

		.empty-img {
			width: 250px;
			height: 250px;
			margin-bottom: 5px;
		}

		.empty-text {
			height: 20px;
			font-size: 16px;
			font-weight: 400;
			line-height: 20px;
			color: rgba(166, 166, 166, 1);
		}
	}
}
</style>