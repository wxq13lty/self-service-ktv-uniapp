<script setup lang="ts">
import type { AppAutomationRuleVO } from '@/api/types/automation'
import type { DeviceData } from '@/api/types/device'
import { computed, onMounted, ref } from 'vue'
import { addAutomationRule, deleteAutomationRule, getAutomationRuleList, updateAutomationRule } from '@/api/automation'
import { getDeviceList } from '@/api/device'
import ActionPopup from '@/components/merchantPortalWindow/ActionPopup.vue'
import Navbar from '@/components/navbar/navbar.vue'
import { useAppStore } from '@/stores/app'

// --- 数据 ---
const currentTab = ref(0)
const showAddPopup = ref(false)
const formData = ref({ period: '', action: 'open' })
const loading = ref(false)

// 周期选择数据（三级联动）
const periodOptions = ref([
  ['每天', '周一', '周二', '周三', '周四', '周五', '周六', '周日'],
  Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')),
  Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))
])
const periodIndex = ref([0, 12, 0]) // 默认选中：每天 12:00

// 周期映射：文本 -> executionDate 数组
const periodMap: Record<string, number[]> = {
  每天: [1, 2, 3, 4, 5, 6, 7], // 周一到周日
  周一: [1],
  周二: [2],
  周三: [3],
  周四: [4],
  周五: [5],
  周六: [6],
  周日: [7]
}

// 选中的时间显示
const selectedTimeText = computed(() => {
  const [periodIdx = 0, hourIdx = 12, minuteIdx = 0] = periodIndex.value
  const period = periodOptions.value[0]?.[periodIdx] || '--'
  const hour = periodOptions.value[1]?.[hourIdx] || '--'
  const minute = periodOptions.value[2]?.[minuteIdx] || '--'
  return `${period} ${hour}:${minute}`
})

// 规则列表（接口数据）
const rules = ref<AppAutomationRuleVO[]>([])
const page = ref(1)
const size = ref(10)
const total = ref(0)
const loadingMore = ref(false)

const hasMore = computed(() => rules.value.length < total.value)

// 模拟日志数据（日志接口待补充）
const logGroups = ref([
	{
		date: '2025年 10月17日',
		weekday: '星期一',
		logs: [
			{ status: 'fail', code: '设备编号', action: '关闭', time: '07:00', resultText: '执行失败' },
			{ status: 'success', code: 'LE123123', action: '打开', time: '07:00', resultText: '执行成功' },
			{ status: 'fail', code: 'LE123123', action: '打开', time: '07:00', resultText: '执行失败' }
		]
	}
])

// 设备列表（从接口获取）
const deviceList = ref<DeviceData[]>([])
const deviceLoading = ref(false)
const selectedDeviceId = ref<number | null>(null) // 选中的设备ID（单选）
const appStore = useAppStore()

// --- 方法 ---

/**
 * 获取自动化规则列表
 */
async function fetchRules(isLoadMore = false) {
	if (loading.value || loadingMore.value) return

	if (isLoadMore) {
		if (!hasMore.value) return
		loadingMore.value = true
	} else {
		loading.value = true
	}

	try {
		const res = await getAutomationRuleList({
			page: page.value,
			size: size.value
		})
		if (res.code === 0 && res.data) {
			const records = res.data.records || []
			total.value = res.data.total || 0
			rules.value = isLoadMore ? [...rules.value, ...records] : records
		}
	} catch (error) {
		console.error('获取规则列表失败:', error)
		uni.showToast({ title: isLoadMore ? '加载更多失败' : '获取数据失败', icon: 'none' })
		if (isLoadMore) {
			page.value -= 1
		}
	} finally {
		loading.value = false
		loadingMore.value = false
	}
}

function resetAndFetchRules() {
	page.value = 1
	total.value = 0
	rules.value = []
	fetchRules()
}

/**
 * 格式化执行周期显示
 * @param dates 周期数组，如 [1,2,3] 表示周一到周三
 * @returns 频率文本
 */
