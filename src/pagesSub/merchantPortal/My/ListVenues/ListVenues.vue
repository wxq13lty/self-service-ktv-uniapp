<script setup lang="ts">
import type { RoomClassificationForm, RoomClassificationItem, RoomCopyParams, RoomStateForm, StoreRoomItem } from '@/api/types/store'
import { onShow } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'
import {
	copyStoreRoom,
	deleteRoomClassificationById,
	deleteRoomTypeById,
	deleteStoreRoomById,
	getRoomClassificationList,
	getRoomTypeList,
	getStoreRoomList,
	saveRoomClassification,
	saveRoomType,
	setStoreRoomState
} from '@/api/store'
import ActionPopup from '@/components/merchantPortalWindow/ActionPopup.vue'
import Navbar from '@/components/navbar/navbar.vue'
import edit from '@/static/image/merchantPortal/venues/edit.png'
import exit from '@/static/image/merchantPortal/venues/exit.png'
import save from '@/static/image/merchantPortal/venues/save.png'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
const iconUrl = ref('https://img.js.design/assets/img/68f9d65537bf0cc7b9a0dfa8.png#48ac2aa871c1b3a3c005a6a6ceca2a78')
const switchTab = ref([{ item: '分类管理', icon: iconUrl }, { item: '场地类型管理', icon: iconUrl }, { item: '新增场地' }])

const venueList = ref<StoreRoomItem[]>([])

// 状态字典
const stateOptions = [
	{ value: 'FREE', label: '空闲', code: 0 },
	{ value: 'APPLY', label: '使用中', code: 1 },
	{ value: 'CLEAN', label: '清洁', code: 2 },
	{ value: 'DISABLE', label: '禁用', code: -1 },
	{ value: 'SERVICE', label: '维修', code: 3 }
]

// 模拟管理数据
const categoryList = ref<Partial<RoomClassificationItem>[]>([])
const typeList = ref<Partial<RoomClassificationForm>[]>([{ name: '标准' }])

// --- 弹窗状态管理 ---
// 1. 管理列表弹窗
const manageModal = ref({ visible: false, title: '', type: '' })
const editIndex = ref(-1)
const editTempName = ref('')
const currentList = computed(() => manageModal.value.type === 'category' ? categoryList.value : typeList.value)

// 2. 修改状态弹窗
const statusModal = ref({
	visible: false,
	currentItem: null as any,
	tempValue: '',
	tempLabel: ''
})

// 3. 复制场地弹窗
const copyModal = ref<{ visible: boolean, formData: Partial<RoomCopyParams> }>({
	visible: false,
	formData: {
		roomId: undefined,
		name: '',
		classification: undefined,
		type: undefined
	}
})

// --- 核心交互逻辑 ---

function getStatusStyle(state: number) {
	switch (state) {
		case 0: return { style: 'background: rgba(225, 247, 235, 1);', textColor: 'rgba(52, 199, 89, 1)' }
		case 1: return { style: 'background: rgba(255, 214, 214, 1);', textColor: 'rgba(255, 59, 48, 1)' }
		case 2: return { style: 'background: rgba(219, 239, 255, 1);', textColor: 'rgba(0, 122, 255, 1)' }
		case -1: case 3: return { style: 'background: rgba(240, 240, 240, 1);', textColor: 'rgba(142, 142, 147, 1)' }
		default: return { style: 'background: rgba(240, 240, 240, 1);', textColor: '#333' }
	}
}

// 点击修改状态
function openStatusModal(room: StoreRoomItem) {
	const option = stateOptions.find(item => item.code === room.state)
	statusModal.value.currentItem = room
	statusModal.value.tempValue = option?.value || ''
	statusModal.value.tempLabel = option?.label || ''
	statusModal.value.visible = true
}

function handleStatusChange(e: any) {
	const index = e.detail.value
	const selected = stateOptions[index]
	statusModal.value.tempValue = selected.value
	statusModal.value.tempLabel = selected.label
}

async function confirmStatusChange() {
	statusModal.value.visible = false
	const { currentItem, tempValue } = statusModal.value
	const params: RoomStateForm = { roomId: currentItem.id, state: tempValue as RoomStateForm['state'] }
	const res = await setStoreRoomState(params)
	if (res.code === 0) {
		uni.showToast({ title: '修改成功', icon: 'success' })
		fetchStoreRoomList()
	} else {
		uni.showToast({ title: `修改失败：${res.msg}`, icon: 'none' })
	}
}

