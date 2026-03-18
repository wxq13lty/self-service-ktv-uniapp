<script setup lang="ts">
import { reactive } from 'vue'

// 接收外部传入的时间，也可以设为 v-model
defineProps({
	startTime: { type: String, default: '12-12 12:30' },
	endTime: { type: String, default: '12-12 14:00' }
})

const duration = reactive({ hours: 1, minutes: 30 })

function updateDuration(type: 'h' | 'm', val: number) {
	if (type === 'h') {
		const res = duration.hours + val
		if (res >= 0) duration.hours = res
	} else {
		const res = duration.minutes + val
		if (res >= 0) duration.minutes = res
		if (duration.minutes >= 60) {
			duration.hours += 1
			duration.minutes -= 60
		}
	}
	// 这里可以 emit 事件通知父组件时间变了
}
</script>

<template>
	<!-- 时间修改组件 -->
	<view class="time-selector-wrap">
		<view class="time-row">
			<view class="time-col">
				<view class="label">开始时间</view>
				<view class="time-input-box">
					<text class="time-val">{{ startTime }}</text>
					<view class="edit-icon" />
				</view>
			</view>
			<view class="time-col">
				<view class="label">结束时间</view>
				<view class="time-input-box">
					<text class="time-val">{{ endTime }}</text>
					<view class="edit-icon" />
				</view>
			</view>
		</view>

		<view class="quick-edit-row">
			<view class="label">快捷修改</view>
			<view class="edit-controls">
				<view class="control-box">
					<image class="ctrl-icon" src="/static/image/merchantPortal/commencement/dec.png"
						@click="updateDuration('h', -1)" />
					<text class="num-text">{{ duration.hours }}</text>
					<view class="unit-text">时</view>
					<image class="ctrl-icon" src="/static/image/merchantPortal/commencement/add.png"
						@click="updateDuration('h', 1)" />
				</view>
				<view class="control-box ml-12">
					<image class="ctrl-icon" src="/static/image/merchantPortal/commencement/dec.png"
						@click="updateDuration('m', -30)" />
					<text class="num-text">{{ duration.minutes }}</text>
					<view class="unit-text">分</view>
					<image class="ctrl-icon" src="/static/image/merchantPortal/commencement/add.png"
						@click="updateDuration('m', 30)" />
				</view>
			</view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
.time-selector-wrap {
	width: 100%;
}

.label {
	font-size: 14px;
	font-weight: 500;
	color: #000;
	margin-bottom: 8px;
}

.time-row {
	display: flex;
	justify-content: space-between;
	margin-bottom: 12px;

	.time-col {
		width: 48%;

		.time-input-box {
			width: 100%;
			height: 39px;
			background: #F5F5F5;
			border-radius: 8px;
			padding: 0 6px;
			box-sizing: border-box;
			display: flex;
			align-items: center;
			justify-content: space-between;

			.time-val {
				font-size: 16px; // 稍微调小一点适应弹窗
				font-weight: 400;
				color: #FF8D1A;
			}

			.edit-icon {
				width: 21px;
				height: 21px;
				background-image: url('https://img.js.design/assets/img/68fadeafcbf9ed22719d19bc.png#591d61af1694caf314d10798b6134fd4');
				background-size: cover;
			}
		}
	}
}

.quick-edit-row {
	margin-bottom: 12px;

	.edit-controls {
		display: flex;
		align-items: center;

		.control-box {
			display: flex;
			align-items: center;
			background: #F5F5F5;
			border-radius: 8px;
			height: 39px;
			padding: 0 7px;
			flex: 1;
			justify-content: space-between;

			.ctrl-icon {
				width: 20px;
				height: 20px;
			}

			.num-text {
				font-size: 14px;
				color: #232323;
				text-align: center;
			}

			.unit-text {
				font-size: 14px;
				color: #232323;
			}
		}

		.ml-12 {
			margin-left: 12px;
		}
	}
}
</style>