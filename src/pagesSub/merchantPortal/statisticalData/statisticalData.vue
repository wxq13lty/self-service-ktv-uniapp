<script setup lang="ts">
import type { StoreDetailResponse } from '@/api/store'
import type { MerchantStoreDetailResponse, OrderStatisticsVO } from '@/api/types/store'
import { onPullDownRefresh } from '@dcloudio/uni-app'
import { computed, onMounted, ref } from 'vue'
import { getOrderStatistics, getStoreBusinessSituation, getStoreList } from '@/api/store'
import Navbar from '@/components/navbar/navbar.vue'
import { useAppStore } from '@/stores/app'
import { formatDate } from '@/utils/initTimer'

const appStore = useAppStore()

// --- 门店切换逻辑 ---
const storeList = ref<StoreDetailResponse[]>([])
const currentStore = ref<StoreDetailResponse>()
const showStoreSelector = ref(false)

/**
 * 打开门店选择弹窗
 */
function openStoreSelector() {
	showStoreSelector.value = true
}

/**
 * 切换门店
 * @param store - 选中的门店
 */
function handleSwitchStore(store: StoreDetailResponse) {
	appStore.setMerchantStoreId(store.id)
	currentStore.value = store
	showStoreSelector.value = false
	uni.showToast({ title: `已切换至：${store.name}`, icon: 'none' })
	// 切换门店后重新获取统计数据
	fetchBusinessData()
	fetchVenueStatistics()
}

/**
 * 获取门店列表
 */
async function fetchStoreList() {
	try {
		const res = await getStoreList()
		storeList.value = res.data || []
		if (storeList.value.length > 0) {
			currentStore.value = storeList.value[0]
			appStore.setMerchantStoreId(currentStore.value?.id || null)
		}
	} catch (e) {
		console.error(e)
		uni.showToast({ title: '加载门店信息失败', icon: 'none' })
	}
}

onMounted(() => {
	fetchStoreList().then(() => {
		fetchBusinessData()
		fetchVenueStatistics()
	})
})

onPullDownRefresh(async () => {
	try {
		await Promise.all([
			fetchBusinessData(),
			fetchVenueStatistics()
		])
	} finally {
		uni.stopPullDownRefresh()
	}
})

// --- 营业数据 ---
const businessData = ref<MerchantStoreDetailResponse>()
const isLoading = ref(false)

// 核心统计数据（订单数量、总收入）
const coreStats = computed(() => [
	{ label: '订单数量', value: businessData.value?.totalOrderNum || 0 },
	{ label: '总收入 (元)', value: businessData.value?.totalAmount || 0 }
])

// 次级统计数据（充值、预定、商品收入）
const subStats = computed(() => [
	{ label: '充值收入', value: businessData.value?.balanceIncome || 0 },
	{ label: '预定收入', value: businessData.value?.orderIncome || 0 },
	{ label: '商品收入', value: businessData.value?.goodsIncome || 0 }
])

// 详细网格数据
const detailGridData = computed(() => [
	{ label: '门店新客', value: `${businessData.value?.newUser || 0}位` },
	{ label: '新增会员', value: `${businessData.value?.newMember || 0}位` },
	{ label: '复购客户', value: `${businessData.value?.oldMember || 0}位` },
	{ label: '余额支付', value: `¥ ${(businessData.value?.balancePay || 0).toFixed(2)}` },
	{ label: '团购支付', value: `¥ ${(businessData.value?.tuanGou || 0).toFixed(2)}` },
	{ label: '平台收入', value: `¥ ${(businessData.value?.platformPay || 0).toFixed(2)}` }
])

// --- 1. 营业概况数据 ---
const timeTabs = ref(['今天', '昨天', '近七天', '本月', '上月', '全部'])
const currentOverviewTab = ref(0)
const currentVenueTab = ref(0)

// 日期选择器数据 - 营业概况
const overviewStartDate = ref(formatDate(new Date()))
const overviewEndDate = ref(formatDate(new Date()))

