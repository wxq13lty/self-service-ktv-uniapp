<script setup lang="ts">
import type { TTLockDevice, TTLockResult } from '@/utils/ttlock'
import { onMounted, ref } from 'vue'
import { getDeviceDetail } from '@/api/device'
import {
	addICCard,
	checkBluetoothPermission,
	clearPassageMode,
	getAdminPasscode,
	getAutomaticLockingPeriod,
	initTTLock,
	lock,
	modifyAdminPasscode,
	resetLock,
	setAutomaticLockingPeriod,
	setLockTime,
	stopAllOperations,
	unlock
} from '@/utils/ttlock'
import SetPasscodePopup from './SetPasscodePopup.vue'

const props = defineProps({
	device: { type: Object, required: true }
})
const emits = defineEmits(['action'])

const isOperating = ref(false)
const showSetPasscodePopup = ref(false)

onMounted(() => {
	initTTLock()
})

function emitAction(actionName: string) {
	emits('action', { type: props.device.type, action: actionName })
}

// function handlePendingFeature(featureName: string) {
// 	uni.showToast({ title: `暂未实现：${featureName}`, icon: 'none' })
// }

function handleAddICCard() {
	const now = Date.now()
	const oneYearLater = now + 365 * 24 * 60 * 60 * 1000

	runLockFeatureAction(
		'正在添加卡片...',
		({ lockData }) => addICCard(
			lockData,
			now,
			oneYearLater,
			(stepResult) => {
				const stepType = Number(stepResult?.type)
				if (stepType === 2) {
					uni.showLoading({ title: '请刷卡', mask: true })
				} else if (stepType === 3) {
					uni.showLoading({ title: '正在写入卡片...', mask: true })
				}
			}
		),
		(result) => {
			const cardNum = (result?.data as any)?.cardNum
			uni.showModal({
				title: '添加卡片成功',
				content: cardNum ? `卡号：${cardNum}` : '卡片已添加成功。',
				showCancel: false
			})
		},
		(message, _code) => {
			uni.showModal({
				title: '添加卡片失败',
				content: `原因：${message}\n建议：请靠近门锁并按提示刷卡后重试`,
				showCancel: false
			})
		}
	)
}

function showLockOperationFailure(actionLabel: '开锁' | '关锁', errorMsg?: string, errorCode?: number) {
	const detail = errorMsg || '未知错误'
	let hint = '请确认手机蓝牙已开启，且与门锁距离较近后重试。'

	if (detail.includes('permission') || detail.includes('授权')) {
		hint = '请先在微信中授予蓝牙权限。'
	} else if (detail.includes('timeout') || detail.includes('超时')) {
		hint = '连接超时，请靠近门锁后重试。'
	} else if (detail.includes('lockData') || detail.includes('钥匙') || detail.includes('密钥')) {
		hint = '锁数据可能无效，请检查当前设备绑定信息。'
	} else if (detail.includes('bluetooth') || detail.includes('蓝牙')) {
		hint = '蓝牙可能未开启或不可用，请检查手机蓝牙状态。'
	}

	uni.showModal({
		title: `${actionLabel}失败`,
		content: `原因：${detail}${errorCode !== undefined ? ` (code: ${errorCode})` : ''}\n建议：${hint}`,
		showCancel: false
	})
}

const minusBtnImg = 'https://img.js.design/assets/img/68ec90d6d56431f9d6569ddc.png#3a067ab5a36196e082203a20c9689040'
const plusBtnImg = 'https://img.js.design/assets/img/68ec903b3f22157da675ddab.png#c9885a3d3f4247829a0d9bfc4cbd2cd3'

function normalizeMac(value: unknown): string {
	if (typeof value !== 'string') return ''
	return value.trim().toLowerCase()
}

function safeHideLoading() {
	try {
		uni.hideLoading()
	} catch { }
}

function resolveDeviceId(): number | null {
	const sourceDevice = props.device as Record<string, any>
	const rawDevice = sourceDevice?.rawDevice as Record<string, any> | undefined
	const deviceIdRaw = sourceDevice?.deviceId ?? rawDevice?.deviceId
	const deviceId = Number(deviceIdRaw)

	return Number.isFinite(deviceId) && deviceId > 0 ? deviceId : null
}

