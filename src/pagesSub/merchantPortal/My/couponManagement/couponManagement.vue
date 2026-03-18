<script setup lang="ts">
import type { UserManParams } from '@/api/admin/userManagement'
import type { activityT, Coupon, CouponRequest } from '@/api/types/coupon'
import { reactive, ref } from 'vue'
import { getUserList } from '@/api/admin/userManagement'
import { getCommodityDetail, getCommodityListBySpecification } from '@/api/commodity'
import {
	addCoupon,
	addEvent,
	Coupondelete,
	CouponDetail,
	CouponList,
	couponListUser,
	getEventList,
	updateEvent
} from '@/api/coupon'
import EmptyState from '@/components/emptyState/emptyState.vue'

import ActionPopup from '@/components/merchantPortalWindow/ActionPopup.vue'
import UserSelectPopup from '@/components/merchantPortalWindow/userSelectPopup.vue'
import Navbar from '@/components/navbar/navbar.vue'
import UpWindow from '@/components/upWindow/upWindow.vue'
import iconJ from '@/static/image/merchantPortal/venues/j.png'
// 引入图标路径
import iconM from '@/static/image/merchantPortal/venues/m.png'
import iconS from '@/static/image/merchantPortal/venues/s.png'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
// --- 核心修改：确认弹窗状态管理 ---
const showConfirm = ref(false)
const confirmContent = ref('')
// 记录当前操作类型: 'delete'(删除) | 'end'(结束活动) | 'gift'(赠送)
const confirmAction = ref<'delete' | 'end' | 'gift'>('delete')
// 记录当前操作的卡券对象
const currentOperatingItem = ref<Coupon | null | activityT>(null)
// 新增：暂存选中的用户列表，用于在确认弹窗点击“确定”后使用
const selectedUsersTemp = ref<any[]>([])

const couponList = ref<Coupon[]>([])

const mockUserList = ref<any[]>([])

// --- 模拟商品数据 ---
const mockProductList = ref<any[]>([])

// --- 弹窗状态管理 ---
const userPopupVisible = ref(false)

// 新增卡券弹窗数据
interface CouponAddForm {
	visible: boolean
	form: Coupon
}
const addModal = reactive<CouponAddForm>({
	visible: false,
	form: {
		name: '',
		type: 2,
		bindCommodityType: undefined,
		state: 1,
		startTime: '',
		expiredTime: '',
		content: [],
		availableAmount: 0,
		days: 0,
		storeId: appStore.merchantStoreId ? appStore.merchantStoreId : 0,
		useAmount: 0,
		isHoliday: 0
	}
})

// 发起活动弹窗数据
const activityModal = reactive<{ visible: boolean, couponName: string, form: activityT }>({
	visible: false,
	couponName: '',
	form: {
		eventName: '',
		storeId: appStore.storeId as number,
		couponId: 0,
		startTime: initTime(new Date()),
		endTime: '',
		num: 0,
		state: 1
	}
})
function initTime(now: Date): string {
	let init = null
	init = (date: number): string | number => {
		return date > 9 ? date : `0${date}`
	}
	const year = init(now.getFullYear())
	const month = init(now.getMonth() + 1)
	const day = init(now.getDate())
	init = null
	return `${year}-${month}-${day} 00:00:00`
}
const couponTypes = [
	{ label: '满减券', value: 2, icon: iconM },
	{ label: '加时券', value: 4, icon: iconJ },
	{ label: '商品券', value: 3, icon: iconS }
]

// --- 方法 ---

function getIconBgColor(type: number) {
	if (type === 4) return 'rgba(195, 161, 247, 1)'
	if (type === 2 || type === 1) return 'rgba(61, 202, 220, 1)'
	if (type === 3) return 'rgba(255, 140, 26, 1)'
	return '#ccc'
}

function getIconByType(type: number) {
	if (type === 1) return iconM
	if (type === 2) return iconJ
	if (type === 3) return iconS
	return iconM
}

function handleEdit(item: Coupon) {
	const item2: Coupon = couponList.value.filter(item1 => item1.id === item.id)[0]
	openAddCoupon(item2)
}
function handleShare(item: Coupon) {
	console.log('分享', item.id)
}

