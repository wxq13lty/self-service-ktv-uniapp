<script setup lang="ts">
import type { StoreDetailResponse, StoreUserItem } from '@/api/types/store'
import type { GoodsOrderModel, GoodsOrderRequest } from '@/model/GoodsOrderModel'
import type OrderModel from '@/model/OrderModel'
import type { OrderRequest } from '@/model/OrderModel'
import { onShow } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'
import { getReservedOrder, updateOrderUser } from '@/api/home/order'
import { getGoodsOrderList, getStoreList, getStoreUserList } from '@/api/store'
import OrderListCard from '@/components/Merchant/OrderListCard.vue'
import UserSelectPopup from '@/components/merchantPortalWindow/userSelectPopup.vue'
import Navbar from '@/components/navbar/navbar.vue'
import TabbarMerchant from '@/components/TabbamBerchant/tabbarMerchant.vue'

type ActiveDropdown = '' | 'store' | 'status'

interface StoreOption {
	id: number
	name: string
}

interface StatusOption {
	label: string
	value: number
}

const switchTabData = ref(['预定订单', '商品订单'])
const currentTab = ref(0)

const activeDropdown = ref<ActiveDropdown>('')
const storeOptions = ref<StoreOption[]>([
	{
		id: 0,
		name: '全部门店'
	}
])
const selectedStore = ref<StoreOption>(storeOptions.value[0] ?? { id: 0, name: '全部门店' })

const orderStatusOptions = ref<StatusOption[]>([
	{ label: '全部', value: 0 },
	{ label: '未支付', value: 1 },
	{ label: '待消费', value: 2 },
	{ label: '使用中', value: 3 },
	{ label: '已完成', value: 4 },
	{ label: '已取消', value: 5 }
])

const goodsOrderStatusOptions = ref<StatusOption[]>([
	{ label: '全部', value: 0 },
	{ label: '待支付', value: 1 },
	{ label: '已支付', value: 2 },
	{ label: '已完成', value: 3 },
	{ label: '已取消', value: 4 }
])

const selectedOrderStatus = ref<StatusOption>(orderStatusOptions.value[0] ?? { label: '全部', value: 0 })
const selectedGoodsOrderStatus = ref<StatusOption>(goodsOrderStatusOptions.value[0] ?? { label: '全部', value: 0 })

const selectedStatus = computed(() => {
	const isOrderTab = currentTab.value === 0
	return {
		options: isOrderTab ? orderStatusOptions.value : goodsOrderStatusOptions.value,
		selectedValue: isOrderTab ? selectedOrderStatus.value : selectedGoodsOrderStatus.value
	}
})

const startDate = ref('')
const endDate = ref('')
const bookingOrderListAll = ref<any[]>([])
const goodsOrderListAll = ref<any[]>([])

function handleStartDateChange(e: any) {
	startDate.value = e.detail.value
}

function handleEndDateChange(e: any) {
	endDate.value = e.detail.value
}

function toggleDropdown(type: ActiveDropdown) {
	activeDropdown.value = activeDropdown.value === type ? '' : type
}

function closeDropdown() {
	activeDropdown.value = ''
}

function selectStore(item: StoreOption) {
	selectedStore.value = item
	closeDropdown()
	fetchCurrentTabList()
}

function selectStatus(item: StatusOption) {
	if (currentTab.value === 0) {
		selectedOrderStatus.value = item
	} else {
		selectedGoodsOrderStatus.value = item
	}
	closeDropdown()
}

function changeTab(index: number) {
	currentTab.value = index
	closeDropdown()
	fetchCurrentTabList()
}

function getRequestStoreId() {
	if (selectedStore.value.id > 0) {
		return selectedStore.value.id
	}
	return undefined
}

function extractRecords<T>(res: any): T[] {
	const data = res?.data
	if (Array.isArray(data?.records)) return data.records as T[]
	if (Array.isArray(data?.list)) return data.list as T[]
	if (Array.isArray(data?.data)) return data.data as T[]
	if (Array.isArray(data)) return data as T[]
	return []
}

function normalizeGoodsVOS(goodsVOS: any[] = []) {
	return goodsVOS.map((goods: any) => ({
		...goods,
		name: goods.name ?? goods.goodsName ?? '商品',
		spec: goods.spec ?? (Array.isArray(goods.specName) ? goods.specName.join('/') : (goods.specName ?? '-')),
		num: goods.num ?? 0
	}))
}

function normalizeBookingOrderList(list: OrderModel[]) {
	return list.map((item: any) => ({
		...item,
		source: item.source ?? item.orderSource,
		goodsVOS: normalizeGoodsVOS(item.goodsVOS || [])
	}))
}