function formatExecutionDate(dates?: number[]): string {
	if (!dates || dates.length === 0) return '-'
	
	// 排序
	const sortedDates = [...dates].sort((a, b) => a - b)
	const dateSet = new Set(sortedDates)
	
	// 判断是否是每天（1-7都有）
	if (dateSet.size === 7) {
		return '每天'
	}
	
	// 判断是否是单个日期
	if (dateSet.size === 1) {
		const dayMap: Record<number, string> = {
			1: '周一',
			2: '周二',
			3: '周三',
			4: '周四',
			5: '周五',
			6: '周六',
			7: '周日'
		}
		const day = sortedDates[0]
		return day !== undefined ? (dayMap[day] || '-') : '-'
	}
	
	// 多个日期
	return '自定义'
}

/**
 * 操作类型转文本
 */
function getOperationText(type?: number) {
	// 1: 打开, 0: 关闭（根据业务定义调整）
	return type === 1 ? '打开' : '关闭'
}

/**
 * 操作类型转样式类名
 */
function getOperationClass(type?: number) {
	return type === 1 ? 'open' : 'close'
}

/**
 * 获取首个设备编号
 */
function getFirstDeviceCode(rule: AppAutomationRuleVO) {
	const firstDevice = rule.deviceInfoList?.[0]
	if (firstDevice) {
		return firstDevice.deviceSn || '-'
	}
	if (rule.deviceSn && rule.deviceSn.length > 0) {
		return rule.deviceSn[0]
	}
	return '-'
}

/**
 * 获取设备列表
 */
async function fetchDeviceList() {
	const storeId = appStore.merchantStoreId
	if (!storeId) {
		uni.showToast({ title: '请先选择门店', icon: 'none' })
		return
	}
	deviceLoading.value = true
	try {
		const res = await getDeviceList({
			storeId,
			page: 1,
			size: 100
		})
		const records = (res as any)?.data?.records
		if (res.code === 0 && Array.isArray(records)) {
			deviceList.value = records
		} else {
			deviceList.value = []
		}
	} catch (error) {
		console.error('获取设备列表失败:', error)
		uni.showToast({ title: '获取设备列表失败', icon: 'none' })
		deviceList.value = []
	} finally {
		deviceLoading.value = false
	}
}

/**
 * 打开添加规则弹窗
 */
function openAddRule() {
	// 重置表单数据
	formData.value = { period: '', action: 'open' }
	periodIndex.value = [0, 12, 0] // 重置为默认：每天 12:00
	selectedDeviceId.value = null // 重置设备选择
	// 加载设备列表
	fetchDeviceList()
	showAddPopup.value = true
}

/**
 * 处理周期选择器变化
 */
function onPeriodChange(e: { detail: { value: number[] } }) {
	periodIndex.value = e.detail.value
}

/**
 * 获取周期对应的 executionDate 数组
 * 每天: [1,2,3,4,5,6,7], 周一: [1], 周二: [2]...
 */
function getExecutionDate(): number[] {
	const [periodIdx = 0] = periodIndex.value
	const periodText = periodOptions.value[0]?.[periodIdx] || '每天'
	return periodMap[periodText] || [1, 2, 3, 4, 5, 6, 7]
}

/**
 * 获取执行时间字符串（HH:mm）
 */
function getOperationTime(): string {
	const [, hourIdx = 12, minuteIdx = 0] = periodIndex.value
	const hour = periodOptions.value[1]?.[hourIdx] || '12'
	const minute = periodOptions.value[2]?.[minuteIdx] || '00'
	return `${hour}:${minute}`
}

/**
 * 处理添加规则确认
 */