/**
 * 通用确认处理器 (handleDelete)
 * 负责处理 UpWindow 点击“确定”后的逻辑
 */
function handleDelete(item?: any) {
	// --- 场景 A：点击了列表中的【删除图标】 ---
	if (item && item.id) {
		currentOperatingItem.value = item
		confirmAction.value = 'delete'
		confirmContent.value = '是否删除该优惠券？'
		showConfirm.value = true
		return
	}

	// --- 场景 B：点击了【温馨提示弹窗】的确定按钮 ---

	// 1. 执行删除逻辑
	if (confirmAction.value === 'delete') {
		console.log('确认删除', currentOperatingItem.value?.id)
		uni.showLoading({ title: '删除中' })
		Coupondelete(currentOperatingItem.value?.id as number).then(() => {
			uni.showToast({
				title: '删除成功'
			})
			getCouponList()
		}).catch((err) => {
			uni.showToast({
				title: err.msg || '删除失败'
			})
		}).finally(() => {
			showConfirm.value = false
			uni.hideLoading()
		})
	}
	// 2. 执行结束活动逻辑
	else if (confirmAction.value === 'end') {
		if (currentOperatingItem.value) {
			uni.showLoading({
				title: '活动结束中...'
			})
			currentOperatingItem.value.state = 0
			updateEvent(currentOperatingItem.value).then(() => {
				uni.showToast({
					title: '活动结束成功',
					icon: 'none'
				})
				getCouponList()
			}).catch((err) => {
				uni.showToast({
					title: err.msg || '活动结束失败'
				})
			}).finally(() => {
				uni.hideLoading()
			})
		}
		showConfirm.value = false
	}
	// 3. 执行赠送逻辑 (修改点：此时已经选好人了，是最后一步确认)
	else if (confirmAction.value === 'gift') {
		console.log(`正在为优惠券`, currentOperatingItem.value)
		const userIds: number[] = selectedUsersTemp.value.map(item => item.id)
		uni.showLoading({
			title: '添加中'
		})
		// 2. 批量请求
		batchRequests(userIds).then(() => {

		}).finally(() => {
			uni.hideLoading()
		})

		showConfirm.value = false
		// 可以在这里清空选中状态
		selectedUsersTemp.value = []
	}
}

// 点击【结束活动】按钮：唤起确认弹窗
function handleEndActivity(item: Coupon) {
	currentOperatingItem.value = item
	confirmAction.value = 'end'
	confirmContent.value = '结束后优惠券将无法被领取，已领取的任然有效！您可以通过发起活动重新发起！是否确定结束？'
	showConfirm.value = true
}

// 1. 点击【赠送用户】按钮：直接打开选人弹窗 (修改点：去掉了原来的确认)
function openUserSelect(item: Coupon) {
	currentOperatingItem.value = item
	userPopupVisible.value = true
}

// 2. 选人弹窗点击确定后：唤起确认弹窗 (修改点：将确认移到了这里)
function handleGiftUsers(users: any[]) {
	if (!users || users.length === 0) return uni.showToast({ title: '请先选择用户', icon: 'none' })

	selectedUsersTemp.value = users // 暂存选中的人

	confirmAction.value = 'gift'
	confirmContent.value = `是否向选中的 ${users.length} 位用户赠送优惠券？` // 优化文案
	showConfirm.value = true
}