function normalizeGoodsOrderList(list: GoodsOrderModel[]) {
	return list.map((item: any) => ({
		...item,
		source: item.source ?? item.orderSource,
		pickupCode: item.pickupCode ?? item.pickCode,
		goodsVOS: normalizeGoodsVOS(item.goodsVOS || [])
	}))
}

async function fetchOrderList() {
	const request: OrderRequest = {
		page: 1,
		size: 50
	}
	const requestStoreId = getRequestStoreId()
	if (requestStoreId) {
		request.storeId = requestStoreId
	}
	const res = await getReservedOrder(request)
	if (res.code !== 0) {
		bookingOrderListAll.value = []
		return
	}
	const list = extractRecords<OrderModel>(res)
	bookingOrderListAll.value = normalizeBookingOrderList(list)
}

async function fetchGoodsOrderList() {
	const request: GoodsOrderRequest = {
		page: 1,
		size: 50
	}
	const requestStoreId = getRequestStoreId()
	if (requestStoreId) {
		request.storeId = requestStoreId
	}
	const res = await getGoodsOrderList(request)
	if (res.code !== 0) {
		goodsOrderListAll.value = []
		return
	}
	const list = extractRecords<GoodsOrderModel>(res)
	goodsOrderListAll.value = normalizeGoodsOrderList(list)
}

function fetchCurrentTabList() {
	if (currentTab.value === 0) {
		fetchOrderList()
		return
	}
	fetchGoodsOrderList()
}

// 获取门店列表
async function fetchStoreList() {
	const response = await getStoreList()
	const stores = response.code === 0 && Array.isArray(response.data)
		? response.data as StoreDetailResponse[]
		: []
	const merged = new Map<number, StoreOption>()
	merged.set(0, { id: 0, name: '全部门店' })
	stores.forEach((store) => {
		merged.set(store.id, { id: store.id, name: store.name })
	})
	storeOptions.value = Array.from(merged.values())
	// 如果当前选中的门店不在列表中，重置为"全部门店"
	if (!merged.has(selectedStore.value.id)) {
		selectedStore.value = storeOptions.value[0] ?? { id: 0, name: '全部门店' }
	}
}

// 页面显示时触发
onShow(() => {
	fetchStoreList()
	fetchCurrentTabList()
})

// 按日期范围筛选订单
function filterByDateRange<T extends { createTime?: string }>(list: T[]) {
	if (!startDate.value && !endDate.value) return list
	return list.filter((item) => {
		const orderDate = item.createTime ? item.createTime.split(' ')[0] : undefined
		if (!orderDate) return false
		const matchStart = !startDate.value || orderDate >= startDate.value
		const matchEnd = !endDate.value || orderDate <= endDate.value
		return matchStart && matchEnd
	})
}

// 按状态筛选订单
function filterByStatus<T extends { orderStatus?: number }>(list: T[], statusValue: number) {
	if (!statusValue) return list
	return list.filter(item => item.orderStatus === statusValue)
}

// 筛选后的预定订单列表（仅状态和日期筛选，门店筛选由后端处理）
const filteredBookingOrderList = computed(() => {
	const statusVal = selectedOrderStatus.value.value
	const newList = filterByStatus(bookingOrderListAll.value, statusVal)
	return filterByDateRange(newList)
})

// 筛选后的商品订单列表（仅状态和日期筛选，门店筛选由后端处理）
const filteredGoodsOrderList = computed(() => {
	const statusVal = selectedGoodsOrderStatus.value.value
	const newList = filterByStatus(goodsOrderListAll.value, statusVal)
	return filterByDateRange(newList)
})

// 跳转到订单详情页
function goDetail(type: string, id: number | string | undefined) {
	if (!id) return
	uni.navigateTo({
		url: `/pagesSub/merchantPortal/orderDetail/orderDetail?type=${type}&id=${id}`
	})
}

// ---- 更改下单人 ----
const showUserPopup = ref(false)
const userList = ref<StoreUserItem[]>([])
const currentChangeOrder = ref<any>(null)

// 点击"更改"按钮
async function handleChangeUser(orderData: any) {
	currentChangeOrder.value = orderData
	await loadUserList('')
	showUserPopup.value = true
}

// 加载用户列表（获取所有用户，不限制门店）
async function loadUserList(phone: string) {
	try {
		const res = await getStoreUserList({ phone, page: 1, pageSize: 50 })
		if (res.code === 0 && res.data) {
			userList.value = Array.isArray(res.data.list) ? res.data.list : []
		} else {
			userList.value = []
		}
	} catch {
		userList.value = []
	}
}