// 点击复制场地
function openCopyModal(item: StoreRoomItem) {
	// 初始化表单，可以选择是否继承原场地信息
	copyModal.value.formData = {
		roomId: item.id,
		name: `${item.name} (副本)`, // 自动带入副本名称
		classification: item.classification,
		type: item.type
	}
	copyModal.value.visible = true
}

function handleCopyCategoryChange(e: any) {
	const index = e.detail.value
	copyModal.value.formData.classification = categoryList.value[index].id
}

function handleCopyTypeChange(e: any) {
	const index = e.detail.value
	copyModal.value.formData.type = typeList.value[index].id
}

async function confirmCopyVenue() {
	if (!copyModal.value.formData.name) return uni.showToast({ title: '请输入场地名称', icon: 'none' })
	uni.showLoading({ title: '正在复制' })
	try {
		const res = await copyStoreRoom(copyModal.value.formData)
		if (res.code === 0) {
			uni.showToast({ title: '复制成功', icon: 'success' })
			copyModal.value.visible = false
			fetchStoreRoomList()
		} else {
			uni.showToast({ title: `复制失败：${res.msg}`, icon: 'none' })
		}
	} catch (e) {
		uni.showToast({ title: `复制失败：${e}`, icon: 'none' })
	}
}

// Tab 点击
function handleTabClick(item: any) {
	if (item.item === '分类管理') {
		manageModal.value = { visible: true, title: '分类管理', type: 'category' }
		editIndex.value = -1
	} else if (item.item === '场地类型管理') {
		manageModal.value = { visible: true, title: '场地类型管理', type: 'type' }
		editIndex.value = -1
	} else if (item.item === '新增场地') {
		if (categoryList.value.length === 0 || typeList.value.length === 0) {
			uni.showToast({ title: '请先新增分类和类型', icon: 'none' })
			return
		}
		appStore.setCurrentStoreRoom(null)
		uni.navigateTo({
			url: '/pagesSub/merchantPortal/My/AddVenues/AddVenues'
		})
	}
}

// 编辑
function navToEdit(item: StoreRoomItem) {
	appStore.setCurrentStoreRoom(item)
	uni.navigateTo({
		url: '/pagesSub/merchantPortal/My/AddVenues/AddVenues'
	})
}

