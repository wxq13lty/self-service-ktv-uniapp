<script setup lang="ts">
import type { DeviceData } from '@/api/types/device'
import { computed, onMounted, ref } from 'vue'
import { getAutomationRuleList } from '@/api/automation'
import { addDevice, controlKT, deleteDevice, getDeviceList, getDeviceTypePage, printTicket, updateDevice } from '@/api/device'
import { getStoreRoomList } from '@/api/store'
import ActionPopup from '@/components/merchantPortalWindow/ActionPopup.vue'
import Navbar from '@/components/navbar/navbar.vue'
import TabbarMerchant from '@/components/TabbamBerchant/tabbarMerchant.vue'
import UpWindow from '@/components/upWindow/upWindow.vue'
import { useAppStore } from '@/stores/app'
import DeviceCard from './components/DeviceCard.vue'
import DeviceControlPanel from './components/DeviceControlPanel.vue'
import FilterBar from './components/FilterBar.vue'
import PasswordPopup from './components/PasswordPopup.vue'

// 状态控制
const isPublicExpanded = ref(true)
const isRoomExpanded = ref(false) // 场地设备默认收起
const showDevicePopup = ref(false)
const showPasswordPopup = ref(false)
const showUpWindow = ref(false)
const showAddDevicePopup = ref(false) // 添加设备弹窗
const showAcControlPopup = ref(false) // 空调控制弹窗
const popupTitle = ref('添加设备') // 弹窗标题（区分添加/编辑模式）
const currentDevice = ref<any>(null)
// UpWindow 配置类型：'info' | 'delete'
const upWindowType = ref('info')
const upWindowConfig = ref({ title: '温馨提示', content: '', cancelText: '取消', confirmText: '确定' })

// 筛选条件状态
const filterConditions = ref({ venue: '', type: '' })
const searchInput = ref('')
const searchKeyword = ref('')

// 自动化规则数量
const automationRuleCount = ref(0)

// 添加设备表单数据
const addDeviceForm = ref({
	deviceCode: '', // 设备编码
	deviceName: '', // 设备名称
	deviceType: undefined as number | undefined, // 设备类型
	isPublic: false // 是否公区设备
})

// 设备类型选项（从接口获取）- 包含图标
const deviceTypeOptions = ref<{ id: number, typeName: string, typeImg: string }[]>([])
const showTypeDropdown = ref(false)

// 空调控制命令映射
const acCommandMap: Record<string, string> = {
	tempUp: '67',
	tempDown: '68',
	acOn: '0',
	acOff: '1',
	windSpeedHigh: '2',
	windSpeedMid: '3',
	windSpeedLow: '4',
	windSpeedAuto: '5',
	modeCool: '20',
	modeHeat: '21',
	modeWind: '22',
	modeAuto: '24',
	swingUpDown: '63',
	swingLeftRight: '64',
	stopSwingUD: '65',
	stopSwingLR: '66'
}

// 当前选中的设备类型名称
const selectedTypeName = computed(() => {
	const found = deviceTypeOptions.value.find(item => item.id === addDeviceForm.value.deviceType)
	return found?.typeName || ''
})

// 是否为编辑模式（根据弹窗标题判断）
const isEditMode = computed(() => popupTitle.value === '编辑设备')

// 加载设备类型列表
async function _loadDeviceTypeList() {
	try {
		const res = await getDeviceTypePage({
			pageNo: 1,
			pageSize: 100
		})
		if (res.code === 0 && res.data && res.data.list) {
			deviceTypeOptions.value = res.data.list
		}
	} catch (err) {
		console.error('获取设备类型列表失败:', err)
	}
}

// 选择设备类型
function selectDeviceType(item: { id: number, typeName: string }) {
	addDeviceForm.value.deviceType = item.id
	showTypeDropdown.value = false
}

// 场地列表
const venueList = ref<{ id: number, name: string, checked: boolean }[]>([])

// 切换场地选中状态
function toggleVenueCheck(index: number) {
	const venue = venueList.value[index]
	if (venue) {
		venue.checked = !venue.checked
	}
}

// 加载场地列表
const appStore = useAppStore()
async function loadVenueList() {
	const storeId = appStore.merchantStoreId
	if (!storeId) {
		uni.showToast({ title: '请先选择门店', icon: 'none' })
		return
	}
	try {
		const res = await getStoreRoomList(storeId)
		if (res.code === 0 && res.data) {
			venueList.value = res.data.map((room: { id: number, name: string }) => ({
				id: room.id,
				name: room.name,
				checked: false
			}))
		}
	} catch (err) {
		console.error('获取场地列表失败:', err)
	}
}

