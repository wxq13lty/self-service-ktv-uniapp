<script setup lang="ts">
	import { computed } from 'vue'
	import iconJ from '@/static/image/merchantPortal/venues/j.png'
	// 请确保图片路径正确
	import iconM from '@/static/image/merchantPortal/venues/m.png'
	import iconS from '@/static/image/merchantPortal/venues/s.png'

	const props = defineProps({
		info: { type: Object, default: () => ({}) }
	})

	function getIconBgColor(type: number) {
		if (type === 1) return 'rgba(195, 161, 247, 1)'
		if (type === 2) return 'rgba(61, 202, 220, 1)'
		if (type === 3) return 'rgba(255, 140, 26, 1)'
		return '#ccc'
	}

	function getIconByType(type: number) {
		if (type === 1) return iconM
		if (type === 2) return iconJ
		if (type === 3) return iconS
		return iconM
	}

	const statusClass = computed(() => {
		// 0:未使用 1:已使用 2:已过期
		if (props.info.status === 0) return 'unused'
		if (props.info.status === 1) return 'used'
		return 'expired'
	})

	const statusText = computed(() => {
		const map = { 0: '未使用', 1: '已使用', 2: '已过期' }
		return map[props.info.status] || '未知'
	})
</script>

<template>
	<!-- 用户卡券 -->
	<view class="coupon-card">
		<view class="card-body">
			<view class="card-left-info">
				<view class="info-top-row">
					<view class="type-icon" :style="{ background: getIconBgColor(info.type) }">
						<image class="icon-image" :src="getIconByType(info.type)" mode="aspectFit" />
					</view>
					<text class="card-title">{{ info.name }}</text>
				</view>

				<view class="info-bottom-row">
					<view class="status-badge" :class="statusClass">{{ statusText }}</view>
					<text class="valid-date">有效期至：{{ info.expireDate }}</text>
				</view>
			</view>

			<view class="card-right-val">
				<template v-if="info.type === 1">
					<view class="big-text red">¥{{ info.value }}</view>
					<view class="sub-text red">满{{ info.minLimit }}可用</view>
				</template>
				<template v-else-if="info.type === 2">
					<view class="big-text red">{{ info.value }}小时</view>
					<view class="sub-text red">加时券</view>
				</template>
				<template v-else>
					<view class="big-text red">{{ info.value }}</view>
					<view class="sub-text red">商品券</view>
				</template>
			</view>
		</view>

		<view class="dashed-line" />

		<view class="card-footer">
			<text class="source-text">来源：{{ info.source }}</text>
			<text class="time-text">获取时间：{{ info.createTime }}</text>
		</view>
	</view>
</template>

<style lang="scss" scoped>
	.coupon-card {
		background: #FFFFFF;
		border-radius: 8px;
		padding: 12px;
		margin-bottom: 12px;
		display: flex;
		flex-direction: column;
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);

		.card-body {
			display: flex;
			justify-content: space-between;
			align-items: stretch;

			.card-left-info {
				flex: 1;
				display: flex;
				flex-direction: column;
				justify-content: space-between;
				margin-right: 10px;

				.info-top-row {
					display: flex;
					align-items: center;
					margin-bottom: 8px;

					.type-icon {
						width: 30px;
						height: 30px;
						border-radius: 50%;
						display: flex;
						justify-content: center;
						align-items: center;
						margin-right: 8px;

						.icon-image {
							width: 18px;
							height: 15px;
						}
					}

					.card-title {
						font-size: 16px;
						font-weight: 700;
						color: #333;
					}
				}

				.info-bottom-row {
					display: flex;
					align-items: center;

					.status-badge {
						padding: 2px 8px;
						font-size: 12px;
						border-radius: 4px;
						margin-right: 8px;

						&.unused {
							border: 1px solid #67C23A;
							color: #67C23A;
							background: #F0F9EB;
						}

						&.used {
							border: 1px solid #909399;
							color: #909399;
							background: #F4F4F5;
						}

						&.expired {
							border: 1px solid #E6A23C;
							color: #E6A23C;
							background: #FDF6EC;
						}
					}

					.valid-date {
						font-size: 12px;
						color: #999;
					}
				}
			}

			.card-right-val {
				width: 80px;
				display: flex;
				flex-direction: column;
				align-items: center;
				justify-content: center;
				border-left: 1px dashed #eee;

				.big-text {
					font-size: 20px;
					font-weight: 700;
				}

				.sub-text {
					font-size: 12px;
				}

				.red {
					color: #FC4848;
				}
			}
		}

		.dashed-line {
			height: 1px;
			border-top: 1px dashed #eee;
			margin: 10px 0;
		}

		.card-footer {
			display: flex;
			justify-content: space-between;
			font-size: 12px;
			color: #999;
		}
	}
</style>