// --- 新增卡券逻辑 ---
function openAddCoupon(item?: Coupon) {
	if (item) {
		Object.assign(addModal.form, item)
		addModal.form.state = 1
	} else {
		addModal.form = {
			name: '',
			type: 2,
			bindCommodityType: undefined,
			state: 1,
			startTime: '',
			expiredTime: '',
			content: [],
			availableAmount: 0,
			days: 1,
			storeId: appStore.merchantStoreId ? appStore.merchantStoreId : 0,
			useAmount: 0,
			isHoliday: 0
		}
	}
	addModal.visible = true
}
function handleHolidayChange(e: any) {
	console.log('是否节假日启用', e.detail.value)
	addModal.form.isHoliday = e.detail.value ? 1 : 0
}
function selectType(t: any) {
	addModal.form.type = t.value
}
function selectProduct(prod: any) {
	addModal.form.bindCommodityType = prod.id
}
function confirmAddCoupon() {
	uni.showLoading({
		title: !addModal.form.id ? '新增中...' : '修改中...'
	})
	if (addModal.form.id) {
		CouponDetail(addModal.form).then((res) => {
			if (res.code === 200) {
				addModal.visible = false
				uni.showToast({ title: '新增成功', icon: 'none' })
			}
			getCouponList()
		}).catch((err) => {
			console.log('新增失败', err)
		}).finally(() => {
			uni.hideLoading()
		})
	} else {
		addCoupon(addModal.form).then((res) => {
			if (res.code === 200) {
				addModal.visible = false
				uni.showToast({ title: '新增成功', icon: 'none' })
			}
			getCouponList()
		}).catch((err) => {
			console.log('新增失败', err)
		}).finally(() => {
			uni.hideLoading()
		})
	}
}

// --- 发起活动逻辑 ---
function openStartActivity(item: Coupon) {
	activityModal.couponName = item.name
	activityModal.form.eventName = ''
	activityModal.form.num = 0
	activityModal.form.endTime = ''
	activityModal.form.couponId = item.id as number
	currentOperatingItem.value = item
	activityModal.visible = true
}
function handleDateChange(e: any) {
	activityModal.form.endTime = `${e.detail.value} 00:00:00`
}
// 确定活动开始 API
function confirmStartActivity() {
	if (!activityModal.form.eventName) {
		uni.showToast({
			title: '请输入活动名称',
			icon: 'none'
		})
		return
	}
	if (!activityModal.form.num) {
		uni.showToast({
			title: '数量至少为1',
			icon: 'none'
		})
		return
	}
	uni.showLoading({
		title: '添加中...'
	})
	addEvent(activityModal.form).then((res) => {
		if (res.code === 200) {
			uni.showToast({
				title: '添加成功',
				icon: 'none'
			})
			activityModal.visible = false
		}
	}).catch((err) => {
		uni.showToast({
			title: err.msg || '添加失败'
		})
		console.log(err)
	}).finally(() => {
		uni.hideLoading()
	})
}

const searchForm = reactive<CouponRequest>({
	storeId: appStore.storeId as number,
	page: 1,
	size: 10,
	type: undefined,
	state: undefined
})
const selectorName = ref('全部状态')
const selectorList = [
	{ label: '全部状态', value: '' },
	{ label: '已启用', value: 1 },
	{ label: '未启用', value: 0 },
	{ label: '禁用', value: -1 }
]
function getSelector(e: any) {
	searchForm.state = selectorList[Number(e.target.value)].value as any
	selectorName.value = selectorList[Number(e.target.value)].label
	searchForm.page = 1
	getCouponList()
}
const filterList = ref([
	{
		label: '全部商品',
		value: ''
	},
	{
		label: '商品券',
		value: 3
	},
	{
		label: '折扣券',
		value: 1
	},
	{
		label: '抵扣券',
		value: 2
	},
	{
		label: '时长券',
		value: 4
	}
])
const filterName = ref('全部类型')
function getFilter(e: any) {
	searchForm.type = filterList.value[Number(e.target.value)].value as any
	filterName.value = filterList.value[Number(e.target.value)].label
	searchForm.page = 1
	getCouponList()
}

async function getCouponList() {
	await uni.showLoading({
		title: '数据加载中...'
	})
	try {
		const res = await CouponList(searchForm)
		const list = res.data?.records || []

		// 使用Promise.all处理所有异步操作
		const processedList = await Promise.all(
			list.map(async (item) => {
				// 创建新对象，避免修改原始数据
				const newItem: any = { ...item }

				// 只有当条件满足时才进行异步请求
				if (newItem.bindCommodityType && newItem.type === 3) {
					try {
						const shopRes = await getShopDeatis(newItem.bindCommodityType)
						console.log(shopRes, 'shopRes')
						newItem.unit = shopRes || ''
					} catch (error) {
						console.error('获取店铺详情失败:', error)
						newItem.unit = ''
					}
				} else {
					newItem.unit = ''
				}

				return newItem
			})
		)

		couponList.value = processedList
		console.log('处理后的优惠券列表:', couponList.value)
	} catch (err) {
		console.error('获取优惠券列表失败:', err)
		couponList.value = []
	} finally {
		uni.hideLoading()
	}
}