// 根据类型ID获取类型名称
function getDeviceTypeName(typeId: number): string {
	const found = deviceTypeOptions.value.find(item => item.id === typeId)
	return found?.typeName || '未知设备'
}

function toBooleanFlag(value: unknown): boolean {
	return value === true || value === 1 || value === '1' || value === 'true'
}

// 转换接口数据为组件需要的格式
function formatDeviceData(apiDevice: DeviceData) {
	const typeName = getDeviceTypeName(apiDevice.type || 0)
	// 处理 roomName，支持数组或逗号分隔字符串
	let roomNames: string[] = []
	if (apiDevice.roomName) {
		if (Array.isArray(apiDevice.roomName)) {
			roomNames = apiDevice.roomName.map(room => String(room).trim()).filter(Boolean)
		} else {
			const roomStr = String(apiDevice.roomName)
			roomNames = roomStr.split(',').map(room => room.trim()).filter(Boolean)
		}
	}
	// 处理 roomId，支持数组或单个值
	let roomIds: number[] = []
	if (apiDevice.roomId) {
		if (Array.isArray(apiDevice.roomId)) {
			roomIds = apiDevice.roomId as number[]
		} else {
			roomIds = [apiDevice.roomId as number]
		}
	}
	return {
		deviceId: apiDevice.deviceId,
		type: typeName,
		typeId: apiDevice.type || 0,
		name: apiDevice.deviceName || '',
		code: apiDevice.deviceSn || '',
		isOnline: toBooleanFlag(apiDevice.status),
		isOpen: toBooleanFlag(apiDevice.power),
		// 是否显示共用标识：绑定多个房间（>1）时显示
		isShared: roomNames.length > 1,
		rooms: roomNames,
		roomIds
	}
}

// 设备数据
const rawDeviceList = ref<DeviceData[]>([])
const publicDevices = computed(() => rawDeviceList.value
	.filter(item => toBooleanFlag(item.common))
	.map(formatDeviceData))
const roomDevices = computed(() => rawDeviceList.value
	.filter(item => !toBooleanFlag(item.common))
	.map(formatDeviceData))

// 加载设备列表
async function _loadDeviceList() {
	const storeId = appStore.merchantStoreId
	if (!storeId) {
		rawDeviceList.value = []
		return
	}
	try {
		const res = await getDeviceList({
			storeId,
			page: 1,
			size: 100
		})
		// 数据在 res.data.records 中
		const records = (res as any)?.data?.records
		const list = Array.isArray(records) ? records as DeviceData[] : []
		rawDeviceList.value = res.code === 0 ? list : []
	} catch (err) {
		console.error('获取设备列表失败:', err)
		rawDeviceList.value = []
	}
}

// 页面加载时获取场地列表和设备类型列表
onMounted(() => {
	loadVenueList()
	_loadDeviceTypeList()
	_loadDeviceList()
	fetchAutomationRuleCount()
})

/**
 * 获取自动化规则数量
 */
async function fetchAutomationRuleCount() {
	try {
		const res = await getAutomationRuleList({
			page: 1,
			size: 1
		})
		if (res.code === 0 && res.data) {
			automationRuleCount.value = res.data.total ?? 0
		}
	} catch (error) {
		console.error('获取自动化规则数量失败:', error)
	}
}

// 处理添加/编辑设备确认
async function handleAddDeviceConfirm() {
	// 表单校验 - 添加模式需要校验
	if (!isEditMode.value) {
		if (!addDeviceForm.value.deviceCode) {
			uni.showToast({ title: '请输入设备编码', icon: 'none' })
			return
		}
		if (!addDeviceForm.value.deviceType) {
			uni.showToast({ title: '请选择设备类型', icon: 'none' })
			return
		}
	}

	// 获取选中的场地ID列表
	const selectedVenues = venueList.value
		.filter(item => item.checked)
		.map(item => item.id)

	// 组装提交数据（映射字段名与接口一致）
	const storeId = appStore.merchantStoreId
	if (!storeId) {
		uni.showToast({ title: '请先选择门店', icon: 'none' })
		return
	}

	uni.showLoading({ title: isEditMode.value ? '修改中...' : '添加中...' })
	try {
		let res
		if (isEditMode.value) {
			// 编辑模式 - 调用修改接口
			const submitData = {
				deviceId: currentDevice.value.deviceId,
				deviceName: addDeviceForm.value.deviceName,
				common: addDeviceForm.value.isPublic,
				roomId: selectedVenues,
				storeId
			}
			res = await updateDevice(submitData)
		} else {
			// 添加模式 - 调用添加接口
			const submitData = {
				deviceSn: addDeviceForm.value.deviceCode,
				deviceName: addDeviceForm.value.deviceName,
				type: addDeviceForm.value.deviceType!,
				common: addDeviceForm.value.isPublic,
				roomId: selectedVenues,
				storeId
			}
			res = await addDevice(submitData)
		}
		uni.hideLoading()
		if (res.code !== 0) {
			return
		}
		uni.showToast({ title: isEditMode.value ? '修改成功' : '添加成功', icon: 'success' })
		// 收起抽屉（关闭弹窗）
		showAddDevicePopup.value = false
		// 清空表单数据
		addDeviceForm.value = {
			deviceCode: '',
			deviceName: '',
			deviceType: undefined,
			isPublic: false
		}
		// 清空场地选中状态
		venueList.value.forEach((venue) => {
			venue.checked = false
		})
		// 刷新设备列表
		_loadDeviceList()
	} catch (err: any) {
		console.error(isEditMode.value ? '修改设备失败:' : '添加设备失败:', err)
		uni.showToast({ title: err?.message || (isEditMode.value ? '修改失败' : '添加失败'), icon: 'none' })
		uni.hideLoading()
	}
}