function getRangeDatesByTab(index: number) {
	const now = new Date()
	const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
	let startDate: Date
	let endDate: Date = today

	switch (index) {
		case 0:
			startDate = today
			endDate = today
			break
		case 1:
			startDate = new Date(today.getTime() - 24 * 60 * 60 * 1000)
			endDate = startDate
			break
		case 2:
			startDate = new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000)
			endDate = today
			break
		case 3:
			startDate = new Date(now.getFullYear(), now.getMonth(), 1)
			endDate = today
			break
		case 4:
			startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
			endDate = new Date(now.getFullYear(), now.getMonth(), 0)
			break
		case 5:
			startDate = new Date(2000, 0, 1)
			endDate = today
			break
		default:
			startDate = today
			endDate = today
			break
	}

	return { startDate, endDate }
}

function syncDateRange(startDateRef: { value: string }, endDateRef: { value: string }, startDate: Date, endDate: Date) {
	startDateRef.value = formatDate(startDate)
	endDateRef.value = formatDate(endDate)
}

/**
 * 处理营业概况开始日期变化
 */
function onOverviewStartDateChange(e: { detail: { value: string } }) {
	overviewStartDate.value = e.detail.value
	// 如果开始日期晚于结束日期，调整结束日期
	if (new Date(overviewStartDate.value) > new Date(overviewEndDate.value)) {
		overviewEndDate.value = overviewStartDate.value
	}
	// 取消Tab选中状态
	currentOverviewTab.value = -1
	fetchBusinessData()
}

/**
 * 处理营业概况结束日期变化
 */
function onOverviewEndDateChange(e: { detail: { value: string } }) {
	overviewEndDate.value = e.detail.value
	// 如果结束日期早于开始日期，调整开始日期
	if (new Date(overviewEndDate.value) < new Date(overviewStartDate.value)) {
		overviewStartDate.value = overviewEndDate.value
	}
	// 取消Tab选中状态
	currentOverviewTab.value = -1
	fetchBusinessData()
}

/**
 * 切换时间标签
 * @param index - 选中的时间标签索引
 */
function handleTimeTabChange(index: number) {
	currentOverviewTab.value = index
	const { startDate, endDate } = getRangeDatesByTab(index)
	syncDateRange(overviewStartDate, overviewEndDate, startDate, endDate)
	fetchBusinessData()
}

/**
 * 根据当前选中的时间标签计算开始和结束时间
 * @returns { startTime: number, endTime: number } 格式：毫秒时间戳（13位），当天0点0分0秒
 */
const timeRange = computed(() => {
	const { startDate, endDate } = currentOverviewTab.value === -1
		? { startDate: new Date(overviewStartDate.value), endDate: new Date(overviewEndDate.value) }
		: getRangeDatesByTab(currentOverviewTab.value)

	return {
		startTime: startDate.getTime(),
		endTime: endDate.getTime()
	}
})

/**
 * 获取门店营业数据
 * 根据 currentOverviewTab 自动计算时间范围
 */
async function fetchBusinessData() {
	if (!currentStore.value?.id) return

	isLoading.value = true
	try {
		const res = await getStoreBusinessSituation({
			storeId: currentStore.value.id,
			startTime: timeRange.value.startTime.toString(),
			endTime: timeRange.value.endTime.toString()
		})
		businessData.value = res.data
	} catch (error) {
		console.error('获取营业数据失败:', error)
		uni.showToast({ title: '获取营业数据失败', icon: 'none' })
	} finally {
		isLoading.value = false
	}
}

// --- 3. 场地统计列表 ---
// 日期选择器数据 - 场地统计
const venueStartDate = ref(formatDate(new Date()))
const venueEndDate = ref(formatDate(new Date()))

/**
 * 处理场地统计开始日期变化
 */
function onVenueStartDateChange(e: { detail: { value: string } }) {
	venueStartDate.value = e.detail.value
	if (new Date(venueStartDate.value) > new Date(venueEndDate.value)) {
		venueEndDate.value = venueStartDate.value
	}
	// 取消Tab选中状态
	currentVenueTab.value = -1
	fetchVenueStatistics()
}

/**
 * 处理场地统计结束日期变化
 */
function onVenueEndDateChange(e: { detail: { value: string } }) {
	venueEndDate.value = e.detail.value
	if (new Date(venueEndDate.value) < new Date(venueStartDate.value)) {
		venueStartDate.value = venueEndDate.value
	}
	// 取消Tab选中状态
	currentVenueTab.value = -1
	fetchVenueStatistics()
}

