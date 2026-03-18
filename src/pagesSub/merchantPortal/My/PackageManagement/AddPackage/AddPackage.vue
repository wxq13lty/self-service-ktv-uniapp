<script setup lang="ts">
import type { RoomClassificationForm } from '@/api/types/store'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { computed, reactive, ref } from 'vue'
import { addStorePackage, deleteStorePackageDetail, deleteStorePackageGoodsDetail, getStorePackageDetails, updateStorePackage } from '@/api/package'
import { getRoomTypeList } from '@/api/store'
import Navbar from '@/components/navbar/navbar.vue'
import DateRangePicker from '@/components/Timer/DateRangePicker.vue'
import DurationStepper from '@/components/Timer/DurationStepper.vue'
import { useAppStore } from '@/stores/app'
import { fixPrecision } from '@/utils'

const appStore = useAppStore()
let id = ''
// --- 表单数据 ---
const formData = reactive<any>({
	name: '',
	times: 0,
	price: 0,
	startHour: '',
	endHour: '',
	roomId: [],
	roomType: null,
	storeId: appStore.merchantStoreId!,
	limitQuantity: 0,
	useDay: [],
	sort: 0,
	isRenewal: 0,
	balancePay: 0,
	isHoliday: 0,
	state: 1,
	days: 0,
	hours: 0,
	packageType: 0,
	meiTuan: '',
	douYin: '',
	detailList: [{
		id: 0,
		packageId: 0,
		chooseType: 1,
		optionalNum: 0,
		num: 1,
		goodsList: []
	}, {
		id: 0,
		packageId: 0,
		chooseType: 2,
		optionalNum: 0,
		num: 1,
		goodsList: []
	}]
})

const venueList = ref<RoomClassificationForm[]>([])

const weekDays = [
	{ label: '日', value: 7 },
	{ label: '一', value: 1 },
	{ label: '二', value: 2 },
	{ label: '三', value: 3 },
	{ label: '四', value: 4 },
	{ label: '五', value: 5 },
	{ label: '六', value: 6 }
]

const switchConfigs = [
	{ label: '是否支持余额支付', prop: 'balancePay' },
	{ label: '是否节假日可用', prop: 'isHoliday' },
	{ label: '是否可用于订单续费', prop: 'isRenewal', desc: '订单续费时，可以选择此套餐进行续费，否则只能用于下单' }
]

// --- 商品数据 ---

// 2. 自选商品分组列表
const selfSelectedGroups = computed(() => {
	return formData.detailList.slice(1)
})

const fixedTotalPrice = computed(() => {
	const total = formData.detailList[0]?.goodsList.reduce((total: number, item: any) => total + (item.price || item.goodsPrice || 0), 0) || 0
	return fixPrecision(total)
})

// --- 交互逻辑 ---

const isAllVenuesSelected = computed(() => formData.roomId.length === venueList.value.length)
const isAllWeekdaysSelected = computed(() => formData.useDay.length === weekDays.length)

function toggleSelectAll(type: 'venues' | 'weekdays') {
	if (type === 'venues') {
		if (isAllVenuesSelected.value) formData.roomId = []
		else formData.roomId = venueList.value.map(v => v.id!)
	} else {
		if (isAllWeekdaysSelected.value) formData.useDay = []
		else formData.useDay = weekDays.map(d => d.value)
	}
}

function toggleSelection(type: 'venues' | 'weekdays', val: number) {
	const arr = type === 'venues' ? formData.roomId : formData.useDay
	const idx = arr.indexOf(val)
	if (idx > -1) arr.splice(idx, 1)
	else arr.push(val)
}

function toggleSwitch(key: string) {
	formData[key] = formData[key] === 1 ? 0 : 1
}

// --- 商品操作核心逻辑 ---