// 筛选下拉选项（从接口数据转换）
const venueOptions = computed(() => venueList.value.map(v => v.name))
// 类型选项包含图标
const typeOptions = computed(() => deviceTypeOptions.value.map(t => ({
	name: t.typeName,
	icon: t.typeImg
})))

function matchSearchKeyword(device: any) {
	const keyword = searchKeyword.value.trim().toLowerCase()
	if (!keyword) {
		return true
	}
	const code = String(device.code || '').toLowerCase()
	const rooms: string[] = Array.isArray(device.rooms) ? device.rooms : []
	return code.includes(keyword) || rooms.some(room => room.toLowerCase().includes(keyword))
}

const filteredPublicDevices = computed(() => publicDevices.value.filter(device => matchSearchKeyword(device)))

const filteredDevices = computed(() => {
	return roomDevices.value.filter((device) => {
		const matchVenue = !filterConditions.value.venue || (device.rooms && device.rooms.includes(filterConditions.value.venue))
		const matchType = !filterConditions.value.type || device.type === filterConditions.value.type
		const matchSearch = matchSearchKeyword(device)
		return matchVenue && matchType && matchSearch
	})
})

function handleSearch() {
	searchKeyword.value = searchInput.value.trim()
	if (searchKeyword.value) {
		isPublicExpanded.value = true
		isRoomExpanded.value = true
	}
}

// --- 方法 ---

// 点击整个卡片（打开详情/控制）
function handleCardClick(device: any) {
	currentDevice.value = device
	showDevicePopup.value = true
}

// 修改点3：点击删除图标的处理逻辑
function handleDeleteClick(device: any) {
	currentDevice.value = device
	upWindowType.value = 'delete'
	upWindowConfig.value = {
		title: '温馨提示',
		content: `您是否确定删除：${device.name}设备？`, // 动态拼接文案
		cancelText: '取消',
		confirmText: '确定'
	}
	showUpWindow.value = true
}

// 处理 UpWindow 的确认按钮
async function handleUpWindowConfirm() {
	if (upWindowType.value === 'delete') {
		// 执行删除逻辑
		if (!currentDevice.value?.deviceId) {
			uni.showToast({ title: '设备信息不完整', icon: 'none' })
			showUpWindow.value = false
			return
		}
		try {
			uni.showLoading({ title: '删除中...' })
			const res = await deleteDevice(currentDevice.value.deviceId)
			uni.hideLoading()
			if (res.code === 0) {
				uni.showToast({ title: '删除成功', icon: 'success' })
				// 刷新设备列表
				_loadDeviceList()
			} else {
				uni.showToast({ title: res.msg || '删除失败', icon: 'none' })
			}
		} catch {
			uni.hideLoading()
			uni.showToast({ title: '删除失败', icon: 'none' })
		}
	}
	// 关闭弹窗
	showUpWindow.value = false
}

