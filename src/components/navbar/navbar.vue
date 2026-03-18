<script lang="ts" setup>
import { onMounted, ref } from 'vue'

const props = withDefaults(defineProps<{
	title?: string
	back?: boolean
	dark?: boolean
	transparent?: boolean
}>(), { title: '标题', back: true, dark: true, transparent: false })

const cassVars = ref({
	paddingTop: 0, // 胶囊顶部距离
	height: 0 // 胶囊高度
})

function navBack() {
	if (!props.back) return
	const pages = getCurrentPages()
	if (pages.length === 1) {
		uni.switchTab({
			url: '/pages/home/index'
		})
	} else {
		uni.navigateBack()
	}
}

onMounted(() => {
	const { top, height } = uni.getMenuButtonBoundingClientRect()
	cassVars.value = { paddingTop: top, height }
})
</script>

<template>
	<view class="safe-area" :style="{ paddingTop: `${cassVars.paddingTop}px` }">
		<uni-nav-bar statusbar fixed :dark="dark" :left-icon="back ? 'left' : ''" :border="false" color="#000000"
								 background-color="transparent" :height="`${cassVars.height}px`" @click-left="navBack">
			<view class="title u-center">
				{{ title }}
			</view>
		</uni-nav-bar>
	</view>
</template>

<style lang="scss" scoped>
.safe-area {
	box-sizing: border-box;
	background-color: #fdf100;
	z-index: 10;

	.title {
		width: 100%;
		height: 100%;
		font-size: 16px;
		color: #000000;
	}
}

::-webkit-scrollbar {
	display: none;
	width: 0;
	height: 0;
	color: transparent;
}
</style>