const venueList = ref<OrderStatisticsVO[]>([])
const venueVisibleCount = ref(5)
const venueLoadingMore = ref(false)
const venueTouchStartY = ref(0)
const venueTouchEndY = ref(0)
const venueRowHeight = 36
const venueListHeight = computed(() => `${Math.min(venueList.value.length, 5) * venueRowHeight}px`)
const visibleVenueList = computed(() => venueList.value.slice(0, venueVisibleCount.value))

/**
 * 获取场地统计数据
 */
async function fetchVenueStatistics(resetVisibleCount = true) {
	if (!currentStore.value?.id) return

	try {
		const res = await getOrderStatistics({
			storeId: currentStore.value.id,
			startTime: new Date(venueStartDate.value).getTime().toString(),
			endTime: new Date(venueEndDate.value).getTime().toString()
		})
		venueList.value = res.data || []
		if (resetVisibleCount) {
			venueVisibleCount.value = 5
		}
	} catch (error) {
		console.error('获取场地统计数据失败:', error)
		uni.showToast({ title: '获取场地统计数据失败', icon: 'none' })
	}
}

function loadMoreVenue() {
	if (venueVisibleCount.value >= venueList.value.length || venueLoadingMore.value) return
	venueLoadingMore.value = true
	venueVisibleCount.value += 5
	venueLoadingMore.value = false
}

function handleVenueTouchStart(e: any) {
	venueTouchStartY.value = e.changedTouches?.[0]?.clientY || 0
}

function handleVenueTouchEnd(e: any) {
	venueTouchEndY.value = e.changedTouches?.[0]?.clientY || 0
	const diffY = venueTouchStartY.value - venueTouchEndY.value
	if (diffY > 30) {
		loadMoreVenue()
	}
}

/**
 * 切换场地统计时间标签
 * @param index - 选中的时间标签索引
 */
function handleVenueTabChange(index: number) {
	currentVenueTab.value = index
	const { startDate, endDate } = getRangeDatesByTab(index)
	syncDateRange(venueStartDate, venueEndDate, startDate, endDate)
	fetchVenueStatistics()
}

// --- 4. 收入记录 ---
const categoryTabs = ref(['预定', '商品', '充值'])
const currentCategoryTab = ref(0)

// 日期选择器数据 - 收入记录
const incomeStartDate = ref(formatDate(new Date()))
const incomeEndDate = ref(formatDate(new Date()))

/**
 * 处理收入记录开始日期变化
 */
function onIncomeStartDateChange(e: { detail: { value: string } }) {
	incomeStartDate.value = e.detail.value
	if (new Date(incomeStartDate.value) > new Date(incomeEndDate.value)) {
		incomeEndDate.value = incomeStartDate.value
	}
}

/**
 * 处理收入记录结束日期变化
 */
function onIncomeEndDateChange(e: { detail: { value: string } }) {
	incomeEndDate.value = e.detail.value
	if (new Date(incomeEndDate.value) < new Date(incomeStartDate.value)) {
		incomeStartDate.value = incomeEndDate.value
	}
}

const incomeList = ref([
	{
		avatar: 'https://img.js.design/assets/img/621dd35e12817d624101831b.jpg',
		nickname: '微信昵称',
		isVip: true,
		amount: 678,
		desc: '用户：xxxxxxxxxx订单续费成功，微信支付xxxx元，续订时长xxx，原订单原号123123123123123',
		type: '门店预约-续单',
		time: '2025-10-17 12:12:11'
	},
	{
		avatar: 'https://img.js.design/assets/img/621dd35e12817d624101831b.jpg',
		nickname: '微信昵称',
		isVip: false,
		amount: 100,
		desc: '用户购买商品支付成功',
		type: '商品消费',
		time: '2025-10-17 14:20:00'
	}
])

// --- 帮助提示弹窗逻辑 ---
const showHelpPopup = ref(false)
const currentHelpContent = ref('')

