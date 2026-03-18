<script setup lang="ts">
	import { ref } from 'vue'
	import Navbar from '@/components/navbar/navbar.vue'
	import upWindow from '@/components/upWindow/upWindow.vue'

	// --- 数据模拟 ---
	const list = ref([
		{
			id: 1,
			image: 'https://img.js.design/assets/img/685ceb87e8449ef1f428dfd0.png#f82c9495b52d67b8f58216d330837b18',
			time: '2025-10-15 17:04:01',
			isBlacklist: false
		},
		{
			id: 2,
			image: 'https://img.js.design/assets/img/685ceb87e8449ef1f428dfd0.png#f82c9495b52d67b8f58216d330837b18',
			time: '2025-10-15 17:04:01',
			isBlacklist: true
		},
		{
			id: 3,
			image: 'https://img.js.design/assets/img/685ceb87e8449ef1f428dfd0.png#f82c9495b52d67b8f58216d330837b18',
			time: '2025-10-15 17:04:01',
			isBlacklist: false
		},
		{
			id: 4,
			image: 'https://img.js.design/assets/img/685ceb87e8449ef1f428dfd0.png#f82c9495b52d67b8f58216d330837b18',
			time: '2025-10-15 17:04:01',
			isBlacklist: true
		}
	])

	// --- 逻辑处理 ---
	const showAddModal = ref(false)
	const showRemoveModal = ref(false)
	const currentItem = ref<any>(null)
	const reason = ref('')

	function handleAction(item: any) {
		currentItem.value = item
		if (item.isBlacklist) {
			showRemoveModal.value = true
		} else {
			reason.value = ''
			showAddModal.value = true
		}
	}

	function confirmAdd() {
		if (!reason.value) {
			uni.showToast({ title: '请输入理由', icon: 'none' })
			return
		}
		currentItem.value.isBlacklist = true
		showAddModal.value = false
		uni.showToast({ title: '已加入黑名单' })
	}

	function confirmRemove() {
		currentItem.value.isBlacklist = false
		showRemoveModal.value = false
		uni.showToast({ title: '已移除' })
	}
</script>

<template>
	<view class="container">
		<Navbar title="门禁识别记录" :back="true" />

		<view class="page-wrapper">
			<view class="list-container">
				<view v-for="(item, index) in list" :key="index" class="record-card">
<view class="card-img" :style="{ backgroundImage: `url(${item.image})` }">
						<view v-if="item.isBlacklist" class="blacklist-strip">
							黑名单用户
						</view>
					</view>

					<view class="card-content">
						<view class="time">{{ item.time }}</view>

						<view class="action-btn" :class="item.isBlacklist ? 'btn-yellow' : 'btn-grey'"
							@click.stop="handleAction(item)">
							{{ item.isBlacklist ? '移除黑名单' : '加入黑名单' }}
						</view>
					</view>
				</view>
			</view>
		</view>

		<upWindow v-model:show="showAddModal" title="加入黑名单" confirm-text="确定" @confirm="confirmAdd">
			<view class="modal-input-wrap">
				<view class="label">拉黑理由：</view>
				<input v-model="reason" class="input" type="text" placeholder="请输入拉黑理由"
					placeholder-style="color:#ccc">
				<view class="counter">{{ reason.length }}/50</view>
			</view>
		</upWindow>

		<upWindow v-model:show="showRemoveModal" title="移除黑名单" content="您确定将当前用户移除黑名单吗？" confirm-text="确定"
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

	.list-container {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between; // 关键：让两列分布在左右两端
	}

	.record-card {
		// 修改2：宽度适配
		// 逻辑：(100%总宽 - 12px中间间隙) / 2 = 单个卡片宽度
		width: calc(50% - 6px);

		background: #fff;
		border-radius: 10px;
		box-shadow: 0px 4px 4px rgba(204, 204, 204, 0.25);
		margin-bottom: 12px;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		padding-bottom: 12px;

		.card-img {
			position: relative; // 关键：为了让内部的绝对定位生效
			width: 100%; // 宽度跟随父级自动拉伸
			height: 141px; // 高度固定保持视觉一致
			border-radius: 10px 10px 0px 0px;
			background-size: cover;
			background-position: center;
			background-repeat: no-repeat;
			flex-shrink: 0;

			// 修改1：绝对定位的黑名单条
			.blacklist-strip {
				position: absolute;
				bottom: 0;
				left: 0;
				width: 100%;
				height: 27px;
				background: rgba(255, 161, 140, 1);
				font-size: 14px;
				font-weight: 400;
				color: rgba(212, 48, 48, 1);
				display: flex;
				align-items: center;
				justify-content: center;
				z-index: 1; // 确保在图片上层
			}
		}

		.card-content {
			display: flex;
			flex-direction: column;
			align-items: center;

			.time {
				margin-top: 8px;
				margin-bottom: 10px;
				font-size: 13px;
				font-weight: 400;
				color: rgba(51, 51, 51, 1);
				line-height: 1;
			}

			.action-btn {
				width: 90px;
				height: 24px;
				border-radius: 22.86px;
				display: flex;
				align-items: center;
				justify-content: center;
				font-size: 14px;
				font-weight: 400;
				color: rgba(56, 56, 56, 1);

				&.btn-yellow {
					background: rgba(255, 235, 59, 1);
				}

				&.btn-grey {
					background: rgba(229, 229, 229, 1);
				}
			}
		}
	}

	// 弹窗样式保持不变...
	.modal-input-wrap {
		padding: 10px 0;

		.label {
			font-size: 14px;
			color: #333;
			margin-bottom: 8px;
		}

		.input {
			background: #f5f5f5;
			height: 40px;
			border-radius: 6px;
			padding: 0 10px;
			font-size: 14px;
			width: 100%;
			box-sizing: border-box;
		}

		.counter {
			text-align: right;
			font-size: 12px;
			color: #999;
			margin-top: 4px;
		}
	}
</style>