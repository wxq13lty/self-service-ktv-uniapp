<script setup lang="ts">
	defineProps({
		info: { type: Object, default: () => ({}) },
		unit: { type: String, default: '分' } // 充值传'元', 积分传'分'
	})
</script>

<template>
	<!-- 账户流水 -->
	<view class="flow-item">
		<view class="card-left">
			<text class="left-top">{{ info.title }}</text>
			<text class="card-type">{{ info.desc }}</text>
			<text class="card-time">{{ info.time }}</text>
		</view>

		<view class="card-right" :class="info.points > 0 ? 'text-green' : 'text-red'">
			<text class="num">
				{{ info.points > 0 ? '+' : '' }}{{ info.points }}{{ unit }}
			</text>
		</view>
	</view>
</template>

<style lang="scss" scoped>
	.flow-item {
		height: 80px;
		background: #FFFFFF;
		border-radius: 8px; // 圆角微调
		display: flex;
		justify-content: space-between;
		padding: 10px 12px;
		margin-bottom: 10px;
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);

		.card-left {
			display: flex;
			flex-direction: column;
			justify-content: center;
			font-size: 14px;
			color: #999;
			line-height: 1.4;

			.left-top {
				font-size: 16px;
				color: #333;
				font-weight: 500;
				margin-bottom: 4px;
			}

			.card-type {
				font-size: 12px;
				margin-bottom: 2px;
			}

			.card-time {
				font-size: 12px;
			}
		}

		.card-right {
			display: flex;
			align-items: center;
			font-size: 18px;
			font-weight: 700;

			&.text-red {
				color: #FC4848;
			}

			&.text-green {
				color: #A5D63F;
			}

			// 对应设计图绿色
		}
	}
</style>