const helpContents = {
	orderCount: '订单数量：统计所选时间范围内的总订单数，包括已完成和进行中的订单',
	totalIncome: '总收入：统计所选时间范围内的所有收入金额（元）',
	rechargeIncome: '充值收入：用户账户余额充值的金额',
	orderIncome: '预定收入：用户预约场地产生的收入',
	goodsIncome: '商品收入：用户购买商品产生的收入',
	newUser: '门店新客：首次到店消费的用户数量',
	newMember: '新增会员：新注册成为会员的用户数量',
	oldMember: '复购客户：再次到店消费的老客户数量',
	balancePay: '余额支付：用户使用账户余额支付的金额',
	tuanGou: '团购支付：用户使用团购券支付的金额',
	platformPay: '平台收入：通过平台支付的总金额'
} as const

const detailHelpKeys: Array<keyof typeof helpContents> = [
	'newUser',
	'newMember',
	'oldMember',
	'balancePay',
	'tuanGou',
	'platformPay'
]

/**
 * 显示帮助提示弹窗
 * @param type - 帮助内容类型
 */
function showHelp(type: keyof typeof helpContents) {
	currentHelpContent.value = helpContents[type] || '暂无说明'
	showHelpPopup.value = true
}

/**
 * 关闭帮助提示弹窗
 */
function closeHelpPopup() {
	showHelpPopup.value = false
	currentHelpContent.value = ''
}
</script>

