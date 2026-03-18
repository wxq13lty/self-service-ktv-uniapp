<script setup lang="ts">
	import MTopbarContent from '@/components/topbar/m-topbar-content.vue'
	import GoodsOrderListView from '@/pages/order/GoodsOrderListView.vue'
	import { MColor } from '@/utils/MColor'
</script>

<template>
	<view class="PageOrderList">
		<m-topbar-content :background="MColor.Yellow" :visible-back-src="true" title="全部订单" />
		<GoodsOrderListView />
	</view>
</template>

<style scoped lang="scss">
	.PageOrderList {
		width: 100vw;
		height: 100vh;
		display: flex;
		flex-direction: column;
	}
</style>