// 搜索用户
function handleUserSearch(phone: string) {
	loadUserList(phone)
}

// 选择用户后调用修改接口
async function handleUserSelect(user: StoreUserItem) {
	const order = currentChangeOrder.value
	if (!order?.id || !user.id) return
	uni.showLoading({ title: '修改中...' })
	try {
		const res = await updateOrderUser(order.id, user.id)
		uni.hideLoading()
		if (res.code === 0) {
			uni.showToast({ title: '修改成功', icon: 'success' })
			fetchCurrentTabList()
		} else {
			uni.showToast({ title: res.msg || '修改失败', icon: 'none' })
		}
	} catch {
		uni.hideLoading()
		uni.showToast({ title: '修改失败', icon: 'none' })
	}
}
</script>

<template>
	<view class="container">
		<Navbar title=" " :back="true" />

		<view class="switchTab">
			<view v-for="(item, index) in switchTabData" :key="index" class="switch-item"
				:style="{ width: `${100 / switchTabData.length}%` }" @click="changeTab(index)">
				<view class="tab-content-wrap">
					<text class="tab-text" :class="[currentTab === index ? 'active' : 'inactive']">
						{{ item }}
					</text>
					<view v-if="currentTab === index" class="tab-line" />
				</view>
			</view>
		</view>

		<view class="search-filter-section">
			<view class="filter-row row-1">
				<!-- 门店下拉 -->
				<view class="filter-box store-box" @click.stop="toggleDropdown('store')">
					<text class="placeholder">
						{{ selectedStore.name || '请选择门店' }}
					</text>
					<image class="arrow-icon" src="/static/image/merchantPortal/commencement/toright.png"
						mode="aspectFit" />

					<view v-if="activeDropdown === 'store'" class="dropdown-options">
						<view v-for="item in storeOptions" :key="`${item.id}`" class="option-item"
							:class="{ active: item.id === selectedStore.id }" @click.stop="selectStore(item)">
							{{ item.name }}
						</view>
					</view>
				</view>

				<!-- 状态下拉 -->
				<view class="filter-box small-box" @click.stop="toggleDropdown('status')">
					<text class="placeholder-small">{{ selectedStatus.selectedValue.label }}</text>
					<image class="arrow-icon-small" src="/static/image/merchantPortal/commencement/toright.png"
						mode="aspectFit" />

					<view v-if="activeDropdown === 'status'" class="dropdown-options">
						<view v-for="item in selectedStatus.options" :key="item.value" class="option-item"
							:class="{ active: item.value === selectedStatus.selectedValue.value }"
							@click.stop="selectStatus(item)">
							{{ item.label }}
						</view>
					</view>
				</view>

				<view class="filter-box small-box">
					<text class="placeholder-small">默认</text>
					<image class="arrow-icon-small" src="/static/image/merchantPortal/commencement/toright.png"
						mode="aspectFit" />
				</view>
			</view>

			<view class="filter-row row-2">
				<picker class="filter-picker" mode="date" :value="startDate" @change="handleStartDateChange">
					<view class="date-box">
						<text class="placeholder-small" :class="[startDate ? 'selected' : '']">
							{{ startDate || '开始日期'
							}}
						</text>
						<image class="calendar-icon" src="/static/image/merchantPortal/commencement/date.png"
							mode="aspectFit" />
					</view>
				</picker>
				<picker class="filter-picker" mode="date" :value="endDate" @change="handleEndDateChange">
					<view class="date-box">
						<text class="placeholder-small" :class="[endDate ? 'selected' : '']">
							{{ endDate || '截止日期'
							}}
						</text>
						<image class="calendar-icon" src="/static/image/merchantPortal/commencement/date.png"
							mode="aspectFit" />
					</view>
				</picker>
			</view>

			<!-- 下拉遮罩，用于点击收起下拉 -->
			<view v-if="activeDropdown" class="dropdown-mask" @click="closeDropdown" />
		</view>

		<view class="page-wrapper">
			<view class="content">
				<view v-if="currentTab === 0">
					<OrderListCard v-for="(item, index) in filteredBookingOrderList" :key="index" order-type="booking"
						:order-data="item" @card-click="goDetail('booking', item.id)" @change-user="handleChangeUser" />
				</view>

				<view v-else>
					<OrderListCard v-for="(item, index) in filteredGoodsOrderList" :key="index" order-type="goods"
						:order-data="item" @card-click="goDetail('goods', item.id)" @change-user="handleChangeUser" />
				</view>
			</view>
		</view>

		<TabbarMerchant />

		<UserSelectPopup v-model:visible="showUserPopup" :user-list="userList" @select="handleUserSelect"
			@search="handleUserSearch" />
	</view>