// 列表管理逻辑 (编辑/删除/新增)
function startEdit(index: number, name: string) {
	editIndex.value = index
	editTempName.value = name
}
function cancelEdit() {
	editIndex.value = -1
	editTempName.value = ''
}
async function saveEdit(index: number) {
	if (!editTempName.value.trim()) return uni.showToast({ title: '名称不能为空', icon: 'none' })
	if (manageModal.value.type === 'category') {
		const rawName = categoryList.value[index].name
		categoryList.value[index].name = editTempName.value
		try {
			await handleSaveRoomClassification(categoryList.value[index])
			// eslint-disable-next-line unused-imports/no-unused-vars
		} catch (e) {
			// 保存失败时还原名称
			categoryList.value[index].name = rawName
		}
	} else {
		const rawName = typeList.value[index].name
		typeList.value[index].name = editTempName.value
		try {
			await handleSaveRoomType(typeList.value[index])
			// eslint-disable-next-line unused-imports/no-unused-vars
		} catch (e) {
			// 保存失败时还原名称
			typeList.value[index].name = rawName
		}
	}
	cancelEdit()
}
async function handleSaveRoomClassification(data: Partial<RoomClassificationItem>) {
	const params: RoomClassificationForm = {
		id: data.id,
		storeId: data.storeId || appStore.merchantStoreId!,
		name: data.name!,
		state: 1
	}
	const res = await saveRoomClassification(params)
	if (res.code !== 0) {
		uni.showToast({ title: `保存失败：${res.msg}`, icon: 'none' })
		throw new Error(res.msg)
	}
	fetchRoomClassificationList()
}
async function handleSaveRoomType(data: Partial<RoomClassificationItem>) {
	const params: RoomClassificationForm = {
		id: data.id,
		storeId: data.storeId || appStore.merchantStoreId!,
		name: data.name!,
		state: 1
	}
	const res = await saveRoomType(params)
	if (res.code !== 0) {
		uni.showToast({ title: `保存失败：${res.msg}`, icon: 'none' })
		throw new Error(res.msg)
	}
	fetchRoomTypeList()
}
function deleteItem(index: number) {
	uni.showModal({
		title: '提示',
		content: '确定要删除吗？',
		success: async (res) => {
			if (res.confirm) {
				if (manageModal.value.type === 'category') {
					const rawItem = categoryList.value[index]
					categoryList.value.splice(index, 1)
					if (rawItem.id) {
						try {
							handleDeleteRoomClassificationById(rawItem.id)
							// eslint-disable-next-line unused-imports/no-unused-vars
						} catch (e) {
							categoryList.value.splice(index, 0, rawItem)
						}
					}
				} else {
					const rawItem = typeList.value[index]
					typeList.value.splice(index, 1)
					if (rawItem.id) {
						try {
							handleDeleteRoomTypeById(rawItem.id)
							// eslint-disable-next-line unused-imports/no-unused-vars
						} catch (e) {
							typeList.value.splice(index, 0, rawItem)
						}
					}
				}
				if (editIndex.value === index) cancelEdit()
			}
		}
	})
}
async function handleDeleteRoomClassificationById(id: number) {
	const res = await deleteRoomClassificationById(id)
	if (res.code !== 0) {
		uni.showToast({ title: `删除失败：${res.msg}`, icon: 'none' })
		throw new Error(res.msg)
	}
	fetchRoomClassificationList()
}
async function handleDeleteRoomTypeById(id: number) {
	const res = await deleteRoomTypeById(id)
	if (res.code !== 0) {
		uni.showToast({ title: `删除失败：${res.msg}`, icon: 'none' })
		throw new Error(res.msg)
	}
	fetchRoomTypeList()
}
function handleAddNew() {
	const newItem = { name: '' }
	if (manageModal.value.type === 'category') {
		categoryList.value.push(newItem)
		startEdit(categoryList.value.length - 1, '')
	} else {
		typeList.value.push(newItem)
		startEdit(typeList.value.length - 1, '')
	}
}

// 获取分类列表
async function fetchRoomClassificationList() {
	const res = await getRoomClassificationList(appStore.merchantStoreId!)
	categoryList.value = res.data || []
}

// 获取类型列表
async function fetchRoomTypeList() {
	const res = await getRoomTypeList(appStore.merchantStoreId!)
	typeList.value = res.data || []
}

// 获取场地列表
async function fetchStoreRoomList() {
	const res = await getStoreRoomList(appStore.merchantStoreId!)
	venueList.value = res.data || []
}

// 删除场地
function handleDelete(id: number) {
	uni.showModal({
		title: '提示',
		content: '确定要删除吗？',
		success: async (res) => {
			if (res.confirm) {
				const res = await deleteStoreRoomById(id)
				if (res.code === 0) {
					uni.showToast({ title: '删除成功', icon: 'success' })
					fetchStoreRoomList()
				} else {
					uni.showToast({ title: `删除失败：${res.msg}`, icon: 'none' })
				}
			}
		}
	})
}

function getText(price: { hourStart: number, hourStop: number, price: number }) {
	const start = price.hourStart < 10 ? `0${price.hourStart}` : String(price.hourStart)
	const stop = price.hourStop < 10 ? `0${price.hourStop}` : String(price.hourStop)
	return `${start} ~ ${stop}时，${price.price}元/小时`
}

onShow(() => {
	fetchRoomClassificationList()
	fetchStoreRoomList()
	fetchRoomTypeList()
})
</script>