function handleDeviceAction(e: { type: string, action: string }) {
	// 空调控制（通过喇叭的空调控制按钮打开弹窗，或设备类型为空调）
	if (e.action === 'airControl') {
		showAcControlPopup.value = true
		return
	}

	// 空调控制
	if (e.type === '空调' || e.type === '空开') {
		const cmd = acCommandMap[e.action]
		if (cmd) {
			const storeId = appStore.merchantStoreId
			if (!storeId) {
				uni.showToast({ title: '请先选择门店', icon: 'none' })
				return
			}
			// 获取设备绑定的房间ID（取第一个）
			const roomIds = currentDevice.value?.roomIds
			const roomId = Array.isArray(roomIds) && roomIds.length > 0 ? roomIds[0] : undefined

			uni.showLoading({ title: '控制中...' })
			controlKT(cmd, storeId, roomId).then((res) => {
				uni.hideLoading()
				if (res.code === 0) {
					uni.showToast({ title: '操作成功', icon: 'success' })
				} else {
					uni.showToast({ title: res.msg || '操作失败', icon: 'none' })
				}
			}).catch(() => {
				uni.hideLoading()
				uni.showToast({ title: '操作失败', icon: 'none' })
			})
			return
		}
	}

	if (e.action === 'setPwd') {
		showPasswordPopup.value = true
	} else if (e.action === 'btUnlock') {
		uni.showLoading({ title: '开锁中...' })
		setTimeout(() => {
			uni.hideLoading()
			upWindowType.value = 'info'
			upWindowConfig.value = { title: '温馨提示', content: '开锁成功！', cancelText: '取消', confirmText: '确定' }
			showUpWindow.value = true
		}, 1000)
	} else {
		uni.showToast({ title: `点击了：${e.action}`, icon: 'none' })
	}
}

function handlePasswordConfirm() {
	uni.showLoading({ title: '设置中...' })
	setTimeout(() => {
		uni.hideLoading()
		upWindowType.value = 'info'
		upWindowConfig.value = { title: '温馨提示', content: '密码设置成功！', cancelText: '取消', confirmText: '确定' }
		showUpWindow.value = true
	}, 800)
}

function onFilterChange(val: any) {
	filterConditions.value = val
}
function goToAutomation() {
	uni.navigateTo({ url: '/pagesSub/merchantPortal/Equipment/automation/automation' })
}
function handleToggle(item: any) {
	const type = item.type || ''
	if (type.includes('小票机')) {
		handlePrintTest(item)
		return
	}
	item.isOpen = !item.isOpen
}

async function handlePrintTest(_item: any) {
	const storeId = appStore.merchantStoreId
	if (!storeId) {
		uni.showToast({ title: '请先选择门店', icon: 'none' })
		return
	}
	uni.showLoading({ title: '正在打印测试...' })
	try {
		const res = await printTicket(storeId, [
			'<CB>唛氪KTV<BR></CB>',
			'<C>消费小票<BR></C>',
			'================================<BR>',
			'<L>订单号：20260310001<BR></L>',
			'<L>房间：VIP-01<BR></L>',
			'<L>时间：2026-03-10 20:00-22:00<BR></L>',
			'--------------------------------<BR>',
			'<B>消费明细<BR></B>',
			'<L>包厢费用          ￥128.00<BR></L>',
			'<L>啤酒x2             ￥36.00<BR></L>',
			'<L>小食拼盘           ￥28.00<BR></L>',
			'--------------------------------<BR>',
			'<B>合计：             ￥192.00<BR></B>',
			'================================<BR>',
			'<C>谢谢惠顾，欢迎下次光临！<BR></C>'
		].join(''))
		uni.hideLoading()
		if (res.code === 0) {
			uni.showToast({ title: '打印成功', icon: 'success' })
		} else {
			uni.showToast({ title: res.msg || '打印失败', icon: 'none' })
		}
	} catch {
		uni.hideLoading()
		uni.showToast({ title: '打印失败', icon: 'none' })
	}
}

/**
 * 离线设备点击开关处理
 * @param item 设备信息
 */
function handleToggleDisabled() {
	uni.showToast({ title: '设备离线，无法操作', icon: 'none' })
}

/**
 * 点击添加按钮 - 弹出添加设备弹窗
 */
function handleAddDeviceClick() {
	popupTitle.value = '添加设备'
	currentDevice.value = null
	// 清空表单
	addDeviceForm.value = {
		deviceCode: '',
		deviceName: '',
		deviceType: undefined,
		isPublic: false
	}
	// 清空场地选中状态
	venueList.value.forEach((venue) => {
		venue.checked = false
	})
	showAddDevicePopup.value = true
}

/**
 * 点击绑定按钮 - 弹出编辑设备弹窗
 * @param item 设备信息
 */
function handleBindClick(item: any) {
	popupTitle.value = '编辑设备'
	currentDevice.value = item
	// 回填表单数据
	addDeviceForm.value = {
		deviceCode: item.code || '',
		deviceName: item.name || '',
		deviceType: item.typeId || undefined,
		isPublic: item.isShared || false
	}
	// 回填场地选中状态
	const currentRooms = item.rooms || []
	venueList.value.forEach((venue) => {
		venue.checked = currentRooms.includes(venue.name)
	})
	showAddDevicePopup.value = true
}

/**
 * 编辑模式下点击设备编码
 */
function handleCodeClick() {
	if (isEditMode.value) {
		uni.showToast({ title: '编辑模式下无法修改设备编码', icon: 'none' })
	}
}