getCouponList()
function getCommodityList() {
	getCommodityListBySpecification(5, appStore.merchantStoreId as number).then((res) => {
		mockProductList.value = res.data || []
	})
}
getCommodityList()
const userSearchForm = reactive<UserManParams>({
	page: 1,
	pageSize: 20,
	storeId: appStore.merchantStoreId as number,
	phone: ''
})
// 用户管理
function getUser() {
	getUserList(userSearchForm).then((res) => {
		mockUserList.value = res.data?.list || []
		console.log(mockUserList.value)
	}).catch((err) => {
		console.log(err, '用户列表')
	})
}
getUser()
function handleUser(e: string) {
	userSearchForm.phone = e
	userSearchForm.page = 1
	getUser()
}
function getShopDeatis(id: number) {
	return getCommodityDetail(id).then((res) => {
		return res.data?.unit
	}).catch((err) => {
		console.log(err)
		return ''
	})
}
/* TODO 活动列表 */
function eventList() {
	getEventList().then((res) => {
		console.log(res, '活动')
	})
}
eventList()
// 分批处理函数
async function batchRequests(userIds: any[], batchSize: number = 5) {
	const results: any[] = []
	for (let i = 0; i < userIds.length; i += batchSize) {
		const batch = userIds.slice(i, i + batchSize)
		const batchRequests = batch.map(uid =>
			couponListUser({
				storeId: appStore.merchantStoreId as number,
				userId: uid,
				bindId: currentOperatingItem.value?.id as number,
				type: (currentOperatingItem.value as Coupon)?.type as number
			})
		)
		try {
			const batchResults = await Promise.all(batchRequests)
			results.push(...batchResults)
		} catch (error) {
			console.error('批量请求中部分失败:', error)
			// 继续处理下一批
		}
	}
	return results
}
</script>