async function handleAddConfirm() {
	// 获取选中的设备
	if (!selectedDeviceId.value) {
		uni.showToast({ title: '请选择一个设备', icon: 'none' })
		return
	}
	const selectedDevice = deviceList.value.find(dev => dev.deviceId === selectedDeviceId.value)
	if (!selectedDevice) {
		uni.showToast({ title: '设备信息错误', icon: 'none' })
		return
	}

	// 组装提交数据
	const executionDate = getExecutionDate()
	const operationTime = getOperationTime()
	const submitData = {
		deviceSn: [selectedDevice.deviceSn || ''],
		executionDate,
		operationTime,
		operationType: formData.value.action === 'open' ? 1 : 0
	}

	// 提交接口
	uni.showLoading({ title: '添加中...' })
	try {
		const res = await addAutomationRule(submitData)
		uni.hideLoading()
		if (res.code === 0) {
			uni.showToast({ title: '添加成功', icon: 'success' })
			showAddPopup.value = false
			// 刷新规则列表
			resetAndFetchRules()
		} else {
			uni.showToast({ title: res.msg || '添加失败', icon: 'none' })
		}
	} catch (error) {
		uni.hideLoading()
		console.error('添加规则失败:', error)
		uni.showToast({ title: '添加失败', icon: 'none' })
	}
}

/**
 * 切换规则状态（开启/关闭）
 */
async function toggleRuleState(index: number) {
	const rule = rules.value[index]
	if (!rule || !rule.id) {
		uni.showToast({ title: '规则ID不存在', icon: 'none' })
		return
	}

	const newState = rule.state === 1 ? 0 : 1
	const stateText = newState === 1 ? '开启' : '关闭'

	uni.showLoading({ title: `${stateText}中...` })
	try {
		const res = await updateAutomationRule({
			id: rule.id,
			deviceSn: rule.deviceSn,
			executionDate: rule.executionDate,
			operationTime: rule.operationTime,
			operationType: rule.operationType,
			state: newState
		})
		uni.hideLoading()
		if (res.code === 0) {
			uni.showToast({ title: `${stateText}成功`, icon: 'success' })
			// 更新本地状态
			const currentRule = rules.value[index]
			if (currentRule) {
				currentRule.state = newState
			}
		} else {
			uni.showToast({ title: res.msg || `${stateText}失败`, icon: 'none' })
		}
	} catch (error) {
		uni.hideLoading()
		console.error('切换规则状态失败:', error)
		uni.showToast({ title: `${stateText}失败`, icon: 'none' })
	}
}

async function deleteRule(index: number) {
	const rule = rules.value[index]
	if (!rule || !rule.id) {
		uni.showToast({ title: '规则ID不存在', icon: 'none' })
		return
	}

	uni.showModal({
		title: '提示',
		content: '确定删除该规则吗？',
		success: async (res) => {
			if (res.confirm) {
				uni.showLoading({ title: '删除中...' })
				try {
					const result = await deleteAutomationRule(rule.id!)
					uni.hideLoading()
					if (result.code === 0) {
						uni.showToast({ title: '删除成功', icon: 'success' })
						// 刷新规则列表
						resetAndFetchRules()
					} else {
						uni.showToast({ title: result.msg || '删除失败', icon: 'none' })
					}
				} catch (error) {
					uni.hideLoading()
					console.error('删除规则失败:', error)
					uni.showToast({ title: '删除失败', icon: 'none' })
				}
			}
		}
	})
}

function handleScrollToLower() {
	if (currentTab.value !== 0 || loading.value || loadingMore.value || !hasMore.value) {
		return
	}
	page.value += 1
	fetchRules(true)
}

// --- 生命周期 ---
onMounted(() => {
	resetAndFetchRules()
})
</script>