// 删除商品
function removeProduct(type: 'fixed' | 'group', index: number, groupIndex?: number) {
	if (type === 'fixed') {
		deleteStorePackageGoodsDetail(formData.detailList[0]?.goodsList[index].id!)
		formData.detailList[0]?.goodsList.splice(index, 1)
	} else {
		if (groupIndex === undefined) return
		deleteStorePackageGoodsDetail(formData.detailList[groupIndex + 1]?.goodsList[index].id!)
		formData.detailList[groupIndex + 1]?.goodsList.splice(index, 1)
	}
}

// 新增自选分组
function addNewGroup() {
	formData.detailList.push({
		chooseType: 2,
		optionalNum: 0,
		num: 1,
		goodsList: []
	})
}

// 删除自选分组
function removeGroup(index: number) {
	uni.showModal({
		title: '提示',
		content: '确定删除该分组吗？',
		success: (res) => {
			if (res.confirm) {
				deleteStorePackageDetail(formData.detailList[index + 1].id!)
				formData.detailList.splice(index + 1, 1)
			}
		}
	})
}

// 模拟触发商品选择器 (点击下拉框)
const selectedGoodsType = ref<'fixed' | 'group'>('fixed')
const selectedGroupIndex = ref<number>(0)
function triggerProductSelect(type: 'fixed' | 'group', groupIndex?: number) {
	selectedGoodsType.value = type
	if (type === 'group') {
		selectedGroupIndex.value = groupIndex!
	}
	uni.navigateTo({ url: '/pagesSub/merchantPortal/My/GoodsSelect/index' })
}

// 数字转中文 (简单版)
function toChineseNum(num: number) {
	const arr = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
	if (num <= 10) return arr[num]
	return num // 超过10暂不处理
}

function handleCancel() {
	uni.navigateBack()
}
async function handleConfirm() {
	uni.showLoading({ title: '正在保存' })
	try {
		const requestApi = formData.id ? updateStorePackage : addStorePackage
		const { code, msg } = await requestApi(formData)
		if (code === 0) {
			uni.showToast({ title: '已保存', icon: 'success' })
			uni.navigateBack()
		} else {
			throw new Error(msg)
		}
	} catch (e: any) {
		uni.showToast({ title: `保存失败：${e.message}`, icon: 'none' })
	}finally {
		uni.hideLoading()
	}
}

// 获取场地列表
async function fetchStoreRoomList() {
	const res = await getRoomTypeList(appStore.merchantStoreId!)
	venueList.value = res.data || []
}

function setSelectedGoodsData() {
	const selectedGoods = appStore.selectedGoods
	if (selectedGoods) {
		appStore.setSelectedGoods(null)
		// 回填选中的商品信息
		const goodsItem = selectedGoodsType.value === 'fixed' ? formData.detailList[0] : formData.detailList[selectedGroupIndex.value + 1]
		goodsItem.goodsList.push({
			goodsId: selectedGoods.id!,
			specId: selectedGoods.specificationGroups?.reduce((res, item) => res.concat(item.specifications.map(item => item.id!)), [] as number[]),
			detailId: 0,
			num: 1,
			goodsName: selectedGoods.name,
			specNames: selectedGoods.specificationGroups?.reduce((res, item) => res.concat(item.specifications.map(item => item.name!)), [] as string[]),
			imgUri: selectedGoods.imgUri,
			price: selectedGoods.originalPrice
		})
		if (selectedGoodsType.value === 'fixed') {
			goodsItem.num = goodsItem.goodsList.length
		}
	}
}

async function fetchStorePackageDetails() {
	const { code, data, msg } = await getStorePackageDetails(id)
	if (code === 0) {
		Object.assign(formData, data)
		const detailList = data?.detailVOS || []
		formData.detailList = detailList.sort((a, b) => a.chooseType - b.chooseType)
	} else {
		uni.showToast({ title: `获取详情失败：${msg}`, icon: 'none' })
	}
}

onLoad((option) => {
	fetchStoreRoomList()

	id = option?.id || ''
	if (id) {
		fetchStorePackageDetails()
	}
})