<template>
	<Navbar title=" " :back="true" />
	<view class="yellowBg" />
	<view class="page-wrapper">
		<view class="content">
			<view class="section-card">
				<view class="store-header">
					<text class="store-title">{{ currentStore?.name || '全部门店' }}</text>
					<view class="switch-btn" @click="openStoreSelector">切换门店</view>
				</view>
				<view class="heLine" />
				<view class="section-header">
					<view class="title-wrap">
						<view class="bg-bar" />
						<text class="title-text">营业概况</text>
					</view>
					<view class="date-picker-row">
						<image class="help-icon"
							src="https://img.js.design/assets/img/68f9d65537bf0cc7b9a0dfa8.png#48ac2aa871c1b3a3c005a6a6ceca2a78"
							@click="showHelp('orderCount')" />
						<picker mode="date" :value="overviewStartDate" @change="onOverviewStartDateChange">
							<view class="date-input">
								<text>{{ overviewStartDate }}</text>
								<image class="calendar-icon" src="/static/image/merchantPortal/commencement/date.png"
									mode="aspectFit" />
							</view>
						</picker>
						<text class="separator">—</text>
						<picker mode="date" :value="overviewEndDate" @change="onOverviewEndDateChange">
							<view class="date-input">
								<text>{{ overviewEndDate }}</text>
								<image class="calendar-icon" src="/static/image/merchantPortal/commencement/date.png"
									mode="aspectFit" />
							</view>
						</picker>
					</view>
				</view>

				<view class="time-tabs">
					<text v-for="(tab, index) in timeTabs" :key="index" class="tab-item"
						:class="{ active: currentOverviewTab === index }" @click="handleTimeTabChange(index)">
						{{ tab }}
					</text>
				</view>

				<view class="core-stats">
					<view v-for="(item, index) in coreStats" :key="index" class="stat-col"
						:class="{ 'border-right': index === 0 }">
						<text class="num orange">{{ item.value }}</text>
						<view class="label-row">
							<text class="label">{{ item.label }}</text>
							<image class="help-icon-small"
								src="https://img.js.design/assets/img/68f9d65537bf0cc7b9a0dfa8.png#48ac2aa871c1b3a3c005a6a6ceca2a78"
								@click="showHelp(index === 0 ? 'orderCount' : 'totalIncome')" />
						</view>
					</view>
				</view>

				<view class="sub-stats">
					<view v-for="(item, index) in subStats" :key="index" class="sub-item">
						<text class="val">¥ {{ item.value.toFixed(2) }}</text>
						<view class="label-row">
							<text class="label">{{ item.label }}</text>
							<image class="help-icon-small"
								src="https://img.js.design/assets/img/68f9d65537bf0cc7b9a0dfa8.png#48ac2aa871c1b3a3c005a6a6ceca2a78"
								@click="showHelp(index === 0 ? 'rechargeIncome' : index === 1 ? 'orderIncome' : 'goodsIncome')" />
						</view>
					</view>
				</view>
			</view>

			<view class="section-card detail-grid-card">
				<view class="grid-container">
					<view v-for="(item, index) in detailGridData" :key="index" class="grid-item"
						:class="{ 'no-border': (index + 1) % 3 === 0 }"
						@click="showHelp(detailHelpKeys[index] ?? 'newUser')">
						<text class="grid-val">{{ item.value }}</text>
						<view class="label-row">
							<text class="grid-label">{{ item.label }}</text>
							<image class="help-icon-small"
								src="https://img.js.design/assets/img/68f9d65537bf0cc7b9a0dfa8.png#48ac2aa871c1b3a3c005a6a6ceca2a78" />
						</view>
					</view>
				</view>
			</view>

			<view class="section-card">
				<view class="section-header">
					<view class="title-wrap">
						<view class="bg-bar" />
						<text class="title-text">场地统计</text>
					</view>
					<view class="date-picker-row">
						<image class="help-icon"
							src="https://img.js.design/assets/img/68f9d65537bf0cc7b9a0dfa8.png#48ac2aa871c1b3a3c005a6a6ceca2a78"
							@click="showHelp('orderIncome')" />
						<picker mode="date" :value="venueStartDate" @change="onVenueStartDateChange">
							<view class="date-input">
								<text>{{ venueStartDate }}</text>
								<image class="calendar-icon" src="/static/image/merchantPortal/commencement/date.png"
									mode="aspectFit" />
							</view>
						</picker>
						<text class="separator">—</text>
						<picker mode="date" :value="venueEndDate" @change="onVenueEndDateChange">
							<view class="date-input">
								<text>{{ venueEndDate }}</text>
								<image class="calendar-icon" src="/static/image/merchantPortal/commencement/date.png"
									mode="aspectFit" />
							</view>
						</picker>
					</view>
				</view>

				<view class="time-tabs">
					<text v-for="(tab, index) in timeTabs" :key="index" class="tab-item"
						:class="{ active: currentVenueTab === index }" @click="handleVenueTabChange(index)">
						{{ tab }}
					</text>
				</view>

				<scroll-view v-if="venueList.length" class="venue-list" :style="{ height: venueListHeight }" :scroll-y="true"
					:lower-threshold="80" enhanced :scroll-with-animation="true" :show-scrollbar="false"
					@touchstart="handleVenueTouchStart" @touchend="handleVenueTouchEnd"
					@touchmove.stop.prevent @scrolltolower="loadMoreVenue">
					<view v-for="(item, index) in visibleVenueList" :key="index" class="venue-row">
						<text class="v-name">{{ item.roomName }}</text>
						<text class="v-val">平均每日{{ item.avgHour }}小时</text>
					</view>
					<view v-if="venueVisibleCount < venueList.length" class="venue-scroll-trigger" />
				</scroll-view>
				<view v-else class="empty-state">
					<text class="empty-text">暂无数据</text>
				</view>
			</view>

			<view class="section-card">
				<view class="section-header mb-10">
					<view class="title-wrap">
						<view class="bg-bar" />
						<text class="title-text">收入记录</text>
					</view>
					<view class="date-picker-row">
						<image class="help-icon"
							src="https://img.js.design/assets/img/68f9d65537bf0cc7b9a0dfa8.png#48ac2aa871c1b3a3c005a6a6ceca2a78"
							@click="showHelp('goodsIncome')" />
						<picker mode="date" :value="incomeStartDate" @change="onIncomeStartDateChange">
							<view class="date-input">
								<text>{{ incomeStartDate }}</text>
								<image class="calendar-icon" src="/static/image/merchantPortal/commencement/date.png"
									mode="aspectFit" />
							</view>
						</picker>
						<text class="separator">—</text>
						<picker mode="date" :value="incomeEndDate" @change="onIncomeEndDateChange">
							<view class="date-input">
								<text>{{ incomeEndDate }}</text>
								<image class="calendar-icon" src="/static/image/merchantPortal/commencement/date.png"
									mode="aspectFit" />
							</view>
						</picker>
					</view>
				</view>

				<view class="category-tabs">
					<view v-for="(cat, index) in categoryTabs" :key="index" class="cat-item"
						:class="{ active: currentCategoryTab === index }" @click="currentCategoryTab = index">
						{{ cat }}
						<view v-if="currentCategoryTab === index" class="line" />
					</view>
				</view>

				<view class="income-list">
					<template v-if="incomeList.length">
						<view v-for="(item, index) in incomeList" :key="index" class="income-card">
							<view class="card-top">
								<view class="user-info">
									<view class="avatar" :style="{ backgroundImage: `url(${item.avatar})` }">
										<view v-if="item.isVip" class="vip-icon">v</view>
									</view>
									<text class="nickname">{{ item.nickname }}</text>
								</view>
								<text class="amount">+{{ item.amount }}元</text>
							</view>

							<view class="card-desc">
								{{ item.desc }}
							</view>

							<view class="card-bottom">
								<text class="type-text">{{ item.type }}</text>
								<text class="time-text">{{ item.time }}</text>
							</view>
						</view>
					</template>
					<view v-else class="empty-state">
						<text class="empty-text">暂无数据</text>
					</view>
				</view>
			</view>
		</view>
	</view>

	<!-- 门店选择弹窗 -->
	<view v-if="showStoreSelector" class="popup-mask" @click="showStoreSelector = false">
		<view class="store-select-popup" @click.stop>
			<view class="popup-header">
				<text class="title">选择门店</text>
				<view class="close-btn" @click="showStoreSelector = false">×</view>
			</view>
			<scroll-view :scroll-y="true" class="store-list-scroll">
				<view v-for="store in storeList" :key="store.id" class="store-item"
					:class="{ active: currentStore && currentStore.id === store.id }" @click="handleSwitchStore(store)">
					<text class="store-name">{{ store.name }}</text>
					<text class="store-status" :class="store.state ? 'open' : 'closed'">
						{{ store.state ? '营业中' : '筹备中' }}
					</text>
					<view v-if="currentStore && currentStore.id === store.id" class="check-icon">✓</view>
				</view>
			</scroll-view>
		</view>
	</view>

	<!-- 帮助提示弹窗 -->
	<view v-if="showHelpPopup" class="popup-mask" @click="closeHelpPopup">
		<view class="help-popup" @click.stop>
			<view class="popup-header">
				<text class="title">提示</text>
				<view class="close-btn" @click="closeHelpPopup">×</view>
			</view>
			<view class="help-content">
				<text>{{ currentHelpContent }}</text>
			</view>
		</view>
	</view>