/**
 * 编辑模式下点击设备类型
 */
function handleTypeClick() {
	if (isEditMode.value) {
		uni.showToast({ title: '编辑模式下无法修改设备类型', icon: 'none' })
	} else {
		showTypeDropdown.value = !showTypeDropdown.value
	}
}
</script>

<template>
	<view>
		<view class="layout-container">
			<view class="fixed-header">
				<Navbar title="设备管理" :back="true" />
				<view class="yellow-header">
					<view class="search-container">
						<view class="search-box">
							<image src="@/static/image/merchantPortal/commencement/search.png" class="search-icon" />
							<input v-model="searchInput" class="search-input" type="text" placeholder="搜索设备编码/场地名称"
								placeholder-class="ph-style" @confirm="handleSearch">
							<view class="search-btn" @click="handleSearch">搜索</view>
						</view>
						<view class="plus-icon" @click="handleAddDeviceClick" />
					</view>
				</view>
			</view>

			<scroll-view scroll-y class="page-scroller">
				<view class="scroll-content">
					<view class="section-row" @click="goToAutomation">
						<view class="section-title-wrap">
							<text class="title-text">自动化规则</text>
							<view class="title-underline" />
						</view>
						<view class="section-right-link">
							<text>{{ automationRuleCount }}条</text>
							<image src="@/static/image/merchantPortal/Merchant/toRight.png" class="arrow-icon" />
						</view>
					</view>

					<view class="section-group">
						<view class="section-header" @click="isPublicExpanded = !isPublicExpanded">
							<view class="section-title-wrap">
								<text class="title-text">公区设备</text>
								<view class="title-underline" />
							</view>
							<image src="@/static/image/merchantPortal/Merchant/toRight.png" class="expand-arrow"
								:class="{ rotated: isPublicExpanded }" />
						</view>

						<view v-if="isPublicExpanded" class="device-list">
							<DeviceCard v-for="(dev, idx) in filteredPublicDevices" :key="idx" :info="dev"
								:is-shared="dev.isShared" @toggle="handleToggle" @delete="handleDeleteClick"
								@more="handleCardClick" @toggle-disabled="handleToggleDisabled" />
							<view v-if="filteredPublicDevices.length === 0"
								style="text-align: center; color: #999; padding: 20px;">
								暂无符合条件的设备
							</view>
						</view>
					</view>

					<view class="section-group" style="margin-top: 20px;">
						<view class="section-header" @click="isRoomExpanded = !isRoomExpanded">
							<view class="section-title-wrap">
								<text class="title-text">场地设备</text>
								<view class="title-underline" />
							</view>
							<image src="@/static/image/merchantPortal/Merchant/toRight.png" class="expand-arrow"
								:class="{ rotated: isRoomExpanded }" />
						</view>
						<view v-if="isRoomExpanded">
							<FilterBar :venue-list="venueOptions" :type-list="typeOptions" @change="onFilterChange" />
							<view class="device-list">
								<DeviceCard v-for="(dev, idx) in filteredDevices" :key="idx" :info="dev"
									:is-shared="dev.isShared" :show-room-list="true" @toggle="handleToggle"
									@delete="handleDeleteClick" @more="handleCardClick"
									@toggle-disabled="handleToggleDisabled">
									<template #action-after-rooms>
										<view class="bind-btn" @click="handleBindClick(dev)">绑定</view>
									</template>
								</DeviceCard>

								<view v-if="filteredDevices.length === 0"
									style="text-align: center; color: #999; padding: 20px;">
									暂无符合条件的设备
								</view>
							</view>
						</view>
					</view>
				</view>
			</scroll-view>

			<view class="fixed-footer">
				<TabbarMerchant />
			</view>

			<ActionPopup v-model:visible="showDevicePopup" :show-footer="false">
				<template #header>
					<view v-if="currentDevice" class="custom-dev-header">
						<view class="img-box">
							<image class="img" src="https://img.js.design/assets/img/647327676bd57be525ac8e80.png"
								mode="aspectFill" />
							<view class="badge">{{ currentDevice.type }}</view>
						</view>
						<view class="info-box">
							<text class="code-value">{{ currentDevice.code || '--' }}</text>
							<text class="name">{{ currentDevice.name || '未命名设备' }}</text>
						</view>
					</view>
				</template>
				<DeviceControlPanel v-if="currentDevice" :device="currentDevice" @action="handleDeviceAction" />
			</ActionPopup>

			<PasswordPopup v-model:visible="showPasswordPopup" @confirm="handlePasswordConfirm" />

			<!-- 空调控制弹窗 -->
			<ActionPopup v-model:visible="showAcControlPopup" title="空调控制" :show-footer="false">
				<view class="ac-control-popup" @touchmove.stop>
					<DeviceControlPanel :device="{ type: '空调' }" @action="handleDeviceAction" />
				</view>
			</ActionPopup>

			<UpWindow v-model:show="showUpWindow" :title="upWindowConfig.title" :content="upWindowConfig.content"
				:cancel-text="upWindowConfig.cancelText" :confirm-text="upWindowConfig.confirmText"
				@confirm="handleUpWindowConfirm" />

			<!-- 添加设备弹窗 -->
			<ActionPopup v-model:visible="showAddDevicePopup" :title="popupTitle" cancel-text="取消" confirm-text="确认"
				@confirm="handleAddDeviceConfirm">
				<view class="add-device-form">
					<!-- 上半部分：基本信息 -->
					<view class="form-section">
						<!-- 设备编码 -->
						<view class="form-item">
							<view class="label-row">
								<text class="label">设备编码</text>
								<text class="required">*</text>
							</view>
							<view class="input-with-icon" :class="{ disabled: isEditMode }" @click="handleCodeClick">
								<input v-model="addDeviceForm.deviceCode" class="form-input" type="text"
									placeholder="请输入设备编码" :disabled="isEditMode">
								<view class="scan-icon" />
							</view>
						</view>

						<!-- 设备名称 -->
						<view class="form-item">
							<text class="label">设备名称</text>
							<input v-model="addDeviceForm.deviceName" class="form-input" type="text"
								placeholder="请输入设备名称">
						</view>

						<!-- 设备类型 -->
						<view class="form-item">
							<view class="label-row">
								<text class="label">设备类型</text>
								<text class="required">*</text>
							</view>
							<view class="custom-dropdown" :class="{ disabled: isEditMode }" @click="handleTypeClick">
								<view class="dropdown-trigger">
									<view v-if="addDeviceForm.deviceType" class="selected-item">
										<image
											:src="deviceTypeOptions.find(item => item.id === addDeviceForm.deviceType)?.typeImg"
											class="type-icon" mode="aspectFit" />
										<text class="selected-text">{{ selectedTypeName }}</text>
									</view>
									<text v-else class="placeholder-text">请选择设备类型</text>
									<view class="dropdown-arrow" :class="{ rotated: showTypeDropdown }" />
								</view>
								<view v-if="showTypeDropdown && !isEditMode" class="dropdown-menu" @touchmove.stop>
									<view v-for="item in deviceTypeOptions" :key="item.id" class="dropdown-item"
										:class="{ active: addDeviceForm.deviceType === item.id }"
										@click.stop="selectDeviceType(item)">
										<image :src="item.typeImg" class="type-icon" mode="aspectFit" />
										<text class="item-text">{{ item.typeName }}</text>
									</view>
								</view>
							</view>
						</view>

						<!-- 公区设备开关 -->
						<view class="form-item">
							<view class="switch-row">
								<text class="label">公区设备</text>
								<view class="custom-switch" :class="{ on: addDeviceForm.isPublic }"
									@click.stop="addDeviceForm.isPublic = !addDeviceForm.isPublic">
									<view class="switch-handle" />
								</view>
							</view>
							<view class="tip-box">
								<text class="tip-text">公区设备代表此设备不受订单控制，比如工区灯带，门头招牌灯</text>
							</view>
						</view>
					</view>

					<!-- 下半部分：绑定场地 -->
					<view class="form-section venue-section">
						<view class="section-header">
							<text class="section-title">绑定场地</text>
							<view class="tip-inline">
								<text class="tip-text">大门磁力锁、智能锁网关、人脸识别机等门店设备不绑定场地</text>
							</view>
						</view>
						<view class="venue-checkbox-list">
							<view v-for="(venue, index) in venueList" :key="venue.id" class="venue-item"
								@click.stop="toggleVenueCheck(index)">
								<text class="venue-name">{{ venue.name }}</text>
								<view class="checkbox" :class="{ checked: venue.checked }">
									<view v-if="venue.checked" class="check-icon" />
								</view>
							</view>
						</view>
					</view>
				</view>
			</ActionPopup>
		</view>
	</view>