/**
 * 从详情接口获取设备数据，解析出目标设备信息和锁授权数据
 * deviceData 结构: { lockMac, lockName, lockVersion, lockData, aesKeyStr, ... }
 */
async function resolveDeviceContext(): Promise<{ targetDevice: TTLockDevice, lockData: Record<string, any> }> {
	const deviceId = resolveDeviceId()
	if (!deviceId) {
		throw new Error('设备ID无效，无法获取门锁数据')
	}

	const res = await getDeviceDetail(deviceId)
	const detail = (res as any)?.data
	if (!detail || typeof detail !== 'object') {
		throw new Error('获取设备详情失败')
	}

	// 解析 deviceData：可能是 JSON 字符串或已解析的对象
	const raw = (detail as Record<string, any>).deviceData
	let deviceData: Record<string, any>
	if (typeof raw === 'string') {
		try {
			deviceData = JSON.parse(raw)
		} catch {
			// lockVersion 等字段可能存在双重转义（\\" → \"），尝试修复后重新解析
			try {
				deviceData = JSON.parse(raw.replace(/\\\\"/g, '\\"'))
			} catch {
				throw new Error('门锁数据格式异常，无法解析')
			}
		}
	} else if (raw && typeof raw === 'object') {
		deviceData = raw as Record<string, any>
	} else {
		throw new Error('设备详情中缺少门锁数据')
	}

	const mac = normalizeMac(deviceData.lockMac)
	if (!mac) {
		throw new Error('未找到门锁蓝牙地址')
	}

	if (!deviceData.lockData) {
		throw new Error('无法获取锁授权数据，请检查设备绑定状态')
	}

	return {
		targetDevice: {
			lockMac: mac,
			lockName: String(deviceData.lockName || (detail as Record<string, any>).deviceName || '未知门锁'),
			lockVersion: deviceData.lockVersion
		},
		lockData: deviceData
	}
}

function toErrorDetail(error: unknown): { message: string, code?: number } {
	if (!error) return { message: '未知错误' }
	if (typeof error === 'string') return { message: error }
	if (error instanceof Error) return { message: error.message }

	const maybeObj = error as Record<string, any>
	return {
		message: String(maybeObj.errorMsg || maybeObj.message || '未知错误'),
		code: typeof maybeObj.errorCode === 'number' ? maybeObj.errorCode : undefined
	}
}

async function runLockFeatureAction(
	loadingTitle: string,
	action: (context: { targetDevice: TTLockDevice, lockData: Record<string, any> }) => Promise<TTLockResult>,
	onSuccess: (result: TTLockResult) => void,
	onFailure?: (message: string, code?: number) => void
) {
	if (isOperating.value) {
		uni.showToast({ title: '操作进行中，请稍候', icon: 'none' })
		return
	}

	isOperating.value = true
	uni.showLoading({ title: loadingTitle, mask: true })

	try {
		const hasPermission = await checkBluetoothPermission()
		if (!hasPermission) {
			throw new Error('蓝牙权限未授权')
		}

		const { targetDevice, lockData } = await resolveDeviceContext()
		const result = await action({ targetDevice, lockData })

		if (!result?.success) {
			const err = new Error(result?.errorMsg || '操作失败')
			;(err as any).errorCode = result?.errorCode
			throw err
		}

		safeHideLoading()
		onSuccess(result)
	} catch (error) {
		safeHideLoading()
		const detail = toErrorDetail(error)
		if (onFailure) {
			onFailure(detail.message, detail.code)
		} else {
			uni.showToast({ title: detail.message, icon: 'none' })
		}
	} finally {
		isOperating.value = false
		try {
			stopAllOperations()
		} catch (error) {
			console.warn('[DeviceControlPanel] 结束蓝牙操作失败:', error)
		}
	}
}

function handleUnlock() {
	runLockFeatureAction(
		'正在开锁...',
		({ targetDevice, lockData }) => unlock(targetDevice, lockData),
		() => {
			uni.showToast({ title: '开锁成功', icon: 'success' })
		},
		(message, code) => showLockOperationFailure('开锁', message, code)
	)
}

function handleLock() {
	runLockFeatureAction(
		'正在关锁...',
		({ targetDevice, lockData }) => lock(targetDevice, lockData),
		() => {
			uni.showToast({ title: '关锁成功', icon: 'success' })
		},
		(message, code) => showLockOperationFailure('关锁', message, code)
	)
}

function handleDataCalibrate() {
	runLockFeatureAction(
		'正在校准...',
		({ lockData }) => setLockTime(lockData),
		() => {
			uni.showToast({ title: '时间校准成功', icon: 'success' })
		}
	)
}

function handleKeepOpen() {
	runLockFeatureAction(
		'正在设置常开...',
		({ lockData }) => setAutomaticLockingPeriod(lockData, 0),
		async (_result) => {
			uni.showToast({ title: '已设置锁常开', icon: 'success' })

			// 延迟 1 秒后查询配置，确认是否生效
			setTimeout(async () => {
				try {
					const { lockData } = await resolveDeviceContext()
					const autoLockResult = await getAutomaticLockingPeriod(lockData)
					if (autoLockResult.success) {
						const autoLockInfo = (autoLockResult.data as any)?.autoLockInfo
						console.log('[智能门锁] 设置后自动闭锁:', {
							enable: autoLockInfo?.enable,
							autoLockTime: autoLockInfo?.autoLockTime
						})
					}
				} catch (e) {
					console.warn('[智能门锁] 查询设置结果失败:', e)
				}
			}, 1000)
		},
		(message, _code) => {
			uni.showModal({
				title: '设置失败',
				content: `原因：${message}\n建议：请靠近门锁后重试`,
				showCancel: false
			})
		}
	)
}

function handleAutoClose() {
	const autoLockSeconds = 10

	runLockFeatureAction(
		'正在设置自动关...',
		async ({ lockData }) => {
			// 先设置自动闭锁时间
			const result = await setAutomaticLockingPeriod(lockData, autoLockSeconds)
			if (!result.success) return result

			// 成功后再清空常开模式（避免中间状态）
			await clearPassageMode(lockData)
			return { success: true }
		},
		async (_result) => {
			uni.showToast({ title: `已设置自动关锁：${autoLockSeconds}秒`, icon: 'success' })

			// 延迟 1 秒后查询配置，确认是否生效
			setTimeout(async () => {
				try {
					const { lockData } = await resolveDeviceContext()
					const configResult = await getAutomaticLockingPeriod(lockData)
					if (configResult.success) {
						const autoLockInfo = (configResult.data as any)?.autoLockInfo
						console.log('[智能门锁] 设置后自动闭锁配置:', {
							autoLockTime: autoLockInfo?.autoLockTime,
							enable: autoLockInfo?.enable,
							min: autoLockInfo?.minAutoLockTime,
							max: autoLockInfo?.maxAutoLockTime
						})
						// 如果设置未生效，提示用户
						if (autoLockInfo?.autoLockTime !== autoLockSeconds) {
							uni.showModal({
								title: '设置异常',
								content: `设置 ${autoLockSeconds} 秒未生效，当前为 ${autoLockInfo?.autoLockTime} 秒，请重试`,
								showCancel: false
							})
						}
					}
				} catch (e) {
					console.warn('[智能门锁] 查询设置结果失败:', e)
				}
			}, 1000)
		},
		(message, _code) => {
			uni.showModal({
				title: '设置失败',
				content: `原因：${message}\n建议：请靠近门锁后重试`,
				showCancel: false
			})
		}
	)
}

function handleResetLock() {
	uni.showModal({
		title: '恢复出厂',
		content: '恢复出厂会将智能门锁重置到可初始化状态，是否继续？',
		success: ({ confirm }) => {
			if (!confirm) {
				return
			}

			runLockFeatureAction(
				'正在恢复出厂...',
				({ lockData }) => resetLock(lockData),
				() => {
					uni.showModal({
						title: '恢复出厂成功',
						content: '智能门锁已恢复到可初始化状态。',
						showCancel: false
					})
				},
				(message, _code) => {
					uni.showModal({
						title: '恢复出厂失败',
						content: `原因：${message}\n建议：请靠近门锁后重试`,
						showCancel: false
					})
				}
			)
		}
	})
}

function handleQueryPwd() {
	runLockFeatureAction(
		'正在查询密码...',
		async ({ lockData }) => {
			console.log('[智能门锁] 开始查询管理员密码')
			const adminResult = await getAdminPasscode(lockData).catch((error) => {
				return {
					success: false,
					errorMsg: toErrorDetail(error).message
				} as TTLockResult
			})
			console.log('[智能门锁] 查询管理员密码原始结果:', adminResult)

			const adminError = !adminResult?.success ? adminResult?.errorMsg || '查询管理员密码失败' : ''
			const adminPasscode = typeof (adminResult?.data as any)?.passcode === 'string'
				? (adminResult?.data as any).passcode.trim()
				: ''

			return {
				success: true,
				data: {
					adminPasscode,
					adminError
				}
			} as TTLockResult
		},
		(result) => {
			const data = (result?.data || {}) as {
				adminPasscode?: string
				adminError?: string
			}
			const adminPasscode = data.adminPasscode || ''
			const lines = [adminPasscode || '没有管理员密码'] as string[]

			if (data.adminError) {
				lines.push('')
				lines.push(`调试信息：管理员密码接口=${data.adminError}`)
			}

			uni.showModal({
				title: '查询密码',
				content: lines.join('\n'),
				showCancel: false
			})
		}
	)
}

/**
 * 打开设置密码弹窗
 */
function handleSetPasscode() {
	showSetPasscodePopup.value = true
}

/**
 * 确认设置密码
 */
function onSetPasscodeConfirm(passcode: string) {
	runLockFeatureAction(
		'正在设置密码...',
		async ({ lockData }) => modifyAdminPasscode(lockData, passcode),
		(_result) => {
			uni.showToast({ title: '密码设置成功', icon: 'success' })
		},
		(message, _code) => {
			uni.showModal({
				title: '设置失败',
				content: `原因：${message}\n建议：请靠近门锁后重试`,
				showCancel: false
			})
		}
	)
}
</script>

<template>
	<view class="control-panel" @touchmove.stop.prevent="true">
		<view v-if="device.type === '智能门锁'" class="smart-lock-grid">
			<view class="grid-btn yellow" :class="{ disabled: isOperating }" @click="handleDataCalibrate">数据校准</view>
			<view class="grid-btn yellow" :class="{ disabled: isOperating }" @click="handleKeepOpen">锁常开</view>
			<view class="grid-btn yellow" :class="{ disabled: isOperating }" @click="handleAutoClose">锁自动关</view>

			<view class="grid-btn orange" :class="{ disabled: isOperating }" @click="handleQueryPwd">查询密码</view>
			<view class="grid-btn orange" :class="{ disabled: isOperating }" @click="handleSetPasscode">设置密码</view>
			<view class="grid-btn orange" :class="{ disabled: isOperating }" @click="handleResetLock">恢复出厂</view>

			<view class="grid-btn dark-orange" :class="{ disabled: isOperating }" @click="handleAddICCard">添加卡片</view>
			<view class="grid-btn dark-orange" :class="{ disabled: isOperating }" @click="handleUnlock">
				{{ isOperating ? '操作中...' : '蓝牙开锁' }}
			</view>
			<view class="grid-btn dark-orange" :class="{ disabled: isOperating }" @click="handleLock">
				{{ isOperating ? '操作中...' : '蓝牙关锁' }}
			</view>
		</view>

		<view v-if="device.type === '智能云喇叭'" class="speaker-row">
			<view class="action-btn yellow" @click="emitAction('testBroadcast')">测试播报</view>
			<view class="action-btn yellow" @click="emitAction('airLearn')">空调学习</view>
			<view class="action-btn yellow" @click="emitAction('airControl')">空调控制</view>
		</view>

		<view v-if="device.type === '摄像头'" class="camera-box">
			<view class="action-btn block-btn yellow" @click="emitAction('viewMonitor')">查看</view>
		</view>

		<!-- 空调控制面板 -->
		<view v-if="device.type === '空调' || device.type === '空开'" class="ac-box">
			<view class="temp-control-bar">
				<view class="icon-btn minus" @click="emitAction('tempDown')">
					<image :src="minusBtnImg" mode="widthFix" />
				</view>
				<view class="temp-display">
					<text class="val">26℃</text>
					<text class="label">空调温度</text>
				</view>
				<view class="icon-btn plus" @click="emitAction('tempUp')">
					<image :src="plusBtnImg" mode="widthFix" />
				</view>
			</view>

			<view class="control-card">
				<view class="card-title">风速</view>
				<view class="card-content">
					<view class="pill-btn gray" @click="emitAction('windSpeedLow')">低风速</view>
					<view class="pill-btn gray" @click="emitAction('windSpeedMid')">中风速</view>
					<view class="pill-btn gray" @click="emitAction('windSpeedHigh')">高风速</view>
					<view class="pill-btn yellow active" @click="emitAction('windSpeedAuto')">自动</view>
				</view>
			</view>

			<view class="control-card">
				<view class="card-content mode-row">
					<view class="mode-item active" @click="emitAction('modeAuto')">
						<view class="circle-icon yellow-bg">
							<text class="iconfont icon-auto" />
						</view>
						<text>自动</text>
					</view>
					<view class="mode-item" @click="emitAction('modeCool')">
						<view class="circle-icon">
							<text class="iconfont icon-cool" />
						</view>
						<text>制冷</text>
					</view>
					<view class="mode-item" @click="emitAction('modeHeat')">
						<view class="circle-icon">
							<text class="iconfont icon-heat" />
						</view>
						<text>制热</text>
					</view>
					<view class="mode-item" @click="emitAction('modeWind')">
						<view class="circle-icon">
							<text class="iconfont icon-fan" />
						</view>
						<text>送风</text>
					</view>
				</view>
			</view>

			<view class="control-card">
				<view class="card-title">扫风</view>
				<view class="card-content">
					<view class="pill-btn yellow active" @click="emitAction('swingUpDown')">上下扫风</view>
					<view class="pill-btn gray" @click="emitAction('swingLeftRight')">左右扫风</view>
				</view>
			</view>

			<view class="footer-btns">
				<view class="power-btn off" @click="emitAction('acOff')">关机</view>
				<view class="power-btn on" @click="emitAction('acOn')">开机</view>
			</view>
		</view>
	</view>

	<!-- 设置密码弹窗 -->
	<SetPasscodePopup v-model:visible="showSetPasscodePopup" @confirm="onSetPasscodeConfirm" />
</template>

<style lang="scss" scoped>
/* 通用按钮 */
.action-btn {
	height: 42px;
	line-height: 42px;
	text-align: center;
	border-radius: 8px;
	font-size: 14px;
	color: #333;
	font-weight: 500;

	&.yellow {
		background: #FFF100;
	}

	&.orange {
		background: #FFC107;
	}

	&.dark-orange {
		background: #FF9800;
	}

	&.gray {
		background: #EEE;
	}

	&.block-btn {
		width: 100%;
		margin-top: 10px;
	}
}

/* 智能锁网格 */
.smart-lock-grid {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 10px;
	margin-top: 12px;

	.grid-btn {
		height: 42px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 8px;
		font-size: 13px;
		color: #333;

		&.yellow {
			background: #FFF55E;
		}

		&.orange {
			background: #FFD500;
		}

		&.dark-orange {
			background: #FF9F2F;
		}

		&.disabled {
			opacity: 0.6;
			pointer-events: none;
		}
	}
}

/* 蓝牙设备选择弹窗 */
.device-modal {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.5);
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 1000;

	.modal-content {
		width: 80%;
		max-width: 320px;
		background: #fff;
		border-radius: 12px;
		overflow: hidden;
	}

	.modal-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 16px;
		border-bottom: 1px solid #eee;

		.modal-title {
			font-size: 16px;
			font-weight: 600;
			color: #333;
		}

		.modal-close {
			font-size: 24px;
			color: #999;
			padding: 0 4px;
		}
	}

	.device-list {
		max-height: 300px;
		overflow-y: auto;

		.device-item {
			padding: 12px 16px;
			border-bottom: 1px solid #f5f5f5;
			display: flex;
			justify-content: space-between;
			align-items: center;

			&:active {
				background: #f9f9f9;
			}

			.device-info {
				display: flex;
				flex-direction: column;

				.device-name {
					font-size: 14px;
					color: #333;
					font-weight: 500;
				}

				.device-mac {
					font-size: 12px;
					color: #999;
					margin-top: 4px;
				}
			}

			.device-signal {
				display: flex;
				flex-direction: column;
				align-items: flex-end;

				text {
					font-size: 11px;
					color: #666;
				}
			}
		}
	}

	.modal-footer {
		padding: 12px 16px;
		border-top: 1px solid #eee;
		display: flex;
		justify-content: center;

		.btn-cancel {
			padding: 8px 24px;
			font-size: 14px;
			color: #666;
			background: #f5f5f5;
			border-radius: 6px;
		}
	}
}