onShow(() => {
	setSelectedGoodsData()
})
</script>

<template>
	<view>
		<Navbar title="新增套餐" :back="true" />
		<view class="yellowBg" />

		<view class="page-wrapper">
			<view class="content">
				<view class="card">
					<view class="form-group">
						<view class="label-row">套餐名称</view>
						<view class="input-box">
							<input v-model="formData.name" type="text" placeholder="请输入" placeholder-class="input-placeholder">
						</view>
					</view>

					<view class="form-group">
						<DurationStepper v-model:hours="formData.times" label="套餐时长" :show-minutes="false" />
					</view>

					<view class="form-group">
						<view class="label-row">每日可用时间</view>
						<DateRangePicker v-model:start-time="formData.startHour" v-model:end-time="formData.endHour" />
						<view class="helper-text">
							不填写则全天可用，如填写08:00 - 14:00，那么代表套餐仅能在这个时间区间内可以使用，如果13:00下单，那么最大只能使用1个小时
						</view>
					</view>

					<view class="form-group">
						<view class="label-row">销售价格</view>
						<view class="input-box suffix-box">
							<input v-model="formData.price" type="digit" placeholder="请输入" placeholder-class="input-placeholder">
							<text class="suffix">元</text>
						</view>
					</view>

					<view class="form-group">
						<view class="label-row">美团团购商品ID</view>
						<view class="input-box">
							<input v-model="formData.meiTuan" type="text" placeholder="请输入" placeholder-class="input-placeholder">
						</view>
					</view>
					<view class="form-group">
						<view class="label-row">抖音团购商品ID</view>
						<view class="input-box">
							<input v-model="formData.douYin" type="text" placeholder="请输入" placeholder-class="input-placeholder">
						</view>
					</view>

					<view class="form-group">
						<view class="label-row">限购数量</view>
						<view class="input-box">
							<input v-model="formData.limitQuantity" type="number" placeholder="请输入"
								placeholder-class="input-placeholder">
						</view>
						<view class="helper-text">用户最大的购买次数，0为不限购</view>
					</view>

					<view class="form-group">
						<view class="label-row">排序</view>
						<view class="input-box">
							<input v-model="formData.sort" type="number" placeholder="请输入" placeholder-class="input-placeholder">
						</view>
					</view>
				</view>

				<view class="card">
					<view class="selection-row">
						<view class="row-header">
							<text class="row-title">可用场地</text>
							<view class="check-all" @click="toggleSelectAll('venues')">
								<text>全选</text>
								<view class="checkbox" :class="{ checked: isAllVenuesSelected }" />
							</view>
						</view>
						<scroll-view scroll-x class="h-scroll">
							<view class="scroll-content">
								<view v-for="(v) in venueList" :key="v.id!" class="scroll-item venue-item"
									:class="{ active: formData.roomId?.includes(v.id!) }" @click="toggleSelection('venues', v.id!)">
									{{ v.name }}
								</view>
							</view>
						</scroll-view>
					</view>

					<view class="selection-row mt-20">
						<view class="row-header">
							<text class="row-title">可用星期</text>
							<view class="check-all" @click="toggleSelectAll('weekdays')">
								<text>全选</text>
								<view class="checkbox" :class="{ checked: isAllWeekdaysSelected }" />
							</view>
						</view>
						<scroll-view scroll-x class="h-scroll">
							<view class="scroll-content">
								<view v-for="(d, i) in weekDays" :key="i" class="scroll-item week-item"
									:class="{ active: formData.useDay?.includes(d.value) }" @click="toggleSelection('weekdays', d.value)">
									{{ d.label }}
								</view>
							</view>
						</scroll-view>
					</view>
				</view>

				<view class="card">
					<view v-for="(item, index) in switchConfigs" :key="index" class="switch-box"
						:class="{ 'mb-16': index !== switchConfigs.length - 1 }">
						<view class="switch-row-main">
							<view class="label-row switch-label">{{ item.label }}</view>
							<view class="custom-switch" :class="{ active: formData[item.prop] === 1 }"
								@click="toggleSwitch(item.prop)">
								<view class="slider" />
							</view>
						</view>
						<view v-if="item.desc" class="helper-text">{{ item.desc }}</view>
					</view>
				</view>

				<view class="card">
					<view class="switch-box">
						<view class="switch-row-main">
							<view class="label-row switch-label">时长卡销售</view>
							<view class="custom-switch" :class="{ active: formData.packageType === 1 }"
								@click="formData.packageType = formData.packageType === 1 ? 0 : 1">
								<view class="slider" />
							</view>
						</view>
						<view class="helper-text">开启后，用户可在优惠中心进行周卡、月卡等卡券购买</view>
					</view>

					<template v-if="formData.packageType === 1">
						<view class="form-group" style="margin-top: 16px;">
							<view class="label-row">时长卡可用时间</view>
							<view class="input-box suffix-box">
								<input v-model="formData.hours" type="digit" placeholder="请输入" placeholder-class="input-placeholder">
								<text class="suffix">天</text>
							</view>
						</view>

						<view class="form-group">
							<view class="label-row">时长卡销售价格</view>
							<view class="input-box suffix-box">
								<input v-model="formData.price" type="digit" placeholder="请输入" placeholder-class="input-placeholder">
								<text class="suffix">元</text>
							</view>
						</view>

						<view class="form-group">
							<view class="label-row">时长卡每日消费次数</view>
							<view class="input-box suffix-box">
								<input v-model="formData.times" type="digit" placeholder="请输入" placeholder-class="input-placeholder">
								<text class="suffix">次</text>
							</view>
							<view class="helper-text">限制购买的时长卡每天可用下单多少次，最少1次，最多10次</view>
						</view>
					</template>
				</view>

				<view class="card product-card">
					<view class="prod-header">
						<view class="left">
							<text class="main-title">套餐商品</text>
							<text class="sub-info">
								共{{ formData.detailList[0]?.goodsList.length }}件 <text class="total-price">
									¥{{ fixedTotalPrice }}
								</text>
							</text>
						</view>
						<view class="add-prod-btn" @click="triggerProductSelect('fixed')">新增</view>
					</view>

					<view class="selected-prod-list">
						<view v-for="(item, index) of formData.detailList[0]?.goodsList as any[]" :key="index" class="prod-item">
							<image class="prod-img" :src="item.imgUri?.[0]" mode="aspectFill" />

							<view class="prod-content">
								<view class="prod-name">{{ item.goodsName }}</view>
								<view v-for="specName of item.specNames" class="prod-spec">
									<view>{{ specName }}</view>
								</view>
								<view class="price-wrap">
									<text class="symbol">¥</text>
									<text class="int-val">{{ item.price || item.goodsPrice }}</text>
									<!-- <text class="dec-val">.{{ item.priceDec }}</text> -->
								</view>
							</view>

							<view class="prod-actions">
								<view class="del-icon" @click="removeProduct('fixed', index)" />
								<view class="stepper-box">
									<view class="step-btn minus" @click="() => item.num = item.num <= 1 ? 1 : item.num - 1">－</view>
									<text class="count-val">{{ item.num }}</text>
									<view class="step-btn plus" @click="() => item.num += 1">＋</view>
								</view>
							</view>
						</view>
					</view>

					<view class="fake-select-box" @click="triggerProductSelect('fixed')">
						<text>请选择商品</text>
						<image class="arrow-down" src="@/static/image/merchantPortal/Merchant/toRight.png" />
					</view>
				</view>

				<view class="card product-card">
					<view class="prod-header">
						<view class="left">
							<text class="main-title">自选商品</text>
							<text class="sub-info"> 共{{ selfSelectedGroups.length }}组</text>
						</view>
						<view class="add-prod-btn" @click="addNewGroup">新增</view>
					</view>

					<view v-for="(group, gIndex) in selfSelectedGroups as any[]" :key="gIndex" class="group-wrapper">
						<view class="group-header">
							<view class="g-info">
								<text class="g-name">第{{ toChineseNum(gIndex + 1) }}组</text>
								<text class="g-count">{{ group.goodsList.length }}件商品</text>
								<view class="g-select-limit">
									<text>可以选择</text>
									<input v-model="group.num" type="number" class="limit-input">
									<text>件</text>
								</view>
							</view>
							<image class="del-group-icon"
								src="https://img.js.design/assets/img/68ea2748c3a1ea0264725e8d.png#3d5393651c1828cbe3713b462d3da930"
								@click="removeGroup(gIndex)" />
						</view>

						<view class="selected-prod-list">
							<view v-for="(item, pIndex) in group.goodsList" :key="pIndex" class="prod-item">
								<image class="prod-img" :src="item.imgUri?.[0]" mode="aspectFill" />
								<view class="prod-content">
									<view class="prod-name">{{ item.goodsName }}</view>
									<view v-for="specName of item.specNames" class="prod-spec">
										<view>{{ specName }}</view>
									</view>
									<view class="price-wrap">
										<text class="symbol">¥</text>
										<text class="int-val">{{ item.price || item.goodsPrice }}</text>
										<!-- <text class="dec-val">.{{ item.priceDec }}</text> -->
									</view>
								</view>
								<view class="prod-actions">
									<view class="del-icon" @click="removeProduct('group', pIndex as number, gIndex as number)" />
									<view class="stepper-box">
										<view class="step-btn minus" @click="() => item.num = item.num <= 1 ? 1 : item.num - 1">
											－
										</view>
										<text class="count-val">{{ item.num }}</text>
										<view class="step-btn plus" @click="() => item.num += 1">
											＋
										</view>
									</view>
								</view>
							</view>
						</view>

						<view class="fake-select-box" @click="triggerProductSelect('group', gIndex)">
							<text>请选择商品</text>
							<image class="arrow-down" src="@/static/image/merchantPortal/Merchant/toRight.png" />
						</view>

						<view v-if="gIndex < selfSelectedGroups.length - 1" class="group-divider" />
					</view>

					<view v-if="selfSelectedGroups.length === 0" class="empty-tip">
						暂无自选分组，请点击右上角新增
					</view>
				</view>

				<view class="footer-btns">
					<view class="btn cancel-btn" @click="handleCancel">取消</view>
					<view class="btn confirm-btn" @click="handleConfirm">确定</view>
				</view>
			</view>
		</view>
	</view>
