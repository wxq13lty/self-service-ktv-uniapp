<script setup lang="ts">
defineProps({
	// 标题文字
	title: {
		type: String,
		default: ''
	},
	// 字体大小，默认 18
	size: {
		type: [Number, String],
		default: 18
	},
	// 字体粗细，默认 400
	weight: {
		type: [Number, String],
		default: 400
	}
})
</script>

<!-- 荧光笔标题文字 -->
<template>
	<view class="title-wrap">
		<view class="highlighter" />
		<text class="title-text" :style="{ fontSize: `${size}px`, fontWeight: weight }">
			{{ title }}
		</text>
	</view>
</template>

<style lang="scss" scoped>
.title-wrap {
	position: relative;
	height: 100%; // 核心：高度默认跟随父元素
	width: fit-content; // 核心：宽度自适应内容
	display: flex;
	align-items: center; // 垂直居中

	.title-text {
		position: relative;
		z-index: 2; // 确保文字在荧光笔上方
		color: rgba(56, 56, 56, 1); // 默认深色字体
		line-height: 1; // 防止行高过大影响对齐
	}

	.highlighter {
		position: absolute;
		bottom: 0px;
		left: 0;
		width: 100%;
		height: 8px;
		opacity: 1;
		border-radius: 4px;
		// 您的设计稿渐变色
		background: linear-gradient(270deg, rgba(253, 241, 0, 1) 0%, rgba(245, 245, 245, 1) 100%);
		z-index: 1;
	}
}
</style>