<template>
	<view>
		<Navbar title="场地列表" :back="true" />
		<view class="yellowBg">
			<view class="tablist">
				<view v-for="(item, index) in switchTab" :key="index" class="tablist-item"
					:class="[item.item === '新增场地' ? 'addVenues' : '']" @click="handleTabClick(item)">
					<view class="item-name">{{ item.item }}</view>
					<image v-show="item.icon" class="item-img" :src="item.icon" mode="aspectFit" />
				</view>
			</view>
		</view>
		<view class="page-wrapper">
			<view class="content">
				<view class="venues-list">
					<view v-for="(item, index) in venueList" :key="index" class="list-card">
						<view class="card-header">
							<text class="text-id">ID.{{ item.id }}</text>
							<text class="text-venue-name">{{ item.name }}</text>
							<view class="del-venue" @click="handleDelete(item.id)">
								<image
									src="https://img.js.design/assets/img/68ea2748c3a1ea0264725e8d.png#3d5393651c1828cbe3713b462d3da930"
									mode="aspectFit" />
							</view>
						</view>

						<view class="divider" />

						<view class="price-status-row">
							<view class="price-tags">
								<view v-for="price of item.price" class="price-tag">
									{{ getText(price) }}
								</view>
							</view>
							<view class="status-badge" :style="getStatusStyle(item.state).style" @click="openStatusModal(item)">
								<text :style="{ color: getStatusStyle(item.state).textColor }">
									{{stateOptions.find(option => option.code === item.state)?.label || item.state}}
								</text>
							</view>
						</view>

						<view class="category-row">
							<view class="cat-tag">{{ item.classificationName }}</view>
							<view v-if="item.typeId" class="cat-tag">
								{{typeList.find(type => type.id === item.typeId)?.name
									|| item.typeId}}
							</view>
							<view class="copy-btn" @click="openCopyModal(item)">复制场地</view>
						</view>

						<view class="action-bar">
							<view class="action-item">
								<view class="icon-circle yellow">
									<image src="@/static/image/merchantPortal/commencement/1.png" mode="aspectFit" />
								</view>
								<text>预定码</text>
							</view>
							<view class="action-item">
								<view class="icon-circle yellow">
									<image src="@/static/image/merchantPortal/commencement/2.png" mode="aspectFit" />
								</view>
								<text>续费码</text>
							</view>
							<view class="action-item" @click="navToEdit(item)">
								<view class="icon-circle yellow">
									<image src="@/static/image/merchantPortal/commencement/10.png" mode="aspectFit" />
								</view>
								<text>场地管理</text>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>

		<ActionPopup v-model:visible="manageModal.visible" :title="manageModal.title" :show-footer="false"
			title-align="left" :is-empty="currentList.length === 0"
			:empty-text="`暂无${manageModal.type === 'category' ? '分类' : '类型'}`">
			<view class="manage-content">
				<view class="white-card-container">
					<view v-for="(item, index) in currentList" :key="index" class="manage-item">
						<view v-if="editIndex === index" class="edit-mode">
							<input v-model="editTempName" class="edit-input" placeholder="请输入名称">
							<view class="actions">
								<view class="act-btn" @click="saveEdit(index)">
									<image :src="save" class="icon placeholder-icon" />
									<text>保存</text>
								</view>
								<view class="divider-v" />
								<view class="act-btn" @click="cancelEdit">
									<image :src="exit" class="icon placeholder-icon" />
									<text>取消</text>
								</view>
							</view>
						</view>
						<view v-else class="view-mode">
							<text class="item-text">{{ item.name }}</text>
							<view class="actions">
								<view class="act-btn" @click="startEdit(index, item.name || '')">
									<image :src="edit" class="icon placeholder-icon" />
									<text>修改</text>
								</view>
								<view class="divider-v" />
								<view class="act-btn" @click="deleteItem(index)">
									<image
										src="https://img.js.design/assets/img/68ea2748c3a1ea0264725e8d.png#3d5393651c1828cbe3713b462d3da930"
										class="icon placeholder-icon" />
									<text>删除</text>
								</view>
							</view>
						</view>
					</view>
				</view>

				<view class="add-btn-wrap">
					<view class="yellow-add-btn" @click="handleAddNew">新增</view>
				</view>
			</view>
		</ActionPopup>

		<ActionPopup v-model:visible="statusModal.visible" title="修改状态" title-align="left" confirm-text="确定"
			cancel-text="取消" @confirm="confirmStatusChange">
			<view class="form-content">
				<view class="white-card-container">
					<view class="form-item">
						<text class="form-label">当前状态</text>
						<picker mode="selector" :range="stateOptions" range-key="label" @change="handleStatusChange">
							<view class="form-input-box select-box">
								<text v-if="statusModal.tempLabel">{{ statusModal.tempLabel }}</text>
								<text v-else class="placeholder">请选择状态</text>
							</view>
						</picker>
					</view>
				</view>
			</view>
		</ActionPopup>

		<ActionPopup v-model:visible="copyModal.visible" title="复制场地" title-align="left" confirm-text="复制" cancel-text="取消"
			@confirm="confirmCopyVenue">
			<view class="form-content">
				<view class="white-card-container">
					<view class="form-item">
						<text class="form-label">场地名称</text>
						<input v-model="copyModal.formData.name" class="form-input-box" placeholder="请输入场地名称">
						<text class="form-helper">保存后将新增一个信息相同的场地</text>
					</view>
					<view class="form-item">
						<text class="form-label">分类</text>
						<picker mode="selector" :range="categoryList" range-key="name" @change="handleCopyCategoryChange">
							<view class="form-input-box select-box">
								<text v-if="copyModal.formData.classification">
									{{categoryList.find(item => item.id
										=== copyModal.formData.classification)?.name}}
								</text>
								<text v-else class="placeholder">请选择</text>
								<image class="arrow-down" src="https://img.js.design/assets/img/691656b2668e1a1795c47946.png"
									mode="aspectFit" />
							</view>
						</picker>
					</view>
					<view class="form-item">
						<text class="form-label">场地类型</text>
						<picker mode="selector" :range="typeList" range-key="name" @change="handleCopyTypeChange">
							<view class="form-input-box select-box">
								<text v-if="copyModal.formData.type">
									{{typeList.find(type => type.id
										=== copyModal.formData.type)?.name || copyModal.formData.type}}
								</text>
								<text v-else class="placeholder">请选择</text>
								<image class="arrow-down" src="https://img.js.design/assets/img/691656b2668e1a1795c47946.png"
									mode="aspectFit" />
							</view>
						</picker>
					</view>
				</view>
			</view>
		</ActionPopup>
	</view>