<template>
	<!-- 自动化规则 -->
	<view class="page">
		<view class="fixed-header">
			<Navbar title="自动化规则" :back="true" />
			<view class="content-box header-box">
				<view class="header-section">
					<view class="tab-container">
						<view class="tab-item" :class="{ active: currentTab === 0 }" @click="currentTab = 0">
							自动化规则
						</view>
						<view class="tab-item" :class="{ active: currentTab === 1 }" @click="currentTab = 1">
							日志
						</view>
					</view>
					<view class="add-circle-btn" @click="openAddRule">
						<view class="plus-icon">+</view>
					</view>
				</view>
			</view>
		</view>

		<scroll-view scroll-y class="page-scroller" @scrolltolower="handleScrollToLower">
			<view class="content-box scroll-content">
				<!-- 规则列表 -->
				<view v-if="currentTab === 0" class="list-container">
					<view v-for="(item, index) in rules" :key="item.id" class="rule-card">
						<view class="card-top">
							<view class="time-info">
								<text class="freq">{{ formatExecutionDate(item.executionDate) }}</text>
								<text class="time">{{ item.operationTime || '--:--' }}</text>
							</view>
							<view class="delete-btn" @click.stop="deleteRule(index)" />
						</view>

						<view class="card-body">
							<view class="img-wrapper">
								<image
									class="dev-img"
									src="https://img.js.design/assets/img/647327676bd57be525ac8e80.png"
									mode="aspectFill"
								/>
								<view class="status-tag">{{ getOperationText(item.operationType) }}</view>
							</view>

							<view class="info-mid">
								<view class="code">{{ getFirstDeviceCode(item) }}</view>
								<view class="action-row">
									<text class="action-text" :class="getOperationClass(item.operationType)">
										{{ getOperationText(item.operationType) }}
									</text>
								</view>
							</view>

							<view class="info-right">
								<view class="next-run-box">
									<text class="label">下次执行</text>
									<text class="date">--</text>
								</view>
								<view
									class="custom-switch"
									:class="{ on: item.state === 1 }"
									@click.stop="toggleRuleState(index)"
								>
									<view class="switch-handle" />
								</view>
							</view>
						</view>
					</view>

					<view v-if="rules.length === 0 && !loading" class="empty-tip">暂无自动化规则</view>
				</view>

				<!-- 日志列表 -->
				<view v-if="currentTab === 1" class="list-container">
					<view v-for="(group, gIdx) in logGroups" :key="gIdx">
						<view class="log-date-header">
							<view class="date-highlight">
								<text class="date-text">{{ group.date }}</text>
								<view class="highlight-bar" />
							</view>
							<text class="weekday">{{ group.weekday }}</text>
						</view>

						<view
							v-for="(log, lIdx) in group.logs"
							:key="lIdx"
							class="log-card"
							:class="{ 'yellow-bg': log.status === 'success', 'gray-bg': log.status !== 'success' }"
						>
							<view class="status-bar" :class="log.status === 'success' ? 'bar-orange' : 'bar-gray'" />

							<view class="log-content">
								<view class="col-info">
									<text>{{ log.code }} | {{ log.action }}</text>
								</view>
								<view class="col-time">
									<text>{{ log.time }}</text>
								</view>
								<view class="col-result">
									<text>{{ log.resultText }}</text>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
		</scroll-view>

		<ActionPopup
			v-model:visible="showAddPopup"
			title="新增规则"
			confirm-text="确定"
			cancel-text="取消"
			@confirm="handleAddConfirm"
		>
			<view class="form-container">
				<view class="form-item">
					<text class="label">执行时间</text>
					<picker
						mode="multiSelector"
						:range="periodOptions"
						:value="periodIndex"
						@change="onPeriodChange"
					>
						<view class="picker-box">
							<text class="picker-text">{{ selectedTimeText }}</text>
							<view class="picker-arrow" />
						</view>
					</picker>
				</view>

				<view class="form-item">
					<text class="label">动作</text>
					<view class="radio-group">
						<view class="radio-item" @click="formData.action = 'open'">
							<view class="radio-circle" :class="{ active: formData.action === 'open' }" />
							<text>打开</text>
						</view>
						<view class="radio-item" @click="formData.action = 'close'">
							<view class="radio-circle" :class="{ active: formData.action === 'close' }" />
							<text>关闭</text>
						</view>
					</view>
				</view>

				<view class="form-item">
					<text class="label">选择设备</text>
					<view v-if="deviceLoading" class="device-loading">加载中...</view>
					<view v-else-if="deviceList.length === 0" class="device-empty">暂无设备</view>
					<view v-else class="device-check-list">
						<view
							v-for="(dev, idx) in deviceList"
							:key="dev.deviceId || idx"
							class="check-row"
							:class="{ selected: selectedDeviceId === dev.deviceId }"
							@click="selectedDeviceId = dev.deviceId || null"
						>
							<view class="dev-info">
								<view class="img-box">
									<!-- <view class="type-badge">设备</view> -->
								</view>
								<view class="text-box">
									<text class="code">{{ dev.deviceSn || '--' }}</text>
									<text class="name">{{ dev.deviceName || '未命名设备' }}</text>
								</view>
							</view>
							<view class="radio-circle" :class="{ checked: selectedDeviceId === dev.deviceId }" />
						</view>
					</view>
				</view>
			</view>
		</ActionPopup>
	</view>