</template>

<style lang="scss">
/* 关键样式：锁定整个页面高度，禁止系统级滚动 */
page {
	height: 100%;
	overflow: hidden;
}
</style>

<style lang="scss" scoped>
/* 1. Flex 布局容器 */
.layout-container {
	height: 100vh;
	/* 确保占满屏幕 */
	display: flex;
	flex-direction: column;
	background: rgba(245, 245, 245, 1);
}

/* 2. 顶部固定区域 */
.fixed-header {
	flex-shrink: 0;
	/* 不允许压缩 */
	background: #FDF100;
	z-index: 10;
}

/* 3. 中间滚动区域 */
.page-scroller {
	flex: 1;
	/* 占据剩余所有空间 */
	height: 0;
	/* 必须设置高度为0或min-height:0，配合flex:1才能正确滚动 */
	background: rgba(245, 245, 245, 1);
}

/* 修改点4：大幅增加底部内边距 */
.scroll-content {
	padding: 12px;
	/* 计算公式：
	   50px (Tabbar高度) 
	   + 20px (视觉间距) 
	   + 安全区域高度 
	*/
	//padding-bottom: calc(70px + constant(safe-area-inset-bottom));
	padding-bottom: calc(70px + env(safe-area-inset-bottom));
}

/* 底部固定区域 (Tabbar容器) */
.fixed-footer {
	flex-shrink: 0;
	z-index: 10;
	background: #fff;
	/* 防止背景透出 */
}