</template>

<style lang="scss">
page {
	background: #F5F5F5;
}
</style>

<style lang="scss" scoped>
.yellowBg {
	height: 80px;
	opacity: 1;
	background: #FDF100;
}

.page-wrapper {
	background-color: transparent;
	box-sizing: border-box;
	padding: 12px;
	padding-bottom: calc(env(safe-area-inset-bottom) + 30px);
	position: relative;
	z-index: 2;
	display: flex;
	flex-direction: column;

	.content {
		margin-top: -80px;
	}
}

/* --- 通用样式 --- */
.section-card {
	background: #FFFFFF;
	border-radius: 8px;
	padding: 16px 12px;
	margin-bottom: 12px;
	box-sizing: border-box;

	&.transparent-card {
		background: transparent;
		padding: 0;
	}

	&.detail-grid-card {
		// padding: 16px 16px; // 网格卡片内边距
	}
}

.mb-10 {
	margin-bottom: 10px;
}

/* 1. 顶部门店 & 标题栏 */
.store-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 16px;

	.store-title {
		font-size: 18px;
		font-weight: 700;
		color: $uni-color-black;
	}

	.switch-btn {
		padding: 4px 12px;
		background: #FDF100;
		border-radius: 154px;
		font-size: 12px;
		font-weight: 500;
		color: $uni-color-black;
	}
}

.heLine {
	border: 1px solid rgba(229, 229, 229, 1);
	margin-bottom: 16px;
}