</template>

<style lang="scss">
page {
	background: rgba(245, 245, 245, 1);
}
</style>

<style lang="scss" scoped>
$uni-color-light-gray: #F5F5F5;

.yellowBg {
	height: 44px;
	opacity: 1;
	background: $uni-color-yellow;
	box-sizing: border-box;
	padding: 0 12px;

	.tablist {
		height: 32px;
		display: flex;
		flex-direction: row;
		justify-content: space-around;
		width: 100%;

		.tablist-item {
			width: auto;
			box-sizing: border-box;
			padding: 8px 10px;
			background: $uni-color-text-write;
			border-radius: 6px;
			display: flex;
			align-items: center;
			color: $uni-color-text-black;

			.item-name {
				font-size: 14px;
				font-weight: 400;
				text-align: left;
			}

			.item-img {
				width: 16px;
				height: 16px;
				margin-left: 8px;
			}

			&.addVenues {
				color: $uni-color-text-write;
				background: rgba(255, 128, 0, 1);
			}
		}
	}
}

.page-wrapper {
	background-color: transparent;
	box-sizing: border-box;
	padding-bottom: calc(env(safe-area-inset-bottom) + 50px + 15px);
	position: relative;
	z-index: 2;
	display: flex;
	flex-direction: column;

	.content {
		margin-top: 14px;
		box-sizing: border-box;
		padding: 0 12px;

		.list-card {
			box-sizing: border-box;
			padding: 12px;
			border-radius: 17px;
			background: $uni-color-text-write;
			margin-bottom: 12px;
			box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.05);

			.card-header {
				display: flex;
				align-items: center;
				height: 24px;
				color: $uni-color-text-black;

				.text-id {
					font-size: 14px;
					font-weight: 400;
				}

				.text-venue-name {
					margin-left: 8px;
					font-size: 16px;
					font-weight: 700;
				}

				.del-venue {
					margin-left: auto;

					>image {
						width: 21px;
						height: 24px;
					}
				}
			}

			.divider {
				width: 100%;
				height: 1px;
				border-top: 1px solid rgba(166, 166, 166, 1);
				margin-top: 14px;
			}

			.price-status-row {
				margin-top: 8px;
				display: flex;
				justify-content: space-between;
				align-items: flex-start;

				.price-tags {
					display: flex;
					gap: 14px;
					flex-wrap: wrap;

					.price-tag {
						padding: 0 8px;
						height: 23px;
						line-height: 21px;
						border-radius: 4px;
						background: rgba(255, 255, 255, 1);
						border: 1px solid $uni-color-text-black;
						font-size: 9px;
						color: $uni-color-text-black;
						box-sizing: border-box;
					}
				}

				.status-badge {
					width: 61px;
					height: 24px;
					border-radius: 13px;
					display: flex;
					align-items: center;
					justify-content: center;
					flex-shrink: 0;

					text {
						font-size: 12px;
						font-weight: 500;
					}
				}
			}

			.category-row {
				margin-top: 12px;
				display: flex;
				align-items: center;

				.cat-tag {
					min-width: 79px;
					padding: 0 8px;
					height: 20px;
					line-height: 20px;
					text-align: center;
					border-radius: 50px;
					background: rgba(255, 249, 194, 1);
					font-size: 12px;
					color: rgba(255, 141, 26, 1);
					margin-right: 8px;
				}

				.copy-btn {
					margin-left: auto;
					width: 76px;
					height: 20px;
					line-height: 18px;
					text-align: center;
					border-radius: 50px;
					border: 1px solid $uni-color-light-gray;
					font-size: 12px;
					color: $uni-color-dark-gray;
					background: #fff;
				}
			}

			.action-bar {
				margin-top: 15px;
				height: 49px;
				border-radius: 8px;
				background: $uni-color-light-gray;
				display: flex;
				justify-content: space-around;
				align-items: center;

				.action-item {
					display: flex;
					align-items: center;

					.icon-circle {
						width: 25px;
						height: 25px;
						border-radius: 50%;
						display: flex;
						align-items: center;
						justify-content: center;

						&.yellow {
							background: $uni-color-yellow;
						}

						image {
							width: 13px;
							height: 13px;
						}
					}

					text {
						margin-left: 8px;
						font-size: 12px;
						color: $uni-color-black;
					}
				}
			}
		}
	}
}