</template>

<style lang="scss">
/* 页面背景 */
page {
	height: 100%;
	overflow: hidden;
}

.page {
	height: 100vh;
	display: flex;
	flex-direction: column;
	background: #F5F5F5;
	overflow: hidden;
}

.placeholder-text {
	color: #999;
}

.empty-tip {
	text-align: center;
	padding: 40px 0;
	color: #999;
	font-size: 14px;
}
</style>

<style lang="scss" scoped>
.fixed-header {
	flex-shrink: 0;
	background: #F5F5F5;
	z-index: 10;
}

.page-scroller {
	flex: 1;
	height: 0;
	background: #F5F5F5;
}

.content-box {
	padding: 12px;
	box-sizing: border-box;

	.rule-list {
		box-sizing: border-box;
		padding: 10px 0;
		/* 调整列表间距 */
	}
}

.header-box {
	padding-top: 0;
	padding-bottom: 0;
}

.scroll-content {
	padding-top: 12px;
	padding-bottom: calc(12px + env(safe-area-inset-bottom));
}

.header-section {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 8px;
	margin-bottom: 8px;
	height: 36px;

	.tab-container {
		display: flex;
		align-items: center;
		height: 36px;
		background: rgba(255, 253, 240, 1);
		border: 1px solid $uni-color-yellow;
		border-radius: 64px;
		padding: 3px 7px;
		box-sizing: border-box;

		.tab-item {
			height: 28px;
			line-height: 28px;
			padding: 0 16px;
			border-radius: 64px;
			font-size: 12px;
			font-weight: 500;
			color: rgba(0, 0, 0, 1);
			transition: all 0.3s;

			&.active {
				background: $uni-color-yellow;
				font-weight: 700;
			}
		}
	}

	.add-circle-btn {
		width: 20px;
		height: 20px;
		border: 2px solid rgba(51, 51, 51, 1);
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;

		.plus-icon {
			font-size: 16px;
			font-weight: 700;
			line-height: 1;
			margin-top: -2px;
		}
	}
}

/*  自动化规则列表卡片 --- */
.list-container {
	display: flex;
	flex-direction: column;
	gap: 10px;
}

.rule-card {
	height: 90px;
	background: #FFFFFF;
	border-radius: 8px;
	padding: 7px;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	justify-content: space-between;

	.card-top {
		display: flex;
		justify-content: space-between;
		align-items: center;
		height: 17px;

		.time-info {
			font-size: 16px;
			color: rgba(56, 56, 56, 1);

			.time {
				font-weight: 700;
				margin-left: 10px;
			}
		}

		.delete-btn {
			width: 18px;
			height: 18px;
			background: url('https://img.js.design/assets/img/68fb3d18bad414f8197a7f45.png#2d4a7860a93203106881aa6fb7369b10') no-repeat center / contain;
		}
	}

	.card-body {
		display: flex;
		align-items: center;
		flex: 1;
		margin-top: 5px;

		.img-wrapper {
			width: 50px;
			height: 50px;
			border-radius: 8px;
			position: relative;
			overflow: hidden;
			flex-shrink: 0;

			.dev-img {
				width: 100%;
				height: 100%;
				background: #EEE;
			}

			.status-tag {
				position: absolute;
				top: 0;
				right: 0;
				width: 35px;
				height: 15px;
				background: rgba(175, 224, 92, 1);
				border-radius: 0px 8px 0px 8px;
				font-size: 8px;
				display: flex;
				align-items: center;
				justify-content: center;
				color: #000;
			}
		}

		.info-mid {
			flex: 1;
			margin-left: 17px;
			display: flex;
			flex-direction: column;
			justify-content: center;

			.code {
				font-size: 14px;
				font-weight: 700;
				color: #333;
				margin-bottom: 4px;
			}

			.action-text {
				font-size: 14px;
				font-weight: 700;
				line-height: 17px;

				&.close,
				&.open {
					color: #FF8D1A;
				}
			}
		}

		.info-right {
			display: flex;
			align-items: center;
			gap: 10px;

			.next-run-box {
				text-align: right;
				display: flex;
				flex-direction: column;

				.label {
					font-size: 12px;
					color: #999;
				}

				.date {
					font-size: 12px;
					color: #333;
				}
			}

			.custom-switch {
				width: 44px;
				height: 22px;
				background: #D9D9D9;
				border-radius: 54px;
				position: relative;
				transition: all 0.3s;

				.switch-handle {
					position: absolute;
					top: 2px;
					left: 2px;
					width: 18px;
					height: 18px;
					background: #FFF;
					border-radius: 50%;
					transition: left 0.3s;
				}

				&.on {
					background: #43CF7C;

					.switch-handle {
						left: 24px;
					}
				}
			}
		}
	}
}