.section-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 16px;

	.title-wrap {
		position: relative;
		display: flex;
		align-items: center;
		z-index: 1;

		.bg-bar {
			position: absolute;
			bottom: 2px;
			left: 0;
			width: 100%;
			height: 11px;
			background: linear-gradient(270deg, rgba(255, 235, 59, 1) 0%, rgba(255, 235, 59, 0) 100%);
			border-radius: 20px;
			z-index: -1;
		}

		.title-text {
			font-size: 18px;
			font-weight: 700;
			color: rgba(4, 12, 34, 1);
		}
	}

	.date-picker-row {
		display: flex;
		align-items: center;

		.help-icon {
			width: 14px;
			height: 14px;
			margin-left: 4px;
			margin-right: 2px; // 新增：2px 右边距
		}

		.date-input {
			width: 110px;
			height: 30px;
			background: #F5F5F5;
			border-radius: 8px;
			display: flex;
			align-items: center;
			justify-content: center;
			padding: 0px 5px;
			box-sizing: border-box;

			text {
				font-size: 14px;
				color: rgba(0, 0, 0, 0.7);
				margin-right: 4px;
			}

			.calendar-icon {
				width: 18px;
				height: 18px;
			}
		}

		.separator {
			margin: 0 4px;
			color: #999;
		}
	}
}

/* Tab 样式 */
.time-tabs {
	box-sizing: border-box;
	padding: 0 12px;
	display: flex;
	justify-content: space-between;
	margin-bottom: 16px;

	.tab-item {
		font-size: 14px;
		color: $uni-color-dark-gray;
		padding-bottom: 4px;
		border-bottom: 2px solid transparent;

		&.active {
			color: $uni-color-black;
			font-weight: 500;
			border-bottom-color: $uni-color-black;
		}
	}
}

/* 核心数据 */
.core-stats {
	display: flex;
	margin-bottom: 16px;
	padding-bottom: 16px;
	border-bottom: 1px solid #f0f0f0;

	.stat-col {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;

		&.border-right {
			border-right: 1px solid #eee;
		}

		.num {
			font-size: 24px;
			font-weight: 500;
			margin-bottom: 4px;

			&.orange {
				color: $uni-color-red;
			}
		}

		.label-row {
			display: flex;
			align-items: center;

			.label {
				font-size: 13px;
				font-weight: 400;
				color: $uni-color-dark-gray;
			}

			.help-icon-small {
				width: 12px;
				height: 12px;
				margin-left: 4px;
			}
		}
	}
}

.sub-stats {
	display: flex;
	background: #FAFAFA;
	border-radius: 8px;
	padding: 12px 0;

	.sub-item {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;

		.val {
			font-size: 18px;
			font-weight: 500;
			color: $uni-color-black;
			margin-bottom: 4px;
		}

		.label-row {
			display: flex;
			align-items: center;

			.label {
				font-size: 12px;
				color: #999;
			}

			.help-icon-small {
				width: 12px;
				height: 12px;
				margin-left: 2px;
			}
		}
	}
}

/* 2. 详细数据网格 */
.grid-container {
	display: flex;
	flex-wrap: wrap;

	.grid-item {
		width: 33.33%;
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-bottom: 16px; // 每行间距
		box-sizing: border-box;
		border-right: 0.5px solid rgba(166, 166, 166, 1);

		&.no-border {
			border-right: none;
		}

		// 最后三项去掉 margin-bottom 如果需要完全对齐，可以不加
		&:nth-last-child(-n+3) {
			margin-bottom: 0;
		}

		.grid-val {
			font-size: 16px;
			font-weight: 500;
			color: $uni-color-black;
			margin-bottom: 5px;
		}

		.label-row {
			display: flex;
			align-items: center;

			.grid-label {
				font-size: 12px;
				font-weight: 400;
				color: rgba(166, 166, 166, 1);
			}

			.help-icon-small {
				width: 12px;
				height: 12px;
				margin-left: 4px;
			}
		}
	}
}

/* 3. 场地统计列表 */
.venue-list {
	max-height: 240px;

	.venue-row {
		display: flex;
		justify-content: space-between;
		padding: 8px 0;
		font-size: 14px;

		.v-name {
			color: $uni-color-black;
			flex: 1;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
			margin-right: 10px;
		}

		.v-val {
			color: $uni-color-dark-gray;
			flex-shrink: 0;
		}
	}

}