</template>

<style lang="scss">
page {
	background: rgba(245, 245, 245, 1);
}
</style>

<style lang="scss" scoped>
// 变量
$text-main: #383838;
$text-light: #999;
$bg-white: #fff;
$bg-input: #F5F5F5;
$yellow: #FDF100;
$border-color: #E5E5E5;

.yellowBg {
	height: 20px;
	background: $yellow;
}

.page-wrapper {
	padding: 12px;
	padding-bottom: calc(env(safe-area-inset-bottom) + 80px);
}

.card {
	background: $bg-white;
	border-radius: 8px;
	padding: 10px 16px;
	margin-bottom: 12px;
}

/* --- 表单通用 --- */
.form-group {
	margin-bottom: 16px;

	.label-row {
		padding-left: 10px;
		font-size: 14px;
		font-weight: 700;
		color: $text-main;
		margin-bottom: 8px;
	}

	.input-box {
		width: 100%;
		height: 40px;
		background: $bg-input;
		border-radius: 8px;
		padding: 0 10px;
		display: flex;
		align-items: center;
		box-sizing: border-box;

		input {
			width: 100%;
			font-size: 14px;
			color: #333;
		}

		&.suffix-box {
			justify-content: space-between;

			.suffix {
				color: $text-main;
				font-size: 14px;
			}
		}
	}

	.helper-text {
		padding-left: 10px;
		font-size: 10px;
		color: $text-light;
		margin-top: 6px;
	}
}