/* --- 3. 日志列表样式 (保持不变) --- */
.log-date-header {
	display: flex;
	justify-content: space-between;
	align-items: flex-end;
	margin-top: 15px;
	margin-bottom: 10px;

	.date-highlight {
		position: relative;

		.date-text {
			font-size: 17px;
			font-weight: 600;
			color: #000;
			position: relative;
			z-index: 2;
		}

		.highlight-bar {
			position: absolute;
			bottom: 1px;
			left: 0;
			width: 100%;
			height: 10px;
			background: linear-gradient(270deg, rgba(255, 235, 59, 1) 0%, rgba(255, 235, 59, 0) 100%);
			border-radius: 20px;
			z-index: 1;
		}
	}

	.weekday {
		font-size: 14px;
		font-weight: 600;
		color: rgba(128, 128, 128, 1);
	}
}

.log-card {
	height: 50px;
	border-radius: 9px;
	padding: 7px 12px;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	margin-bottom: 8px;

	&.gray-bg {
		background: rgba(229, 229, 229, 1);
	}

	&.yellow-bg {
		background: rgba(255, 235, 59, 1);
	}

	.status-bar {
		width: 3px;
		height: 35px;
		border-radius: 4px;
		margin-right: 11px;

		&.bar-gray {
			background: linear-gradient(180deg, rgba(56, 56, 56, 1) 0%, rgba(166, 166, 166, 1) 45%, rgba(181, 240, 127, 1) 100%, rgba(247, 247, 247, 1) 100%);
		}

		&.bar-orange {
			background: linear-gradient(180deg, rgba(233, 96, 13, 1) 0%, rgba(243, 146, 44, 1) 45%, rgba(255, 206, 80, 1) 100%);
		}
	}

	.log-content {
		flex: 1;
		display: flex;
		justify-content: space-between;
		align-items: center;
		font-size: 14px;
		color: rgba(56, 56, 56, 1);

		.col-info {
			width: 40%;
		}

		.col-time {
			width: 20%;
			text-align: center;
			color: #666;
		}

		.col-result {
			width: 30%;
			text-align: right;
			color: #666;
		}
	}
}