<template>
	<view>
		<Navbar title="优惠券" :back="true" />

		<view class="yellowBg">
			<view class="control-bar">
				<picker mode="selector" style="width: 100%" range-key="label" :range="selectorList" @change="getSelector">
					<view class="filter-btn">
						<text>{{ selectorName }}</text>
						<image class="arrow" src="@/static/image/merchantPortal/Merchant/toRight.png" mode="aspectFit" />
					</view>
				</picker>

				<picker style="width: 100%" mode="selector" :range="filterList" range-key="label" @change="getFilter">
					<view class="filter-btn">
						<text>{{ filterName }}</text>
						<image class="arrow" src="@/static/image/merchantPortal/Merchant/toRight.png" mode="aspectFit" />
					</view>
				</picker>
			</view>
		</view>

		<view class="page-wrapper">
			<view class="content-area">
				<view v-if="couponList.length === 0" class="main-empty">
					<EmptyState text="暂无卡券" />
				</view>

				<view v-else class="coupon-list">
					<view v-for="(item, index) in couponList" :key="index" class="coupon-card">
						<view class="card-body">
							<view class="card-left-info">
								<view class="info-top-row">
									<view class="type-icon" :style="{ background: getIconBgColor(item.type) }">
										<image class="icon-image" :src="getIconByType(item.type)" mode="aspectFit" />
									</view>
									<text class="card-title">{{ item.name }}</text>
								</view>

								<view class="info-bottom-row">
									<view class="status-badge" :class="item.state ? 'on-shelf' : 'off-shelf'">
										{{ item.state === 1 ? '上架' : item.state === 0 ? '下架' : '禁用' }}
									</view>
									<text class="valid-date">有效期：领取后 {{ item.days }}天后</text>
								</view>
							</view>

							<view class="card-right-val">
								<template v-if="item.type === 2">
									<view class="big-text red">¥{{ item.availableAmount }}</view>
									<view class="sub-text red">满{{ item.useAmount || 0 }}元可用</view>
								</template>
								<template v-else-if="item.type === 4">
									<view class="big-text red">{{ item.availableAmount }}小时</view>
									<view class="sub-text red">加时券</view>
								</template>
								<template v-else-if="item.type === 3">
									<view class="big-text red">1{{ item.unit }}</view>
								</template>
							</view>
						</view>

						<view class="dashed-line" />

						<view class="card-footer">
							<view v-if="!item.deleted" class="left-actions">
								<image class="action-icon edit"
									src="https://img.js.design/assets/img/68fadeafcbf9ed22719d19bc.png#591d61af1694caf314d10798b6134fd4"
									@click="handleEdit(item)" />
								<image class="action-icon delete"
									src="https://img.js.design/assets/img/68ea2748c3a1ea0264725e8d.png#3d5393651c1828cbe3713b462d3da930"
									@click="handleDelete(item)" />
							</view>

							<view class="right-btns">
								<template v-if="item.state !== 1 && item.state !== -1">
									<view class="yellow-btn" @click="openStartActivity(item)">发起活动</view>
									<view class="yellow-btn" @click="openUserSelect(item)">赠送用户</view>
								</template>
								<template v-else-if="item.state === 1">
									<view class="yellow-btn" @click="handleEndActivity(item)">结束活动</view>
									<view class="yellow-btn" @click="handleShare(item)">分享领券</view>
									<view class="yellow-btn" @click="openUserSelect(item)">赠送用户</view>
								</template>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>

		<view class="bottom-fixed">
			<view class="add-btn" @click="openAddCoupon">新增卡券</view>
		</view>

		<UserSelectPopup v-model:visible="userPopupVisible" :user-list="mockUserList" :multiple="true"
			@confirm="handleGiftUsers" @search="handleUser" />

		<ActionPopup v-model:visible="addModal.visible" title="新增卡券" title-align="left" confirm-text="确认" cancel-text="取消"
			@confirm="confirmAddCoupon">
			<view class="form-content">
				<view class="white-card-container">
					<view class="form-item">
						<text class="form-label">优惠券名称</text>
						<input v-model="addModal.form.name" class="form-input-box" placeholder="请输入">
					</view>
					<view class="form-item">
						<text class="form-label">过期时间</text>
						<view class="input-row">
							<text class="prefix">领取后</text>
							<input v-model="addModal.form.days" class="form-input-box center-input" type="number">
							<text class="suffix">天</text>
						</view>
					</view>
					<view class="form-item row-between">
						<text class="form-label no-margin">是否节假日可用</text>
						<switch :checked="addModal.form.isHoliday === 1" color="#00C853" style="transform:scale(0.8)"
							@change="handleHolidayChange" />
					</view>

					<view class="form-item">
						<text class="form-label">优惠券类型</text>
						<view class="coupon-type-list">
							<view v-for="(t, i) in couponTypes" :key="i" class="coupon-type-item" @click="selectType(t)">
								<view class="type-header">
									<view class="left">
										<view class="mini-icon-wrap" :style="{ background: getIconBgColor(t.value) }">
											<image :src="t.icon" class="opt-icon" />
										</view>
										<text class="type-label">{{ t.label }}</text>
									</view>
									<image v-if="addModal.form.type === t.value" src="@/static/image/merchantPortal/venues/yes.png"
										class="check-icon" />
									<!-- <image src="@/static/image/merchantPortal/venues/yes.png" mode=""></image> -->
									<view v-else class="uncheck-circle" />
								</view>

								<view v-if="addModal.form.type === t.value" class="type-body">
									<view v-if="t.value === 2" class="input-group-row">
										<text>满</text>
										<input v-model="addModal.form.useAmount" class="mini-input" type="number">
										<text>元，减</text>
										<input v-model="addModal.form.availableAmount" class="mini-input" type="number">
										<text>元</text>
									</view>

									<view v-if="t.value === 4" class="input-group-row">
										<text>加时</text>
										<input v-model="addModal.form.availableAmount" class="mini-input" type="number">
										<text>小时</text>
									</view>

									<view v-if="t.value === 3" class="product-select-area">
										<view v-for="(prod, pIdx) in mockProductList" :key="pIdx" class="product-item"
											@click.stop="selectProduct(prod)">
											<image class="prod-img" :src="prod.image" mode="aspectFill" />
											<view class="prod-info">
												<view class="prod-name">{{ prod.name }}</view>
												<view class="prod-specs-row">
													<view v-for="(spec, sIdx) in prod.specificationGroups" :key="sIdx" class="spec-tag">
														{{ spec.name }}
													</view>
												</view>
												<view class="prod-price">¥{{ prod.originalPrice }}</view>
											</view>
											<view class="check-status">
												<image v-if="addModal.form.bindCommodityType === prod.id"
													src="/static/image/merchantPortal/commencement/query.png" class="check-icon-small" />
												<view v-else class="uncheck-circle-small" />
											</view>
										</view>

										<view v-if="!mockProductList.length" class="select-tip">请选择商品</view>
									</view>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
		</ActionPopup>

		<ActionPopup v-model:visible="activityModal.visible" title="发起活动" title-align="left" confirm-text="确认"
			cancel-text="取消" @confirm="confirmStartActivity">
			<view class="form-content">
				<view class="white-card-container">
					<view class="form-item">
						<text class="form-label">优惠券名称</text>
						<input class="form-input-box" :value="activityModal.couponName" :disabled="true"
							style="background-color: #F8F8F8; color: #999;">
					</view>
					<view class="form-item">
						<text class="form-label">活动名称</text>
						<input v-model="activityModal.form.eventName" class="form-input-box" placeholder="请输入">
					</view>
					<view class="form-item">
						<text class="form-label">总数量</text>
						<input v-model="activityModal.form.num" class="form-input-box" type="number" placeholder="请输入">
					</view>
					<view class="form-item">
						<text class="form-label">截止时间</text>
						<picker mode="date" @change="handleDateChange">
							<view class="form-input-box select-box">
								<text v-if="activityModal.form.endTime">{{ activityModal.form.endTime }}</text>
								<text v-else class="placeholder">请选择</text>
								<image class="arrow-down" src="@/static/image/merchantPortal/Merchant/toRight.png" mode="aspectFit"
									style="transform: rotate(90deg);" />
							</view>
						</picker>
					</view>
				</view>
			</view>
		</ActionPopup>
		<UpWindow v-model:show="showConfirm" title="温馨提示" :content="confirmContent" @confirm="handleDelete" />
	</view>