/* 4. 收入记录 */
.category-tabs {
	display: flex;
	justify-content: center;
	margin-bottom: 12px;
	background: #fff; // 假设背景是白的，因为标题在外面
	padding: 10px;
	border-radius: 8px;

	.cat-item {
		margin: 0 20px;
		font-size: 16px;
		color: $uni-color-dark-gray;
		position: relative;
		padding-bottom: 6px;

		&.active {
			color: $uni-color-black;
			font-weight: 700;
		}

		.line {
			position: absolute;
			bottom: 0;
			left: 50%;
			transform: translateX(-50%);
			width: 20px;
			height: 3px;
			background: $uni-color-black;
			border-radius: 2px;
		}
	}
}

.empty-state {
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 32px 0;
	background: #fff;
	border-radius: 8px;
	box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.08);

	.empty-text {
		font-size: 14px;
		color: rgba(134, 144, 156, 1);
	}
}

.income-list {
	.income-card {
		background: rgba(255, 255, 255, 1);
		border-radius: 8px;
		padding: 12px;
		box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
		margin-bottom: 12px;

		.card-top {
			display: flex;
			justify-content: space-between;
			align-items: center;
			margin-bottom: 8px;

			.user-info {
				display: flex;
				align-items: center;

				.avatar {
					width: 29px;
					height: 29px;
					border-radius: 50%;
					background-size: cover;
					margin-right: 8px;
					position: relative;
					display: flex;

					.vip-icon {
						position: absolute;
						bottom: 0;
						right: -2px;
						width: 10px;
						height: 10px;
						background: #FF9800;
						border-radius: 50%;
						font-size: 8px;
						color: #fff;
						text-align: center;
						line-height: 10px;
						border: 1px solid #fff;
					}
				}

				.nickname {
					font-size: 14px;
					font-weight: 400;
					color: rgba(56, 56, 56, 1);
				}
			}

			.amount {
				font-size: 14px;
				font-weight: 700;
				color: rgba(165, 214, 63, 1);
			}
		}

		.card-desc {
			font-size: 12px;
			font-weight: 400;
			color: rgba(134, 144, 156, 1);
			line-height: 1.4;
			margin-bottom: 8px;
		}

		.card-bottom {
			display: flex;
			justify-content: space-between;

			.type-text {
				font-size: 14px;
				font-weight: 400;
				color: rgba(255, 141, 26, 1);
			}

			.time-text {
				font-size: 14px;
				font-weight: 400;
				color: rgba(134, 144, 156, 1);
			}
		}
	}
}

/* --- 门店选择弹窗 --- */
.popup-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.5);
	z-index: 999;
	display: flex;
	align-items: center;
	justify-content: center;
}

.store-select-popup {
	width: 80%;
	max-height: 60%;
	background: #FFFFFF;
	border-radius: 12px;
	padding: 20px;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	position: relative;

	.popup-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 15px;

		.title {
			font-size: 18px;
			font-weight: 700;
			color: #333;
		}

		.close-btn {
			font-size: 24px;
			color: #999;
		}
	}

	.store-list-scroll {
		max-height: 300px;
	}

	.store-item {
		display: flex;
		align-items: center;
		padding: 15px 10px;
		border-bottom: 1px solid #f0f0f0;

		&:last-child {
			border-bottom: none;
		}

		&.active {
			background-color: rgba(255, 241, 0, 0.1);

			.store-name {
				font-weight: 700;
				color: #333;
			}
		}

		.store-name {
			flex: 1;
			font-size: 15px;
			color: #666;
		}

		.store-status {
			font-size: 12px;
			padding: 2px 6px;
			border-radius: 4px;
			margin-right: 10px;

			&.open {
				background-color: #e6f7ff;
				color: #1890ff;
			}

			&.closed {
				background-color: #f5f5f5;
				color: #999;
			}
		}

		.check-icon {
			color: #FDF100;
			font-weight: bold;
		}
	}
}

/* --- 帮助提示弹窗 --- */
.help-popup {
	width: 70%;
	background: #FFFFFF;
	border-radius: 12px;
	padding: 20px;
	box-sizing: border-box;

	.popup-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 15px;

		.title {
			font-size: 18px;
			font-weight: 700;
			color: #333;
		}

		.close-btn {
			font-size: 24px;
			color: #999;
		}
	}

	.help-content {
		text {
			font-size: 14px;
			color: #666;
			line-height: 1.6;
		}
	}
}
</style>