::v-deep .input-placeholder {
	font-size: 14px;
	color: $text-light;
}

/* --- 场地/星期 --- */
.selection-row {
	&.mt-20 {
		margin-top: 20px;
	}

	.row-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 10px;

		.row-title {
			font-size: 14px;
			font-weight: 700;
			color: $text-main;
		}

		.check-all {
			display: flex;
			align-items: center;
			font-size: 14px;
			color: #333;

			.checkbox {
				width: 15px;
				height: 15px;
				border: 1px solid #999;
				border-radius: 2px;
				margin-left: 6px;

				&.checked {
					background: $yellow url('@/static/image/merchantPortal/venues/yes.png') no-repeat center;
					background-size: 10px;
					border-color: $yellow;
				}
			}
		}
	}

	.h-scroll {
		width: 100%;
		white-space: nowrap;

		.scroll-content {
			display: flex;
		}

		.scroll-item {
			background: #F5F5F5;
			color: $text-light;
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 14px;

			&.venue-item {
				height: 32px;
				padding: 0 16px;
				margin-right: 2px;

				&:first-child {
					border-radius: 4px 0 0 4px;
				}

				&:last-child {
					border-radius: 0 4px 4px 0;
					margin-right: 0;
				}

				&.active {
					background: $yellow;
					color: $text-main;
					font-weight: 500;
				}
			}

			&.week-item {
				width: 40px;
				height: 32px;
				margin-right: 4px;

				&:first-child {
					border-radius: 4px 0 0 4px;
				}

				&:last-child {
					border-radius: 0 4px 4px 0;
					margin-right: 0;
				}

				&.active {
					background: $yellow;
					color: $text-main;
					font-weight: 500;
				}
			}
		}
	}
}

