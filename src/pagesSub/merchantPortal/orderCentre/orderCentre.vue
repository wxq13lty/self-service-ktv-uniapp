<script setup lang="ts">
	import TabbarMerchant from '@/components/TabbamBerchant/tabbarMerchant.vue'
</script>

<template>
	<Navbar title=" " :back="true" />
	<view class="yellowBg" />
	<view class="page-wrapper">
		<view class="content">
			订单
		</view>
	</view>
	<TabbarMerchant />
</template>

<style lang="scss">
	page {
		background: rgba(245, 245, 245, 1);
		// background: rgba(255, 85, 0, 1.0);
	}
</style>

<style lang="scss" scoped>
	.yellowBg {
		height: 44px;
		opacity: 1;
		background: #FDF100;
	}

	.page-wrapper {
		// 底部安全距离，避免被tabbar挡住
		background-color: transparent;
		box-sizing: border-box;
		padding: 12px;
		padding-bottom: calc(env(safe-area-inset-bottom) + $tabbar-height + 15px);
		position: relative;
		z-index: 2;
		display: flex;
		flex-direction: column;
		justify-items: center;
		.content{
			background-color: red;
			height: 100px;
		}
	}
</style>