</template>

<style lang="scss">
page {
	background: rgba(245, 245, 245, 1);
}
</style>

<style lang="scss" scoped>
/* 1. 顶部黄色背景与筛选 */
.yellowBg {
	box-sizing: border-box;
	padding: 12px;
	background: $uni-color-yellow;
	width: 100%;
	z-index: 1;

	.control-bar {
		display: flex;
		justify-content: space-between;

		.filter-btn {
			width: 90%;
			height: 30px;
			background: transparent;
			border-radius: 6px;
			border: 1px solid rgba(166, 166, 166, 1);
			box-sizing: border-box;
			padding: 5px 8px;
			display: flex;
			align-items: center;
			justify-content: space-between;

			text {
				margin-left: 10px;
				font-size: 14px;
				font-weight: 400;
				color: rgba(56, 56, 56, 1);
				line-height: 20px;
			}

			.arrow {
				width: 8px;
				height: 8px;
				transform: rotate(90deg);
			}
		}
	}
}

/* 2. 页面主体 */
.page-wrapper {
	padding: 12px;
	padding-bottom: calc(env(safe-area-inset-bottom) + 80px);
	position: relative;
	z-index: 2;

	.content-area {
		.main-empty {
			height: 300px;
		}
	}

	/* 3. 卡券卡片样式 */
	.coupon-card {
		background: url('@/static/image/merchantPortal/venues/cardBg.png') no-repeat center;
		background-size: 100% 100%;
		border-radius: 8px;
		padding: 12px;
		margin-bottom: 12px;
		display: flex;
		flex-direction: column;
		box-sizing: border-box;

		.card-body {
			display: flex;
			justify-content: space-between;
			align-items: stretch;
			/* 让左右等高 */

			/* 左侧信息区 */
			.card-left-info {
				flex: 1;
				display: flex;
				flex-direction: column;
				justify-content: space-between;
				margin-right: 10px;

				/* 第一行：Icon + Title */
				.info-top-row {
					display: flex;
					align-items: center;
					margin-bottom: 8px;

					.type-icon {
						width: 30px;
						height: 30px;
						flex-shrink: 0;
						margin-right: 11px;
						/* background由style动态控制 */
						border-radius: 50px;
						display: flex;
						justify-content: center;
						align-items: center;

						.icon-image {
							width: 18px;
							height: 15px;
						}
					}

					.card-title {
						font-size: 16px;
						font-weight: 700;
						color: rgba(56, 56, 56, 1);
						line-height: 1.2;
					}
				}

				/* 第二行：状态 + 有效期 */
				.info-bottom-row {
					display: flex;
					align-items: center;

					.status-badge {
						width: 72px;
						height: 22px;
						display: flex;
						align-items: center;
						justify-content: center;
						font-size: 14px;
						border-radius: 4px;
						margin-right: 8px;
						box-sizing: border-box;

						&.on-shelf {
							border: 1px solid rgba(165, 214, 63, 1);
							color: rgba(67, 207, 124, 1);
						}

						&.off-shelf {
							border: 1px solid rgba(255, 87, 51, 1);
							color: rgba(212, 48, 48, 1);
						}
					}

					.valid-date {
						font-size: 12px;
						font-weight: 500;
						color: rgba(56, 56, 56, 1);
					}
				}
			}

			/* 右侧：价值显示 */
			.card-right-val {
				width: 81px;
				height: 66px;
				background: rgba(245, 245, 245, 1);
				border-radius: 8px;
				display: flex;
				flex-direction: column;
				align-items: center;
				justify-content: center;
				flex-shrink: 0;

				.big-text {
					font-size: 20px;
					font-weight: 500;
				}

				.sub-text {
					font-size: 12px;
					font-weight: 500;
				}

				.red {
					color: rgba(212, 48, 48, 1);
				}
			}
		}

		.dashed-line {
			width: 100%;
			height: 1px;
			border-top: 1px dashed rgba(229, 229, 229, 1);
			margin: 12px 0;
		}

		.card-footer {
			display: flex;
			justify-content: space-between;
			align-items: center;

			.left-actions {
				display: flex;
				align-items: center;

				.action-icon {
					width: 16px;
					height: 16px;

					&.delete {
						margin-left: 16px;
					}
				}
			}

			.right-btns {
				display: flex;
				gap: 8px;

				.yellow-btn {
					padding: 0 10px;
					height: 30px;
					line-height: 30px;
					text-align: center;
					background: rgba(253, 241, 0, 1);
					border-radius: 8px;
					font-size: 12px;
					font-weight: 400;
					color: rgba(56, 56, 56, 1);
				}
			}
		}
	}
}

