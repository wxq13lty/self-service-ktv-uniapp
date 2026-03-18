<script setup lang="ts">
	import { ref } from 'vue'
	import Navbar from '@/components/navbar/navbar.vue'
	import upWindow from '@/components/upWindow/upWindow.vue'

	// --- 数据模拟 ---
	const blacklist = ref([
		{
			id: 1,
			image: 'https://img.js.design/assets/img/6850c60fe568a80f77cece75.png#fad83b5ad2dd6df9ddb50e67e88ef52a',
			storeName: 'xxxxxxxxxxxx',
			time: '2025-10-11 14:12:02',
			reason: 'xxxxxxxxxxxx'
		},
		{
			id: 2,
			image: 'https://img.js.design/assets/img/6850c60fe568a80f77cece75.png#fad83b5ad2dd6df9ddb50e67e88ef52a',
			storeName: 'xxxxxxxxxxxx',
			time: '2025-10-11 14:12:02',
			reason: '多次违规'
		}
	])

	const showConfirmModal = ref(false)
	const currentItem = ref<any>(null)

	function handleRemove(item: any) {
		currentItem.value = item
		showConfirmModal.value = true
	}

	function confirmRemove() {
		console.log('移除 ID:', currentItem.value.id)
		// 模拟从数组中删除
		const index = blacklist.value.findIndex(i => i.id === currentItem.value.id)
		if (index > -1) blacklist.value.splice(index, 1)

		showConfirmModal.value = false
		uni.showToast({ title: '已移除' })
	}
</script>

<template>
	<view class="container">
		<Navbar title="门禁黑名单" :back="true" />

		<view class="page-wrapper">
			<view class="content">
<view v-for="(item, index) in blacklist" :key="index" class="blacklist-card">
					<view class="card-img" :style="{ backgroundImage: `url(${item.image})` }" />

					<view class="card-info">
						<view class="info-rows">
							<view class="info-row">
								<text class="label">门店名称：</text>
								<text class="val">{{ item.storeName }}</text>
							</view>
							<view class="info-row">
								<text class="label">识别时间：</text>
								<text class="val">{{ item.time }}</text>
							</view>
							<view class="info-row">
								<text class="label">拉黑原因：</text>
								<text class="val">{{ item.reason }}</text>
							</view>
						</view>

						<view class="remove-btn" @click.stop="handleRemove(item)">
							移除黑名单
						</view>
					</view>
				</view>
</view>
		</view>

		<upWindow v-model:show="showConfirmModal" title="提示" content="是否将该用户移除黑名单？" confirm-text="确定"
			@confirm="confirmRemove" />
</view>
</template>

<style lang="scss">
	page {
		background: rgba(245, 245, 245, 1);
	}
</style>

<style lang="scss" scoped>
	.container {
		min-height: 100vh;
	}

	.page-wrapper {
		padding: 12px;
	}

	.blacklist-card {
		height: 180px;
		background: #fff;
		border-radius: 8px;
		padding: 14px;
		box-sizing: border-box; // 包含padding
		margin: 0 auto 12px auto; // 居中且底部间距
		display: flex;
		align-items: flex-start;

		.card-img {
			width: 96px;
			height: 150px;
			border-radius: 6px;
			background-size: cover;
			background-position: center;
			background-repeat: no-repeat;
			margin-right: 10px; // 间距
			flex-shrink: 0;
		}

		.card-info {
			flex: 1;
			height: 100%;
			display: flex;
			flex-direction: column;
			justify-content: space-between; // 内容靠上，按钮靠下

			.info-rows {
				.info-row {
					display: flex;
					align-items: flex-start;
					line-height: 22px; // 题目要求行高
					margin-bottom: 4px; // 题目要求间距

					.label {
						font-size: 14px;
						font-weight: 700; // 题目要求加粗
						color: rgba(56, 56, 56, 1);
						white-space: nowrap;
					}

					.val {
						font-size: 12px;
						font-weight: 400;
						color: rgba(56, 56, 56, 1);
						word-break: break-all;
					}
				}
			}

			.remove-btn {
				align-self: flex-end; // 靠右
				width: 100px; // 自适应或固定
				padding: 0 12px;
				height: 30px;
				background: rgba(255, 235, 59, 1);
				border-radius: 16.45px;
				display: flex;
				align-items: center;
				justify-content: center;
				font-size: 12px;
				font-weight: 400;
				color: rgba(56, 56, 56, 1);
			}
		}
	}
</style>