/* --- 弹窗内部通用表单样式 --- */
.form-content {
	padding: 10px 0;

	.form-item {
		margin-bottom: 16px;

		.form-label {
			font-size: 14px;
			font-weight: 700;
			color: $uni-color-text-black;
			margin-bottom: 8px;
			display: block;
		}

		.form-input-box {
			width: 100%;
			height: 40px;
			background: #F2F2F2;
			border-radius: 8px;
			padding: 0 12px;
			font-size: 14px;
			color: $uni-color-text-black;
			display: flex;
			align-items: center;
			box-sizing: border-box;

			&.select-box {
				justify-content: space-between;
			}

			.placeholder {
				color: $uni-color-dark-gray;
			}

			.arrow-down {
				width: 12px;
				height: 12px;
				// background-color: #ccc;
			}
		}

		.form-helper {
			font-size: 10px;
			color: $uni-color-dark-gray;
			margin-top: 4px;
			display: block;
		}
	}
}

.white-card-container {
	background-color: $uni-color-text-write;
	border-radius: 8px;
	padding: 12px;
	margin-bottom: 15px;
}

/* --- 管理列表--- */
.manage-content {
	padding-bottom: 20px;

	.white-card-container {
		.manage-item {
			width: 100%;
			height: 47px;
			border-radius: 8px;
			background: rgba(242, 242, 242, 1);
			margin-bottom: 12px;
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 0 12px;
			box-sizing: border-box;

			.view-mode,
			.edit-mode {
				width: 100%;
				display: flex;
				align-items: center;
				justify-content: space-between;

				.item-text {
					font-size: 14px;
					font-weight: 500;
					color: #000;
				}

				.edit-input {
					flex: 1;
					height: 30px;
					background: #FFF;
					border-radius: 8px;
					padding: 0 10px;
					font-size: 14px;
					margin-right: 15px;
				}

				.actions {
					display: flex;
					align-items: center;

					.divider-v {
						width: 1px;
						height: 12px;
						background: #ccc;
						margin: 0 8px;
					}

					.act-btn {
						display: flex;
						align-items: center;

						text {
							font-size: 12px;
							color: #808080;
						}

						.icon {
							width: 15px;
							height: 15px;
							margin-right: 5px;
						}
					}
				}
			}
		}
	}

	.empty-wrap {
		min-height: 200px;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.list-wrap {
		margin-top: 10px;

	}

	.add-btn-wrap {
		margin-top: 30px;
		display: flex;
		justify-content: center;

		.yellow-add-btn {
			width: 100%;
			height: 44px;
			background: $uni-color-yellow;
			border-radius: 8px;
			font-size: 16px;
			font-weight: 500;
			color: $uni-color-text-black;
			display: flex;
			align-items: center;
			justify-content: center;
		}
	}
}
</style>