/* 4. 底部固定按钮 */
.bottom-fixed {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	padding: 10px 20px;
	padding-bottom: calc(env(safe-area-inset-bottom) + 10px);
	background: #fff;
	z-index: 10;
	box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
	display: flex;
	justify-content: center;

	.add-btn {
		width: 199px;
		height: 44px;
		line-height: 44px;
		background: linear-gradient(90deg, rgba(255, 242, 128, 1) 0%, rgba(255, 230, 0, 1) 100%);
		border-radius: 8px;
		text-align: center;
		font-size: 16px;
		font-weight: 500;
		color: #333;
	}
}

/* --- 通用表单样式 (复用 ListVenues 风格) --- */
.form-content {
	padding: 10px 0;

	.white-card-container {
		background-color: #fff;
		border-radius: 8px;
		padding: 12px;

		.form-item {
			margin-bottom: 16px;

			&.row-between {
				display: flex;
				justify-content: space-between;
				align-items: center;
			}

			.form-label {
				font-size: 14px;
				font-weight: 700;
				color: #333;
				margin-bottom: 8px;
				display: block;

				&.no-margin {
					margin-bottom: 0;
				}
			}

			.form-input-box {
				width: 100%;
				height: 40px;
				background: #F2F2F2;
				border-radius: 8px;
				padding: 0 12px;
				font-size: 14px;
				color: #333;
				display: flex;
				align-items: center;
				box-sizing: border-box;

				&.select-box {
					justify-content: space-between;
				}

				.placeholder {
					color: #999;
				}

				.arrow-down {
					width: 12px;
					height: 12px;
				}
			}

			/* 过期时间特殊行 */
			.input-row {
				display: flex;
				align-items: center;
				background: #F2F2F2;
				border-radius: 8px;
				padding: 0 12px;

				.prefix,
				.suffix {
					font-size: 14px;
					color: #333;
				}

				.center-input {
					flex: 1;
					background: transparent;
					padding: 0 10px;
					height: 40px;
				}
			}

			/* 新增：优惠券类型列表样式 */
			.coupon-type-list {
				.coupon-type-item {
					background: #FAFAFA;
					border-radius: 8px;
					margin-bottom: 10px;
					overflow: hidden;

					.type-header {
						display: flex;
						align-items: center;
						justify-content: space-between;
						padding: 10px 12px;

						.left {
							display: flex;
							align-items: center;

							.mini-icon-wrap {
								width: 30px;
								height: 30px;
								border-radius: 50%;
								display: flex;
								align-items: center;
								justify-content: center;
								margin-right: 8px;

								.opt-icon {
									width: 18px;
									height: 15px;
								}
							}

							.type-label {
								font-size: 14px;
								color: #333;
							}
						}

						.check-icon {
							width: 20px;
							height: 20px;
						}

						.uncheck-circle {
							width: 18px;
							height: 18px;
							border: 1px solid #ccc;
							border-radius: 50%;
						}
					}

					.type-body {
						padding: 0 12px 12px 12px;

						.input-group-row {
							display: flex;
							align-items: center;
							font-size: 14px;
							color: #333;

							.mini-input {
								width: 60px;
								height: 30px;
								background: #EAEAEA;
								border-radius: 4px;
								margin: 0 8px;
								text-align: center;
							}
						}

						/* 商品选择区域样式 */
						.product-select-area {
							margin-top: 5px;

							.select-tip {
								font-size: 12px;
								color: #999;
								text-align: center;
								padding: 10px;
							}

							.product-item {
								height: 60px;
								background: #FFFFFF;
								border-radius: 4.66px;
								border: 1px solid #E5E5E5;
								box-sizing: border-box;
								padding: 5px 10px;
								display: flex;
								align-items: center;
								margin-bottom: 8px;

								.prod-img {
									width: 50px;
									height: 50px;
									border-radius: 4px;
									margin-right: 10px;
									flex-shrink: 0;
								}

								.prod-info {
									flex: 1;
									display: flex;
									flex-direction: column;
									justify-content: space-between;
									height: 100%;
									padding: 2px 0;

									.prod-name {
										font-size: 10px;
										font-weight: 400;
										color: #383838;
										line-height: 14px;
										margin-bottom: 2px;
									}

									.prod-specs-row {
										display: flex;
										gap: 4px;

										.spec-tag {
											min-width: 30px;
											height: 16px;
											background: #808080;
											border-radius: 4px;
											font-size: 8px;
											color: #fff;
											display: flex;
											align-items: center;
											justify-content: center;
											padding: 0 4px;
										}
									}

									.prod-price {
										font-size: 12px;
										color: #EE0A24;
										font-weight: 400;
										margin-top: auto;
									}
								}

								.check-status {
									margin-left: 10px;

									.check-icon-small {
										width: 14px;
										height: 14px;
									}

									.uncheck-circle-small {
										width: 14px;
										height: 14px;
										border: 1px solid #ccc;
										border-radius: 50%;
									}
								}
							}
						}
					}
				}
			}
		}
	}
}
</style>