/* 云喇叭 */
.speaker-row {
	display: flex;
	gap: 12px;
	margin-top: 16px;

	.action-btn {
		flex: 1;
	}
}

/* 摄像头 */
.camera-box {
	margin-top: 12px;
}

/* --- 空调/空开样式 (核心修改) --- */
.ac-box {
	margin-top: 0;

	/* 空调面板头部 */
	.ac-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 12px 4px;
		border-bottom: 1px solid #eee;
		margin-bottom: 8px;

		.ac-title {
			font-size: 16px;
			font-weight: 700;
			color: #333;
		}

		.ac-close {
			font-size: 18px;
			color: #999;
			padding: 4px 8px;
		}
	}

	/* 温度控制条 */
	.temp-control-bar {
		background: #FFFFFF;
		border-radius: 32px;
		height: 64px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 12px;
		margin-top: 16px;
		margin-bottom: 14px;

		.icon-btn {
			width: 44px;
			height: 44px;
			border-radius: 50%;
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 24px;
			font-weight: bold;

			>image {
				width: 22px;
				height: 22px;
			}

			&.minus {
				background: rgba(229, 229, 229, 1);
				color: #333;
			}

			&.plus {
				background: rgba(255, 235, 59, 1);
				color: #333;
			}
		}

		.temp-display {
			display: flex;
			flex-direction: column;
			align-items: center;

			.val {
				font-size: 28px;
				font-weight: 700;
				color: #000;
				line-height: 1;
				margin-bottom: 4px;
			}

			.label {
				font-size: 11px;
				color: #666;
			}
		}
	}

	/* 通用卡片样式 */
	.control-card {
		background: #FFFFFF;
		border-radius: 10px;
		min-height: 76px;
		margin-top: 10px;
		padding: 12px 16px;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		justify-content: center;

		.card-title {
			height: 18px;
			line-height: 18px;
			font-size: 13px;
			font-weight: 500;
			color: rgba(56, 56, 56, 1);
			margin-bottom: 12px;
		}

		.card-content {
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding: 0 4px;

			/* 胶囊按钮 */
			.pill-btn {
				width: 78px;
				height: 36px;
				box-sizing: border-box;
				padding: 6px 10px;
				border-radius: 18px;
				font-size: 12px;
				color: #333;
				text-align: center;
				display: flex;
				align-items: center;
				justify-content: center;

				&.gray {
					background: #F5F5F5;
				}

				&.yellow {
					background: #FFF100;
					font-weight: 500;
				}

				&.active {}
			}

			/* 模式图标行 */
			&.mode-row {
				justify-content: space-around;

				.mode-item {
					display: flex;
					flex-direction: column;
					align-items: center;

					.circle-icon {
						width: 44px;
						height: 44px;
						border-radius: 50%;
						background: #F5F5F5;
						display: flex;
						align-items: center;
						justify-content: center;
						margin-bottom: 6px;

						&.yellow-bg {
							background: #FFF100;
						}

						/* 模拟图标 */
						.iconfont {
							font-size: 20px;
							color: #333;
						}

						/* 实际开发请用 <image> 或 iconfont */
					}

					text {
						font-size: 11px;
						color: #333;
					}
				}
			}
		}
	}

	/* 底部开关机 */
	.footer-btns {
		display: flex;
		justify-content: center;
		margin-top: 16px;
		gap: 20px;
		height: 72px;
		background: rgba(255, 255, 255, 1);
		align-items: center;

		.power-btn {
			width: 120px;
			height: 46px;
			line-height: 46px;
			text-align: center;
			border-radius: 12px;
			font-size: 15px;
			font-weight: 500;

			&.off {
				background: #F5F5F5;
				color: #333;
			}

			&.on {
				background: #FFF100;
				color: #333;
			}
		}
	}
}
</style>
