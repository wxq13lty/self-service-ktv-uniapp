<script setup lang="ts">
	import dayjs from 'dayjs'
import { computed, onMounted, ref } from 'vue'

	const props = defineProps({
		// 传入格式建议: 'YYYY-MM-DD hh:mm'
		startTime: { type: String, default: '' },
		endTime: { type: String, default: '' }
	})

	const emits = defineEmits(['update:startTime', 'update:endTime'])

	// --- Picker 数据生成逻辑 (模拟日期+时间选择) ---
	// 这里为了简化，生成：[月-日, 时, 分] 三列
	const days = ref<string[]>([])
	const hours = Array.from({ length: 24 }, (_, i) => (i < 10 ? `0${i}` : `${i}`))
	const minutes = Array.from({ length: 60 }, (_, i) => (i < 10 ? `0${i}` : `${i}`))

	// 初始化最近30天的日期
	function initDays() {
		const arr = []
		const today = new Date()
		for (let i = 0; i < 30; i++) {
			const d = new Date(today.getTime() + i * 24 * 60 * 60 * 1000)
			const m = (d.getMonth() + 1).toString().padStart(2, '0')
			const day = d.getDate().toString().padStart(2, '0')
			arr.push(`${m}-${day}`)
		}
		days.value = arr
	}

	onMounted(() => {
		initDays()
		// 如果没有传入初始值，默认给当前时间
		if (!props.startTime) emits('update:startTime', getCurrentTimeStr())
		if (!props.endTime) emits('update:endTime', getCurrentTimeStr(1)) // 默认延后1小时
	})

	const dateTimeArray = computed(() => [hours, minutes])

	// 索引状态 (实际开发中需要根据 props.startTime 反算索引，这里简化默认为 [12,0])
	const startIndex = ref([12, 0])
	const endIndex = ref([13, 0])

	// --- 事件处理 ---

	function onColumnChange() {
		// 这里可以处理列滚动联动，当前不需要联动
	}

	function onStartChange(e: any) {
		const idxs = e.detail.value
		startIndex.value = idxs
		const dateStr = getStrFromIndexes(idxs)
		emits('update:startTime', dateStr)

		// 校验：如果结束时间小于开始时间，自动推后
		if (compareTime(dateStr, props.endTime) > 0) {
			uni.showToast({ title: '开始时间不能晚于结束时间', icon: 'none' })
			// 重置结束时间 = 开始时间 + 1小时 (可选策略)
			emits('update:endTime', dateStr)
		}
	}

	function onEndChange(e: any) {
		const idxs = e.detail.value
		const dateStr = getStrFromIndexes(idxs)

		// 核心校验逻辑：结束时间不能小于开始时间
		if (compareTime(props.startTime, dateStr) > 0) {
			uni.showToast({ title: '结束时间不能早于开始时间', icon: 'none' })
			// 不更新，或者重置回原来的值
			return
		}

		endIndex.value = idxs
		emits('update:endTime', dateStr)
	}

	// --- 工具函数 ---

	function getStrFromIndexes(idxs: number[]) {
		const h = hours[idxs[0]]
		const m = minutes[idxs[1]]
		return `${h}:${m}`
	}

	// 格式化显示：去掉年份，只显示 12-12 12:30
	function formatTime(fullTimeStr: string) {
		return fullTimeStr
	}

	// 简单的字符串时间比较 YYYY-MM-DD hh:mm
	function compareTime(t1: string, t2: string) {
		return new Date(t1).getTime() - new Date(t2).getTime()
	}

	function getCurrentTimeStr(addHour = 0) {
		return dayjs().add(addHour, 'hour').format('HH:mm')
	}
</script>

<template>
	<view class="date-range-wrap">
		<view class="range-row">
			<view class="range-col">
				<view class="label">开始时间</view>
				<picker mode="multiSelector" :range="dateTimeArray" :value="startIndex" @change="onStartChange"
					@columnchange="onColumnChange">
					<view class="picker-box">
						<text class="time-text">{{ formatTime(startTime) }}</text>
						<view class="edit-icon" />
					</view>
				</picker>
			</view>

			<view class="range-col">
				<view class="label">结束时间</view>
				<picker mode="multiSelector" :range="dateTimeArray" :value="endIndex" @change="onEndChange"
					@columnchange="onColumnChange">
					<view class="picker-box">
						<text class="time-text">{{ formatTime(endTime) }}</text>
						<view class="edit-icon" />
					</view>
				</picker>
			</view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
	.date-range-wrap {
		width: 100%;
	}

	.range-row {
		display: flex;
		justify-content: space-between;

		.range-col {
			width: 48%; // 左右各占一半不到

			.label {
				font-size: 14px;
				color: #666; // 稍微淡一点的灰色
				margin-bottom: 8px;
			}

			.picker-box {
				width: 100%;
				height: 40px;
				background: #F8F8F8; // 浅灰底
				border-radius: 6px;
				display: flex;
				align-items: center;
				justify-content: space-between;
				padding: 0 10px;
				box-sizing: border-box;

				.time-text {
					font-size: 16px;
					color: #FF9900; // 橙色文字
					font-weight: 500;
				}

				.edit-icon {
					width: 16px;
					height: 16px;
					background-image: url('https://img.js.design/assets/img/68fadeafcbf9ed22719d19bc.png#591d61af1694caf314d10798b6134fd4');
					background-size: contain;
					background-repeat: no-repeat;
					opacity: 0.8;
				}
			}
		}
	}
</style>