/* --- 开关 --- */
.switch-box {
	width: 100%;
	min-height: 47px;
	background: $bg-input;
	border-radius: 8px;
	padding: 9px 10px;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	justify-content: center;

	&.mb-16 {
		margin-bottom: 16px;
	}

	.switch-row-main {
		display: flex;
		justify-content: space-between;
		align-items: center;
		height: 21px;

		.switch-label {
			font-size: 14px;
			font-weight: 700;
			color: $text-main;
			margin: 0;
		}

		.custom-switch {
			width: 44px;
			height: 21px;
			background: #DCDCDC;
			border-radius: 54px;
			position: relative;
			transition: background 0.3s;

			.slider {
				width: 26px;
				height: 17px;
				background: #FFF;
				border-radius: 54px;
				position: absolute;
				left: 2px;
				top: 2px;
				transition: left 0.3s;
			}

			&.active {
				background: #43CF7C;

				.slider {
					left: calc(100% - 26px - 2px);
				}
			}
		}
	}
}

.helper-text {
	padding-left: 10px;
	margin-top: 6px;
	font-size: 10px;
	color: $text-light;
}

/* --- 商品卡片 (套餐 & 自选) --- */
.product-card {
	padding: 0 16px 16px 16px;

	.prod-header {
		height: 45px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		border-bottom: 1px solid $border-color;
		margin-bottom: 12px;

		.left {
			.main-title {
				font-size: 16px;
				font-weight: 700;
				color: $text-main;
				margin-right: 8px;
			}

			.sub-info {
				font-size: 16px;
				color: $text-main;
			}

			.total-price {
				color: #EE0A24;
				font-weight: 700;
			}
		}

		.add-prod-btn {
			width: 60px;
			height: 30px;
			line-height: 30px;
			text-align: center;
			background: linear-gradient(90deg, #FFF280 0%, #FFF48C 100%, #FFE600 100%);
			border-radius: 8px;
			font-size: 14px;
			color: $text-main;
		}
	}

	/* 自选分组样式 */
	.group-wrapper {
		margin-bottom: 20px;

		.group-header {
			display: flex;
			justify-content: space-between;
			align-items: center;
			margin-bottom: 10px;

			.g-info {
				display: flex;
				align-items: center;
				font-size: 14px;
				color: $text-main;

				.g-name {
					font-weight: 700;
					margin-right: 10px;
				}

				.g-count {
					color: #666;
					margin-right: 15px;
				}

				.g-select-limit {
					display: flex;
					align-items: center;
					color: #666;

					.limit-input {
						width: 40px;
						text-align: center;
						border-bottom: 1px solid #ccc;
						margin: 0 4px;
						font-weight: 700;
						color: #333;
					}
				}
			}

			.del-group-icon {
				width: 18px;
				height: 18px;
				opacity: 0.6;
			}
		}

		.group-divider {
			height: 1px;
			background: #eee;
			margin-top: 20px;
		}
	}

	.empty-tip {
		text-align: center;
		font-size: 12px;
		color: #999;
		padding: 20px 0;
	}

	.selected-prod-list {
		.prod-item {
			background: #fff;
			padding: 6px 0;
			margin-bottom: 12px;
			display: flex;
			align-items: center;

			.prod-img {
				width: 60px;
				height: 60px;
				border-radius: 4px;
				margin-right: 10px;
				flex-shrink: 0;
			}

			.prod-content {
				flex: 1;
				height: 60px;
				display: flex;
				flex-direction: column;
				justify-content: space-between;
				padding-right: 10px;

				.prod-name {
					font-size: 14px;
					color: #323232;
				}

				.prod-spec {
					display: flex;
					flex-wrap: wrap;

					view {
						padding: 0 4px;
						// width: 36px;
						height: 15px;
						line-height: 15px;
						text-align: center;
						background: #808080;
						border-radius: 4px;
						font-size: 10px;
						color: #fff;
					}
				}

				.price-wrap {
					color: #FC4848;
					display: flex;
					align-items: baseline;

					.symbol {
						font-size: 10px;
					}

					.int-val {
						font-size: 16px;
						font-weight: 500;
					}

					.dec-val {
						font-size: 10px;
					}
				}
			}

			// 右侧操作区：Top-Delete, Bottom-Stepper
			.prod-actions {
				width: 80px;
				height: 60px;
				display: flex;
				flex-direction: column;
				justify-content: space-between;
				align-items: flex-end;

				.del-icon {
					width: 16px;
					height: 16px;
					background: url('https://img.js.design/assets/img/68ea2748c3a1ea0264725e8d.png#3d5393651c1828cbe3713b462d3da930') no-repeat center;
					background-size: contain;
				}

				.stepper-box {
					display: flex;
					align-items: center;

					.step-btn {
						width: 24px;
						height: 24px;
						display: flex;
						align-items: center;
						justify-content: center;
						font-size: 16px;
						border-radius: 4px;

						&.minus {
							background: #EEE;
							color: #333;
						}

						&.plus {
							background: #FFEB3B;
							color: #333;
						}
					}

					.count-val {
						margin: 0 8px;
						font-size: 16px;
						min-width: 16px;
						text-align: center;
					}
				}
			}
		}
	}

	.fake-select-box {
		height: 39px;
		background: $bg-input;
		border-radius: 8px;
		padding: 0 10px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		color: $text-light;
		font-size: 14px;

		.arrow-down {
			width: 12px;
			height: 12px;
			transform: rotate(90deg);
		}
	}
}

/* --- 底部按钮 --- */
.footer-btns {
	margin-top: 20px;
	display: flex;
	justify-content: space-between;
	padding: 0 30px;

	.btn {
		width: 120px;
		height: 43px;
		border-radius: 8px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 16px;
		font-weight: 500;

		&.cancel-btn {
			background: linear-gradient(90deg, #E8E8E8 0%, #D4D4D4 100%);
			color: #383838;
		}

		&.confirm-btn {
			background: linear-gradient(90deg, #FFF280 0%, #FFE600 100%);
			color: #383838;
		}
	}
}
</style>