/* --- 4. 弹窗样式 (新增规则弹窗核心修改) --- */
.form-container {
	padding: 0;
	/* 修改点1：Form容器不需要padding，由ActionPopup控制 */

	.form-item {
		/* 修改点2：卡片样式核心代码 */
		background: #FFFFFF;
		border-radius: 8px;
		/* 圆角 */
		padding: 12px 15px;
		/* 卡片内边距 */
		margin-bottom: 12px;
		/* 卡片间距 */

		.label {
			font-size: 14px;
			font-weight: 700;
			color: #333;
			margin-bottom: 12px;
			display: block;
		}

		/* 时间选择器 */
		.picker-box {
			display: flex;
			align-items: center;
			justify-content: space-between;
			height: 40px;
			background: #F5F5F5;
			border-radius: 6px;
			padding: 0 12px;

			.picker-text {
				font-size: 14px;
				color: #333;
			}

			.picker-arrow {
				width: 0;
				height: 0;
				border-left: 5px solid transparent;
				border-right: 5px solid transparent;
				border-top: 5px solid #999;
			}
		}

		/* 日期时间选择器包裹层（已弃用，保留兼容） */
		.datetime-picker-wrapper {
			min-height: 40px;
			background: #F5F5F5;
			border-radius: 4px;
		}

		/* uni-datetime-picker 样式调整（实际 class 名来自组件源码） */
		:deep(.uni-date) {
			width: 100% !important;
		}

		:deep(.uni-date-editor--x) {
			background: transparent !important;
		}

		:deep(.uni-date-x) {
			background: transparent !important;
			height: 40px;
		}

		:deep(.uni-date__x-input) {
			height: 40px !important;
			line-height: 40px !important;
			font-size: 14px !important;
			color: #333 !important;
		}

		:deep(.uni-date-x--border) {
			border: none !important;
		}

		/* 单选按钮组样式 */
		.radio-group {
			display: flex;
			gap: 40px;
			/* 两个选项之间的间距 */
			justify-content: flex-end;
			/* 靠右对齐，或者去掉这行靠左 */
			padding: 5px 0;

			.radio-item {
				display: flex;
				align-items: center;
				font-size: 14px;
				color: #666;

				.radio-circle {
					width: 18px;
					height: 18px;
					border: 1px solid #CCC;
					border-radius: 50%;
					margin-right: 8px;
					position: relative;
					box-sizing: border-box;

					&.active {
						border-color: #FDF100;

						/* 选中状态 */
						&::after {
							content: '';
							position: absolute;
							top: 50%;
							left: 50%;
							transform: translate(-50%, -50%);
							width: 10px;
							height: 10px;
							background: #FDF100;
							border-radius: 50%;
						}
					}
				}
			}
		}

		/* 设备加载状态 */
		.device-loading,
		.device-empty {
			text-align: center;
			padding: 20px;
			font-size: 14px;
			color: #999;
			background: #F5F5F5;
			border-radius: 8px;
		}

		/* 设备列表样式 */
		.device-check-list {
			/* 修改点3：列表容器背景设为灰色，模拟图中的效果 */
			background: #F5F5F5;
			border-radius: 8px;
			padding: 10px;
			max-height: 200px;
			overflow-y: auto;

			.check-row {
				background: #FFF;
				border-radius: 6px;
				padding: 10px;
				display: flex;
				align-items: center;
				justify-content: space-between;
				margin-bottom: 8px;

				&:last-child {
					margin-bottom: 0;
				}

				.dev-info {
					display: flex;
					align-items: center;

					.img-box {
						width: 40px;
						height: 40px;
						background: #CCC;
						border-radius: 4px;
						position: relative;
						margin-right: 10px;

						.type-badge {
							position: absolute;
							bottom: 0;
							left: 0;
							width: 100%;
							background: rgba(0, 0, 0, 0.5);
							color: #FFF;
							font-size: 9px;
							text-align: center;
							line-height: 12px;
							border-radius: 0 0 4px 4px;
						}
					}

					.text-box {
						display: flex;
						flex-direction: column;

						.code {
							font-size: 13px;
							font-weight: 700;
							color: #333;
							margin-bottom: 2px;
						}

						.name {
							font-size: 11px;
							color: #999;
						}
					}
				}

				/* 单选按钮 */
				.radio-circle {
					width: 18px;
					height: 18px;
					border: 1px solid #CCC;
					border-radius: 50%;
					position: relative;

					&.checked {
						border-color: #FDF100;

						&::after {
							content: '';
							position: absolute;
							top: 50%;
							left: 50%;
							transform: translate(-50%, -50%);
							width: 10px;
							height: 10px;
							background: #FDF100;
							border-radius: 50%;
						}
					}
				}
			}
		}
	}
}
</style>