/* 搜索栏样式 */
.yellow-header {
	height: 44px;
	padding: 0 12px 4px 12px;
	display: flex;
	align-items: center;

	.search-container {
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: space-between;

		.search-box {
			flex: 1;
			height: 39px;
			background: #FFFFFF;
			border-radius: 50px;
			padding: 0 5px 0 13px;
			display: flex;
			align-items: center;
			margin-right: 12px;

			.search-icon {
				width: 15px;
				height: 15px;
				margin-right: 8px;
				margin-left: 4px;
			}

			.search-input {
				flex: 1;
				font-size: 14px;
				color: $uni-color-text-black;
			}

			.search-btn {
				width: 58px;
				height: 29px;
				line-height: 29px;
				text-align: center;
				background: $uni-color-yellow;
				border-radius: 154px;
				font-size: 14px;
				color: #383838;
			}
		}

		.plus-icon {
			width: 25px;
			height: 25px;
			background: url('https://img.js.design/assets/img/68fed37940d5d2a02e9c6466.png#9355a67bcf258e2bb1d02034d806041c') no-repeat center / contain;
		}
	}
}

/* 其他样式保持不变... */
.section-title-wrap {
	position: relative;
	display: inline-block;

	.title-text {
		font-size: 18px;
		font-weight: 700;
		color: $uni-color-text-black;
		position: relative;
		z-index: 2;
	}

	.title-underline {
		position: absolute;
		bottom: 2px;
		left: 0;
		width: 87.25px;
		height: 10px;
		background: linear-gradient(270deg, rgba(255, 235, 59, 1) 0%, rgba(255, 235, 59, 0) 100%);
		border-radius: 20px;
		z-index: 1;
	}
}

.section-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 20px;
	padding: 5px;
	background-color: white;
	border-radius: 5px;

	.section-right-link {
		display: flex;
		align-items: center;
		font-size: 14px;
		color: $uni-color-amber;

		.arrow-icon {
			width: 10px;
			height: 10px;
			margin-left: 4px;
		}
	}
}

.section-group {
	.section-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 12px;

		.expand-arrow {
			width: 10px;
			height: 13px;
			transition: transform 0.3s;
			transform: rotate(0deg);

			&.rotated {
				transform: rotate(90deg);
			}
		}
	}
}

.custom-dev-header {
	display: flex;
	align-items: center;
	margin-bottom: 15px;

	.img-box {
		width: 70px;
		height: 70px;
		background: #ccc;
		border-radius: 8px;
		position: relative;
		overflow: hidden;
		margin-right: 15px;

		.img {
			width: 100%;
			height: 100%;
		}

		.badge {
			position: absolute;
			bottom: 0;
			left: 0;
			width: 100%;
			background: rgba(0, 0, 0, 0.5);
			color: #fff;
			font-size: 10px;
			text-align: center;
			padding: 2px 0;
		}
	}

	.info-box {
		flex: 1;
		min-width: 0;

		.code-value {
			font-size: 18px;
			font-weight: 700;
			color: #333;
			display: block;
			margin-bottom: 6px;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}

		.name {
			font-size: 14px;
			color: #333;
			display: block;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}
	}
}

.bind-btn {
	display: inline-block;
	padding: 0 12px;
	height: 18px;
	line-height: 18px;
	text-align: center;
	background: $uni-color-light-gray;
	border-radius: 10px;
	font-size: 12px;
	color: $uni-color-text-black;
	margin-right: 8px;
}

.more-text {
	font-size: 12px;
	color: rgba(128, 128, 128, 1);
}

