<script setup lang="ts">
const props = defineProps({
		// 双向绑定小时和分钟
		hours: { type: Number, default: 1 },
		minutes: { type: Number, default: 30 },
		// 步长，默认30分钟
		minuteStep: { type: Number, default: 30 },
		showMinutes: { type: Boolean, default: true }
	})

	const emits = defineEmits(['update:hours', 'update:minutes', 'change'])

	function updateTime(type: 'h' | 'm', dir: number) {
		let newH = props.hours
		let newM = props.minutes

		if (type === 'h') {
			newH += dir
		} else {
			// 分钟按步长增减
			newM += dir * props.minuteStep
		}

		// 处理分钟进位逻辑
		if (newM >= 60) {
			newH += Math.floor(newM / 60)
			newM = newM % 60
		} else if (newM < 0) {
			// 借位逻辑
			if (newH > 0) {
				newH -= 1
				newM = 60 + newM // newM is negative here, so 60 + (-30) = 30
			} else {
				newM = 0 // 到底了
			}
		}

		// 保证不为负数
		if (newH < 0) newH = 0

		emits('update:hours', newH)
		emits('update:minutes', newM)
		emits('change', { h: newH, m: newM })
	}
</script>

<template>
	<view class="duration-stepper">
		<view class="stepper-row">
			<view class="step-group">
				<view class="btn" @click="updateTime('h', -1)">－</view>
				<view class="val-box">{{ hours }}</view>
				<view class="btn" @click="updateTime('h', 1)">＋</view>
				<text class="unit">时</text>
			</view>

			<view v-if="showMinutes" class="step-group ml-group">
				<view class="btn" @click="updateTime('m', -1)">－</view>
				<view class="val-box">{{ minutes }}</view>
				<view class="btn" @click="updateTime('m', 1)">＋</view>
				<text class="unit">分</text>
			</view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
	.duration-stepper {
		width: 100%;

		.label {
			font-size: 14px;
			font-weight: 500;
			color: #333;
			margin-bottom: 10px;
		}

		.stepper-row {
			display: flex;
			align-items: center;
			background: #F9F9F9; // 浅灰背景容器
			border-radius: 8px;
			padding: 8px;

			.step-group {
				display: flex;
				align-items: center;

				.btn {
					width: 28px;
					height: 28px;
					border: 1px solid #CCCCCC;
					background: #FFFFFF;
					border-radius: 4px;
					display: flex;
					align-items: center;
					justify-content: center;
					font-size: 28px;
					color: #333;
					font-weight: 400;

					&:active {
						background-color: #f0f0f0;
					}
				}

				.val-box {
					width: 40px;
					text-align: center;
					font-size: 16px;
					font-weight: 500;
					color: #333;
				}

				.unit {
					font-size: 14px;
					color: #333;
					margin-left: 8px;
					font-weight: 500;
				}

				&.ml-group {
					margin-left: 30px; // 时与分之间的间距
				}
			}
		}
	}
</style>