</template>

<style lang="scss">
page {
	background: rgba(245, 245, 245, 1);
	display: flex;
	flex-direction: column;
	height: 100%;
}
</style>

<style lang="scss" scoped>
.container {
	display: flex;
	flex-direction: column;
	height: 100%;
}

/* Tab 切换部分 */
.switchTab {
	display: flex;
	height: 50px;
	background-color: $uni-color-yellow;
	flex-shrink: 0;

	.switch-item {
		display: flex;
		justify-content: center;
		align-items: flex-end; // 让内容靠下，方便定位线条
		height: 100%;
		padding-bottom: 8px; // 留出底部空间
		box-sizing: border-box;

		.tab-content-wrap {
			display: flex;
			flex-direction: column;
			align-items: center;
			position: relative;

			.tab-text {
				font-size: 16px;
				font-weight: 400;
				color: $uni-color-text-black;
				margin-bottom: 6px;

				&.active {
					font-size: 18px;
					font-weight: 500;
					color: $uni-color-text-black;
				}

				&.inactive {
					color: rgba(56, 56, 56, 0.6);
				}
			}

			.tab-line {
				width: 100%; // 线条宽度
				height: 2px;
				background-color: $uni-color-text-black;
				border-radius: 2px;
				position: absolute;
				bottom: 0px; // 贴底
			}
		}
	}
}

.search-filter-section {
	// height: 90px;
	background: #FFFFFF;
	padding: 12px;
	// box-sizing: border-box;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	flex-shrink: 0;
	position: relative;
	z-index: 10;

	.filter-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 10px;

		&.row-1 {
			height: 30px;

			.filter-box {
				height: 100%;
				border: 1px solid rgba(166, 166, 166, 0.5);
				border-radius: 4px;
				display: flex;
				align-items: center;
				justify-content: space-between;
				padding: 0 8px;
				box-sizing: border-box;
				position: relative;
				background: #fff;
				z-index: 101;

				&.store-box {
					flex: 2;
				}

				&.small-box {
					flex: 1;
				}

				.placeholder {
					font-size: 16px;
					font-weight: 400;
					color: $uni-color-black;
					white-space: nowrap;
					overflow: hidden;
					text-overflow: ellipsis;
				}

				.placeholder-small {
					font-size: 14px;
					font-weight: 400;
					color: $uni-color-midulle-gray;
				}

				.arrow-icon {
					width: 10px;
					height: 10px;
					flex-shrink: 0;
					transform: rotate(90deg);
					margin-left: 4px;
				}

				.arrow-icon-small {
					width: 8px;
					height: 8px;
					flex-shrink: 0;
					transform: rotate(90deg);
					margin-left: 4px;
				}
			}
		}

		/* 第二行 */
		&.row-2 {
			margin-top: 10px; // 间距

			.filter-picker {
				flex: 1;
			}

			.date-box {
				flex: 1;
				height: 32px;
				border: 1px solid rgba(166, 166, 166, 0.5);
				border-radius: 4px;
				display: flex;
				align-items: center;
				justify-content: space-between;
				padding: 5px 12px;
				box-sizing: border-box;

				.placeholder-small {
					font-size: 14px;
					font-weight: 400;
					color: $uni-color-midulle-gray;

					&.selected {
						color: $uni-color-black;
					}
				}

				.calendar-icon {
					width: 12px;
					height: 12px;
				}
			}
		}
	}

	.dropdown-options {
		position: absolute;
		top: 32px;
		left: -1px;
		right: -1px;
		background: #FFF;
		border: 1px solid #EEE;
		border-radius: 4px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
		max-height: 220px;
		overflow-y: auto;
		z-index: 102;
	}

	.option-item {
		padding: 8px 10px;
		font-size: 14px;
		color: #333;

		&.active {
			font-weight: 600;
			background: #FFF9E6;
		}
	}

	.dropdown-mask {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: transparent;
		z-index: 100;
	}
}

.page-wrapper {
	flex: 1; // 占据剩余高度
	background-color: transparent;
	box-sizing: border-box;
	padding: 12px;
	padding-bottom: calc(env(safe-area-inset-bottom) + $tabbar-height + 15px);
	overflow-y: auto;

	.content {
		.placeholder-content {
			text-align: center;
			margin-top: 50px;
			color: #999;
			font-size: 16px;
		}
	}
}
</style>