/* 添加设备表单样式 */
.add-device-form {
	padding: 16px 4px;
	position: relative;

	.form-section {
		background: #fff;
		border-radius: 8px;
		padding: 16px;
		margin-bottom: 12px;

		&.venue-section {
			background: #fff;
			padding: 16px;
		}
	}

	.form-item {
		margin-bottom: 16px;

		&:last-child {
			margin-bottom: 0;
		}

		.label-row {
			display: flex;
			align-items: center;
			margin-bottom: 8px;

			.label {
				font-size: 14px;
				color: #333;
			}

			.required {
				color: #ff4d4f;
				margin-left: 4px;
			}
		}

		.label {
			font-size: 14px;
			color: #333;
			margin-bottom: 8px;
			display: block;
		}

		.form-input {
			width: 100%;
			height: 40px;
			background: #f5f5f5;
			border-radius: 6px;
			padding: 0 12px;
			font-size: 14px;
			color: #333;
			box-sizing: border-box;
		}

		.input-with-icon {
			display: flex;
			align-items: center;
			background: #f5f5f5;
			border-radius: 6px;
			padding-right: 12px;

			.form-input {
				flex: 1;
				background: transparent;
			}

			.scan-icon {
				width: 20px;
				height: 20px;
				background: url('https://img.js.design/assets/img/68fed37940d5d2a02e9c6466.png') no-repeat center / contain;
				opacity: 0.6;
			}
		}

		.switch-row {
			display: flex;
			justify-content: space-between;
			align-items: center;

			.label {
				margin-bottom: 0;
			}

			.custom-switch {
				width: 50px;
				height: 26px;
				background: #d9d9d9;
				border-radius: 13px;
				position: relative;
				transition: background 0.3s;

				.switch-handle {
					position: absolute;
					top: 2px;
					left: 2px;
					width: 22px;
					height: 22px;
					background: #fff;
					border-radius: 50%;
					transition: left 0.3s;
					box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
				}

				&.on {
					background: #43cf7c;

					.switch-handle {
						left: 26px;
					}
				}
			}
		}

		.tip-box {
			margin-top: 6px;

			.tip-text {
				font-size: 8px;
				color: #faad14;
				line-height: 1.4;
			}
		}
	}

	/* 场地绑定区域 */
	.section-header {
		margin-bottom: 12px;
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 8px;

		.section-title {
			font-size: 14px;
			color: #333;
			font-weight: 500;
			flex-shrink: 0;
		}

		.tip-inline {
			.tip-text {
				font-size: 8px;
				color: #faad14;
				line-height: 1.4;
			}
		}
	}

	.venue-checkbox-list {
		display: grid;
		grid-template-columns: 1fr;
		gap: 10px;

		.venue-item {
			background: #f5f5f5;
			border-radius: 6px;
			padding: 12px;
			display: flex;
			justify-content: space-between;
			align-items: center;

			.venue-name {
				font-size: 14px;
				color: #333;
			}

			.checkbox {
				width: 18px;
				height: 18px;
				border: 1px solid #d9d9d9;
				border-radius: 3px;
				display: flex;
				align-items: center;
				justify-content: center;

				&.checked {
					background: #fdf100;
					border-color: #fdf100;
				}

				.check-icon {
					width: 5px;
					height: 10px;
					border-right: 2px solid #333;
					border-bottom: 2px solid #333;
					transform: rotate(45deg) translate(-1px, -1px);
				}
			}
		}
	}
}

/* 自定义下拉组件样式 */
.custom-dropdown {
	position: relative;
	z-index: 100;

	.dropdown-trigger {
		height: 40px;
		background: #f5f5f5;
		border-radius: 6px;
		padding: 0 12px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		cursor: pointer;

		.selected-item {
			display: flex;
			align-items: center;
			flex: 1;

			.type-icon {
				width: 24px;
				height: 24px;
				margin-right: 8px;
			}

			.selected-text {
				font-size: 14px;
				color: #333;
			}
		}

		.placeholder-text {
			font-size: 14px;
			color: #999;
			flex: 1;
		}

		.dropdown-arrow {
			width: 0;
			height: 0;
			border-left: 5px solid transparent;
			border-right: 5px solid transparent;
			border-top: 5px solid #999;
			transition: transform 0.3s;

			&.rotated {
				transform: rotate(180deg);
			}
		}
	}

	.dropdown-menu {
		position: absolute;
		top: calc(100% + 4px);
		left: 0;
		right: 0;
		background: #fff;
		border-radius: 6px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
		max-height: 200px;
		overflow-y: auto;
		z-index: 101;

		.dropdown-item {
			display: flex;
			align-items: center;
			padding: 10px 12px;
			cursor: pointer;
			transition: background 0.2s;

			&:active,
			&.active {
				background: #f5f5f5;
			}

			.type-icon {
				width: 24px;
				height: 24px;
				margin-right: 8px;
			}

			.item-text {
				font-size: 14px;
				color: #333;
			}
		}
	}
}

/* 下拉遮罩 */
</style>
