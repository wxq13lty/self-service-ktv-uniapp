<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'
import ActionPopup from '@/components/merchantPortalWindow/ActionPopup.vue'
import TimeRangeSelector from '@/components/merchantPortalWindow/TimeRangeSelector.vue'
import Navbar from '@/components/navbar/navbar.vue'
import UpWindow from '@/components/upWindow/upWindow.vue'

const isBooking = ref(true)
const orderId = ref('')
// --- 弹窗与交互逻辑 ---
const showPopup = ref(false)
const disabledBtns = ref<string[]>([]) // 存储已置灰的按钮
const currentAction = ref('') // 当前正在操作的按钮名称
const showActionPopup = ref(false) // 复杂业务弹窗
const currentActionType = ref('') // 'renew' | 'change' | 'checkout'
const actionPopupTitle = ref('')
const isRecordsExpanded = ref(true)
const recordList = ref([
	{ time: '2025-12-12 12:30', role: '管理员', name: '张姐', title: '订单续时', content: '续时1小时...', note: 'xxx' },
	{ time: '2025-12-12 12:30', role: '微信昵称', name: 'xxx', title: '提前开始', content: '提前开始', note: 'xxx' },
	{ time: '2025-12-12 12:30', role: '管理员', name: '小张', title: '管理员退款', content: '订单已退款', note: '团购券已退回', isRefundNote: true }
])

// 弹窗配置对象
const popupConfig = ref({
	title: '温馨提示',
	content: '',
	desc: ''
})

// 按钮文案映射 (根据你的图片和推断)
const actionMap: Record<string, any> = {
	取消: {
		content: '取消订单，不会退款！仅取消！您是否确认取消订单？',
		desc: '进行中的订单会立即关电并结束'
	},
	退款: {
		content: '团购券下单的订单退款，不退回团购券，需用户在团购平台自行申请退款！您是否确认此订单退款？',
		desc: '进行中的订单会立即关电并结束'
	},
	开始订单: {
		content: '订单未到预约时间，您是否确认提前开始消费？',
		desc: ''
	},
	结束订单: {
		content: '您是否确认提前结束订单，并立即关电？',
		desc: ''
	},
	备货完成: {
		content: '您是否确认商品已备货完成？',
		desc: ''
	},
	商品配送: {
		content: '您是否确认商品已送达顾客？', // 对应 image_b5cc99.png
		desc: ''
	},
	小票打印: {
		content: '您是否确认打印订单小票',
		desc: ''
	},
	结账: {
		content: '是否确认对当前订单进行结账？',
		desc: '结账后订单将标记为已完成'
	},
	订单续时: {
		content: '是否确认对当前订单进行续时操作？',
		desc: ''
	}
	// 其他按钮可以继续补充...
}

// 点击管理按钮
function handleManageClick(btnName: string) {
	// 1. 复杂弹窗逻辑
	if (btnName === '订单续时') {
		currentActionType.value = 'renew'
		actionPopupTitle.value = '订单续时'
		showActionPopup.value = true
		return
	}
	if (btnName === '换位置/改时间') {
		currentActionType.value = 'change'
		actionPopupTitle.value = '改位置/改时间'
		showActionPopup.value = true
		return
	}
	if (btnName === '结账') {
		currentActionType.value = 'checkout'
		actionPopupTitle.value = '挂单结账'
		showActionPopup.value = true
		return
	}
	// 1. 如果已禁用，不响应
	if (isDisabled(btnName)) return

	// 2. 获取对应的弹窗文案
	const config = actionMap[btnName]

	// 如果没有配置弹窗文案，直接执行(或者给个默认提示)
	if (!config) {
		uni.showToast({ title: '该功能暂未配置', icon: 'none' })
		return
	}

	// 3. 设置弹窗内容并显示
	popupConfig.value = {
		title: '温馨提示',
		content: config.content,
		desc: config.desc
	}
	currentAction.value = btnName
	showPopup.value = true
}

// 弹窗点击确定
function handlePopupConfirm() {
	const action = currentAction.value

	// 1. 置灰按钮
	disabledBtns.value.push(action)

	// 2. 模拟从本地缓存获取用户信息
	const userInfo = uni.getStorageSync('userInfo') || { nickname: '店长(本地)' }
	const operatorName = userInfo.nickname || '当前操作员'

	// 3. 获取当前时间
	const now = new Date()
	const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

	// 4. 添加操作记录 (添加到数组头部)
	recordList.value.unshift({
		time: timeStr,
		role: '管理员', // 假装是管理员操作
		name: operatorName,
		title: action, // 标题就是按钮名
		content: `执行了${action}操作`,
		note: '',
		isRefundNote: false
	})

	// 5. 关闭弹窗
	showPopup.value = false
	uni.showToast({ title: '操作成功', icon: 'success' })
}

// 判断按钮是否被禁用
function isDisabled(btnName: string) {
	return disabledBtns.value.includes(btnName)
}
// 接收页面参数
onLoad((options) => {
	if (options?.type) isBooking.value = options.type === 'booking'
	if (options?.id) orderId.value = options.id
})

const orderInfo = ref({
	// ... 静态数据 ...
	roomName: 'V777【大玻璃窗、沙发】',
	isPowerOn: true,
	startTime: '19:00',
	startDate: '2025-09-11',
	endTime: '23:59',
	endDate: '2025-09-11',
	duration: 5,
	userAvatar: 'https://img.js.design/assets/img/647327676bd57be525ac8e80.png',
	userName: '狂奔的蜗牛',
	isHang: true,
	userPhone: '18366628886',
	status: 'consuming',
	statusText: '消费中',
	orderTime: '2025-09-10 12:12',
	payStatus: '待支付',
	orderNo: 'MK6898789489489789789',
	totalPrice: 216,
	pickupCode: '123456',
	goodsList: [
		{ name: '百威红瓶 (275ml/瓶)', spec: '冷冻', count: 6 },
		{ name: '百威红瓶 (275ml/瓶)', spec: '冷冻', count: 6 }
	]
})

// 按钮处理
// const handleManageClick = (btnName : string) => {
// 	if (isDisabled(btnName)) return

// 	// 2. 简单提示弹窗逻辑 (UpWindow)
// 	const config = actionMap[btnName]
// 	if (config) {
// 		upWindowConfig.value = {
// 			title: '温馨提示',
// 			content: config.content,
// 			desc: config.desc
// 		}
// 		currentAction.value = btnName
// 		showUpWindow.value = true
// 	} else {
// 		uni.showToast({ title: '功能暂未配置', icon: 'none' })
// 	}
// }

// 复杂弹窗确认
function handleActionConfirm() {
	// 这里处理续时、改位、结账的实际逻辑
	console.log('Confirmed action:', currentActionType.value)

	// 模拟添加记录
	let actionName = ''
	if (currentActionType.value === 'renew') actionName = '订单续时'
	else if (currentActionType.value === 'change') actionName = '换位置/改时间'
	else if (currentActionType.value === 'checkout') actionName = '结账'

	if (actionName) {
		addRecord(actionName)
		// 结账可能需要禁用按钮
		if (actionName === '结账') disabledBtns.value.push('结账')
	}
	showActionPopup.value = false
}

// 模拟添加记录
function addRecord(actionName: string) {
	const now = new Date()
	const timeStr = `${now.getMonth() + 1}-${now.getDate()} ${now.getHours()}:${now.getMinutes()}`
	recordList.value.unshift({
		time: `2025-${timeStr}`,
		role: '管理员',
		name: '当前操作员',
		title: actionName,
		content: `执行了${actionName}`,
		note: ''
	})
}

// ... 其他 Mock 数据 ...
const showPriceDetail = ref(false)
const priceDetailList = ref([ /* ... */
	{ name: '场地费 (美团/抖音/小红书)', amount: 123 },
	{ name: '押金 (剩余押金可退)', amount: 123 },
	{ name: '优惠券折扣', amount: -123, isCoupon: true },
	{ name: '会员折扣', amount: -123 },
	{ name: '订单退款', amount: -123 },
	{ name: '订单续费', amount: -123 },
	{ name: '减免优惠', amount: -123 }
])

// 按钮列表更新
const bookingBtns = ['取消', '订单续时', '开始订单', '退款', '换位置/改时间', '结束订单', '结账', '小票打印']
const goodsBtns = ['退款', '商品送达', '小票打印']

const currentActionBtns = computed(() => isBooking.value ? bookingBtns : goodsBtns)

// --- 辅助函数 ---
const totalGoodsCount = computed(() => {
	return orderInfo.value.goodsList.reduce((sum, item) => sum + item.count, 0)
})

function getStatusClass(status: string) {
	if (status === 'consuming') return 'status-yellow'
	if (status === 'pending') return 'status-green'
	return 'status-gray'
}

function getBtnStyle(btnName: string) {
	const yellowKeys = ['续时', '开始', '结束', '结账', '打印']
	const isYellow = yellowKeys.some(key => btnName.includes(key))
	return isYellow ? 'btn-yellow' : 'btn-gray'
}

function isHighlightTitle(title: string) {
	return ['订单续时', '提前开始'].includes(title)
}
</script>

<template>
	<view class="container">
		<Navbar title="订单详情" :back="true" />
		<view class="yellowBg" />

		<view class="page-wrapper">
			<view class="content">
				<view class="detail-card">
					<view class="card-header">
						<text class="room-name">{{ isBooking ? orderInfo.roomName : '商品订单' }}</text>
						<view v-if="isBooking" class="power-status">
							<view class="status-dot" :class="{ on: orderInfo.isPowerOn }" />
							<text class="status-text">电源</text>
						</view>
					</view>

					<view v-if="isBooking" class="time-axis">
						<view class="time-block">
							<text class="time-big">{{ orderInfo.startTime }}</text>
							<text class="date-small">{{ orderInfo.startDate }}</text>
						</view>
						<view class="duration-block">
							<text class="duration-text">共{{ orderInfo.duration }}小时</text>
							<view class="dashed-line" />
						</view>
						<view class="time-block">
							<text class="time-big">{{ orderInfo.endTime }}</text>
							<text class="date-small">{{ orderInfo.endDate }}</text>
						</view>
					</view>

					<view class="user-box">
						<view class="avatar-wrap" :style="{ backgroundImage: `url(${orderInfo.userAvatar})` }">
							<view class="vip-badge" />
						</view>
						<view class="user-detail">
							<view class="name-row">
								<text class="user-name">{{ orderInfo.userName }}</text>
								<view v-if="orderInfo.isHang" class="hang-tag">挂单</view>
							</view>
							<view class="phone-row">
								<text class="phone">{{ orderInfo.userPhone }}</text>
								<image class="copy-icon"
									src="https://img.js.design/assets/img/68f9f5c203df0d2c632e756b.png#93db5d7a060e2a0a176e19e1388513f2" />
							</view>
						</view>
						<view class="status-btn" :class="getStatusClass(orderInfo.status)">
							{{ orderInfo.statusText }}
						</view>
					</view>

					<view v-if="orderInfo.goodsList && orderInfo.goodsList.length > 0" class="goods-section borders">
						<view class="goods-header">
							<text class="title">商品 (共{{ totalGoodsCount }}件)</text>
							<view class="goods-detail-link">
								<text>明细</text>
								<image src="@/static/image/merchantPortal/Merchant/toRight.png" class="arrow-icon" mode="aspectFit" />
							</view>
						</view>
						<view class="goods-list-wrap">
							<view v-for="(goods, idx) in orderInfo.goodsList" :key="idx" class="goods-row">
								<text class="g-name">{{ goods.name }} ({{ goods.spec }})</text>
								<text class="g-count">X{{ goods.count }}</text>
							</view>
						</view>
					</view>

					<view class="info-list">
						<view class="info-row">
							<text class="label">下单时间</text>
							<text class="val">{{ orderInfo.orderTime }}</text>
						</view>
						<view class="info-row">
							<text class="label">订单状态</text>
							<text class="val red-text">{{ orderInfo.payStatus }}</text>
						</view>
						<view class="info-row">
							<text class="label">订单编号</text>
							<view class="val-wrap">
								<text class="order-no">{{ orderInfo.orderNo }}</text>
								<image class="copy-icon"
									src="https://img.js.design/assets/img/68f9f5c203df0d2c632e756b.png#93db5d7a060e2a0a176e19e1388513f2" />
								<view class="link-tag">
									<image src="@/static/image/merchantPortal/Merchant/toRight.png" class="link-icon" />
									<text>关联</text>
								</view>
							</view>
						</view>
						<view v-if="!isBooking" class="info-row">
							<text class="label">取餐码</text>
							<view class="pickup-code">{{ orderInfo.pickupCode }}</view>
						</view>

						<view class="info-row bottom-row">
							<view class="left-group">
								<text class="label">订单来源</text>
								<image class="source-icon"
									src="https://img.js.design/assets/img/68db9d8c3f22157da69c4dbb.png#2fad4986c94a238480d610498ecdc6c6" />
							</view>
							<view class="center-group">
								<text class="label">总价</text>
								<text class="price-big">{{ orderInfo.totalPrice }}元</text>
							</view>
							<view class="right-group" @click="showPriceDetail = !showPriceDetail">
								<text>{{ isBooking ? '详情' : '明细' }}</text>
								<image src="@/static/image/merchantPortal/Merchant/toRight.png" class="arrow-icon"
									:class="{ rotate: showPriceDetail }" />
							</view>
						</view>

						<view v-if="showPriceDetail" class="price-breakdown">
							<view v-for="(price, pIdx) in priceDetailList" :key="pIdx" class="bk-row">
								<view class="bk-left">
									<text v-if="price.isCoupon" class="coupon-tag">券</text>
									<text class="bk-name">{{ price.name }}</text>
								</view>
								<text class="bk-val" :class="{ red: price.amount < 0 }">{{ price.amount }}元</text>
							</view>
						</view>
					</view>
				</view>

				<view class="manage-card">
					<view class="card-title">
						<text>订单管理</text>
						<view class="title-bg" />
					</view>

					<view class="btn-grid">
						<view v-for="(btn, bIdx) in currentActionBtns" :key="bIdx" class="action-btn"
							:class="[getBtnStyle(btn), { 'btn-disabled': isDisabled(btn) }]" @click="handleManageClick(btn)">
							{{ btn }}
						</view>
					</view>
				</view>

				<view v-if="isBooking" class="record-card">
					<view class="card-header" @click="isRecordsExpanded = !isRecordsExpanded">
						<view class="title-box">
							<text class="title">操作记录</text>
							<view class="title-bg" />
						</view>
						<view class="expand-box">
							<text>{{ isRecordsExpanded ? '收起' : '展开' }}</text>
							<image src="/static/image/merchantPortal/commencement/toright.png" class="arrow-icon"
								:class="{ rotate: isRecordsExpanded }" />
						</view>
					</view>
					<view v-if="isRecordsExpanded" class="record-list">
						<view v-for="(rec, rIdx) in recordList" :key="rIdx" class="record-item-outer">
							<view class="record-item-inner">
								<view class="rec-top">
									<text class="time">{{ rec.time }}</text>
									<text class="person">{{ rec.role }} ({{ rec.name }})</text>
								</view>
								<view class="rec-title" :class="{ orange: isHighlightTitle(rec.title) }">
									{{ rec.title }}
								</view>
								<view v-if="rec.content" class="rec-content">{{ rec.content }}</view>
								<view v-if="rec.note" class="rec-note">
									备注：<text :class="{ red: rec.isRefundNote }">{{ rec.note }}</text>
								</view>
							</view>
						</view>
					</view>
				</view>

				<view style="height: 40px;" />
			</view>
		</view>
		<UpWindow v-model:show="showPopup" :title="popupConfig.title" :content="popupConfig.content"
			:desc="popupConfig.desc" align="left" @confirm="handlePopupConfirm" />

		<!-- 底部弹窗黄色渐变 -->
		<ActionPopup v-model:visible="showActionPopup" :title="actionPopupTitle" @confirm="handleActionConfirm">
			<view v-if="currentActionType === 'renew'">
				<view class="white-box">
					<TimeRangeSelector />
				</view>

				<view class="white-box">
					<view class="form-row">
						<text class="label">续费单价</text>
						<view class="input-box read-only">18.8/时</view>
					</view>
					<view class="form-row">
						<text class="label">计费价格</text>
						<view class="input-box">
							<input type="text" placeholder="请输入">
						</view>
					</view>
					<view class="form-col">
						<text class="label">备注说明</text>
						<view class="textarea-box">
							<textarea auto-height />
						</view>
					</view>
				</view>
			</view>

			<view v-if="currentActionType === 'change'">
				<view class="white-box">
					<TimeRangeSelector />
				</view>

				<view class="white-box">
					<view class="form-row">
						<text class="label">消费场地</text>
						<view class="input-box select-box">
							<text>场地名称</text>
							<image src="@/static/image/merchantPortal/Merchant/toRight.png" class="arrow-down" />
						</view>
					</view>
					<view class="form-col">
						<text class="label">备注说明</text>
						<view class="textarea-box">
							<textarea auto-height />
						</view>
					</view>
				</view>
			</view>

			<view v-if="currentActionType === 'checkout'">
				<view class="white-box">
					<view class="checkout-amount">
						<text class="label">应付金额</text>
						<text class="amount">120元</text>
					</view>
					<view class="form-col">
						<text class="label">顾客线下买单</text>
						<view class="input-box">
							<input type="text" value="120元" disabled>
						</view>
					</view>
				</view>

				<view class="white-box">
					<view class="payment-method">
						<view class="pm-header">
							<text class="label">支付方式</text>
							<view class="small-tag">小票打印</view>
						</view>
						<view class="pm-options">
							<view class="pm-item">
								<view class="icon-placeholder scan-icon">
									<text class="iconfont-scan" />
								</view>
								<text>扫顾客支付码</text>
							</view>
							<view class="pm-item">
								<view class="icon-placeholder qr-icon" />
								<text>顾客主动扫码</text>
							</view>
						</view>
					</view>
				</view>

				<view class="white-box">
					<view class="form-col" style="margin-bottom: 0;">
						<text class="label">备注说明</text>
						<view class="textarea-box">
							<textarea />
						</view>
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
.yellowBg {
	height: 50px;
	opacity: 1;
	background: $uni-color-yellow;
}

.page-wrapper {
	background-color: transparent;
	box-sizing: border-box;
	padding: 12px;
	padding-bottom: 30px;
	position: relative;
	z-index: 2;
	display: flex;
	flex-direction: column;

	.content {
		margin-top: -50px;
	}
}

/* --- 1. 详情卡片 --- */
.detail-card {
	background: #FFFFFF;
	border-radius: 8px;
	padding: 12px;
	margin-bottom: 12px;

	.card-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 12px;
		padding-bottom: 10px;
		border-bottom: 1px solid #EEE;

		.room-name {
			font-size: 16px;
			font-weight: 700;
			color: #000;
		}

		.power-status {
			display: flex;
			align-items: center;

			.status-dot {
				width: 12px;
				height: 12px;
				border-radius: 50%;
				background: #ccc;
				margin-right: 4px;

				&.on {
					background: #40FF4D;
				}
			}

			.status-text {
				font-size: 12px;
				color: #666;
			}
		}
	}

	.time-axis {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0 10px;
		margin-bottom: 15px;

		.time-block {
			display: flex;
			flex-direction: column;
			align-items: center;

			.time-big {
				font-size: 24px;
				font-weight: 700;
				color: #333;
			}

			.date-small {
				font-size: 12px;
				color: #999;
			}
		}

		.duration-block {
			display: flex;
			flex-direction: column;
			align-items: center;

			.duration-text {
				font-size: 14px;
				color: #333;
				margin-bottom: 4px;
			}

			.dashed-line {
				width: 80px;
				height: 1px;
				border-bottom: 1px dashed #ccc;
			}
		}
	}

	.user-box {
		background: #F8F8F8;
		border-radius: 8px;
		padding: 8px;
		display: flex;
		align-items: center;
		margin-bottom: 12px;

		.avatar-wrap {
			width: 40px;
			height: 40px;
			border-radius: 50%;
			background-size: cover;
			margin-right: 10px;
			position: relative;

			.vip-badge {
				position: absolute;
				bottom: 0;
				right: -2px;
				width: 14px;
				height: 14px;
				background: #333;
				border: 1px solid #fff;
				border-radius: 50%;
			}
		}

		.user-detail {
			flex: 1;

			.name-row {
				display: flex;
				align-items: center;
				margin-bottom: 2px;

				.user-name {
					font-size: 16px;
					font-weight: 700;
					color: #333;
				}

				.hang-tag {
					margin-left: 6px;
					padding: 0 6px;
					background: #FF7354;
					color: #fff;
					font-size: 10px;
					border-radius: 10px;
				}
			}

			.phone-row {
				display: flex;
				align-items: center;

				.phone {
					font-size: 12px;
					color: #666;
				}

				.copy-icon {
					width: 12px;
					height: 12px;
					margin-left: 6px;
				}
			}
		}

		.status-btn {
			padding: 4px 12px;
			border-radius: 13px;
			font-size: 12px;
			font-weight: 500;

			&.status-yellow {
				background: #FFFACF;
				color: #FF8D1A;
			}

			&.status-green {
				background: #E1F7EC;
				color: #25C05A;
			}

			&.status-gray {
				background: #E5E5E5;
				color: #808080;
			}
		}
	}

	.goods-section {
		padding: 12px 0;
		// 增加上下分割线
		border-top: 1px solid #EEE;
		border-bottom: 1px solid #EEE;
		margin-bottom: 12px;

		.goods-header {
			display: flex;
			justify-content: space-between;
			align-items: center; // 垂直居中
			margin-bottom: 8px;

			.title {
				font-size: 14px;
				font-weight: 500;
				color: #000;
			}

			.goods-detail-link {
				display: flex;
				align-items: center; // 垂直居中
				font-size: 12px;
				color: #666;

				.arrow-icon {
					width: 10px;
					height: 10px;
					margin-left: 4px;
				}
			}
		}

		.goods-list-wrap {
			background: #F5F5F5;
			border-radius: 6px;
			padding: 8px 11px;

			.goods-row {
				display: flex;
				justify-content: space-between;
				font-size: 12px;
				color: #808080;
				margin-bottom: 4px;

				&:last-child {
					margin-bottom: 0;
				}
			}
		}
	}

	.info-list {
		.info-row {
			display: flex;
			justify-content: space-between;
			align-items: center;
			margin-bottom: 8px;
			font-size: 14px;

			.label {
				color: #666;
			}

			.val {
				color: #000;

				&.red-text {
					color: #D43030;
				}
			}

			.val-wrap {
				display: flex;
				align-items: center;

				.order-no {
					color: #000;
				}

				.copy-icon {
					width: 13px;
					height: 12px;
					margin-left: 6px;
				}

				.link-tag {
					margin-left: 8px;
					background: #FFFBD6;
					border-radius: 50px;
					padding: 2px 6px;
					display: flex;
					align-items: center;

					.link-icon {
						width: 10px;
						height: 10px;
						margin-right: 2px;
					}

					text {
						font-size: 10px;
						color: #333;
					}
				}
			}

			.pickup-code {
				background: #FFEB3B;
				color: #383838;
				font-size: 12px;
				font-weight: 700;
				padding: 2px 10px;
				border-radius: 47px;
			}

			&.bottom-row {
				margin-top: 10px;
				padding-top: 10px;
				border-top: 1px solid #EEE;
				justify-content: flex-start;
				margin-bottom: 0;

				.left-group {
					flex: 1;
					display: flex;
					align-items: center;
					margin-right: 10px;

					.source-icon {
						width: 18px;
						height: 18px;
						margin-left: 6px;
						border-radius: 8px;
					}
				}

				.center-group {
					flex: 1;
					display: flex;
					align-items: center;

					.price-big {
						color: #D43030;
						font-weight: 700;
						font-size: 16px;
						margin-left: 6px;
					}
				}

				.right-group {
					display: flex;
					align-items: center;
					font-size: 12px;
					color: #666;

					.arrow-icon {
						margin-left: 4px;
						width: 8px;
						height: 8px;
						transition: transform 0.3s;

						&.rotate {
							transform: rotate(90deg);
						}
					}
				}
			}
		}

		.price-breakdown {
			margin-top: 10px;
			background: #F8F8F8;
			border-radius: 6px;
			padding: 10px 12px;

			.bk-row {
				display: flex;
				justify-content: space-between;
				margin-bottom: 6px;
				font-size: 13px;
				color: #666;

				&:last-child {
					margin-bottom: 0;
				}

				.bk-left {
					display: flex;
					align-items: center;

					.coupon-tag {
						background: #FFEB3B;
						color: #000;
						font-size: 10px;
						padding: 0 3px;
						border-radius: 2px;
						margin-right: 4px;
					}
				}

				.bk-val {
					&.red {
						color: #D43030;
					}
				}
			}
		}
	}
}

/* --- 2. 订单管理 --- */
.manage-card {
	background: #FFFFFF;
	border-radius: 8px;
	padding: 12px;
	margin-bottom: 12px;

	.card-title {
		position: relative;
		display: inline-block;
		margin-bottom: 12px;

		text {
			font-size: 20px;
			font-weight: 700;
			color: #383838;
			position: relative;
			z-index: 2;
		}

		.title-bg {
			position: absolute;
			bottom: 2px;
			left: 0;
			width: 100%;
			height: 8px;
			background: rgba(255, 235, 59, 0.4);
			z-index: 1;
			border-radius: 4px;
		}
	}

	.btn-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;

		.action-btn {
			width: calc((100% - 20px) / 3); // 3列
			height: 35px;
			line-height: 35px;
			text-align: center;
			border-radius: 6px;
			font-size: 14px;
			color: #383838;

			&.btn-gray {
				background: #C7C7C7;
			}

			&.btn-yellow {
				background: #FFF100;
			}
		}
	}
}

/* --- 3. 操作记录 --- */
.record-card {
	background: #FFFFFF;
	border-radius: 8px;
	padding: 12px;
	margin-bottom: 12px;

	.card-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 10px;

		.title-box {
			position: relative;

			.title {
				font-size: 18px;
				font-weight: 700;
				color: #333;
				position: relative;
				z-index: 2;
			}

			.title-bg {
				position: absolute;
				bottom: 2px;
				left: 0;
				width: 100%;
				height: 6px;
				background: rgba(255, 235, 59, 0.5);
				z-index: 1;
			}
		}

		.expand-box {
			font-size: 12px;
			color: #666;
			display: flex;
			align-items: center;

			.arrow-icon {
				width: 8px;
				height: 8px;
				margin-left: 4px;
				transition: transform 0.3s;

				&.rotate {
					transform: rotate(90deg);
				}
			}
		}
	}

	.record-list {
		.record-item-outer {
			background: #F5F5F5; // 灰色背景
			border-radius: 8px;
			padding: 8px;
			margin-bottom: 10px;

			.record-item-inner {
				background: #FFFFFF;
				border-radius: 8px;
				padding: 10px;

				.rec-top {
					display: flex;
					justify-content: space-between;
					font-size: 12px;
					color: rgba(0, 0, 0, 0.4);
					margin-bottom: 6px;

					.person {
						color: #383838;
					}
				}

				.rec-title {
					font-size: 14px;
					font-weight: 700;
					color: #000;
					margin-bottom: 6px;

					&.orange {
						color: #FF8D1A;
					}
				}

				.rec-content,
				.rec-note {
					font-size: 12px;
					color: #666;
					line-height: 1.5;
					margin-bottom: 2px;

					.red {
						color: #FF5722;
					}
				}
			}
		}
	}
}

.form-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 12px;

	.label {
		font-size: 14px;
		font-weight: 700;
		color: #333;
		width: 70px; // 固定宽度对齐
	}

	.input-box {
		flex: 1;
		height: 39px;
		opacity: 1;
		border-radius: 8px;
		background: rgba(245, 245, 245, 1);
		display: flex;
		align-items: center;
		padding: 0 10px;

		&.read-only {
			color: #666;
		}

		input {
			font-size: 14px;
			width: 100%;
		}

		&.select-box {
			justify-content: space-between;
			color: #999;

			.arrow-down {
				width: 7px;
				height: 12px;
				transform: rotate(90deg);
			}
		}
	}
}

.white-box {
	background: #FFFFFF;
	border-radius: 8px;
	padding: 15px;
	margin-bottom: 12px; // 卡片之间的间距

	&:last-child {
		margin-bottom: 0;
	}
}

.form-col {
	margin-bottom: 12px;

	.label {
		box-sizing: border-box;
		padding: 10px;
		font-size: 14px;
		font-weight: 700;
		color: #333;
		display: block;
		margin-bottom: 8px;
	}

	.input-box {
		flex: 1;
		height: 39px;
		opacity: 1;
		border-radius: 8px;
		background: rgba(245, 245, 245, 1);
		box-sizing: border-box;
		padding: 10px;
		display: flex;
		align-items: center;
	}

	.textarea-box {
		background: rgba(245, 245, 245, 1);
		border-radius: 4px;
		min-height: 60px;

		textarea {
			height: 100px;
		}
	}
}

/* 结账特定样式 */
.checkout-amount {
	text-align: center;
	margin-bottom: 15px;

	.label {
		font-size: 14px;
		font-weight: 500;
		color: rgba(0, 0, 0, 1);
		display: block;
		margin-bottom: 4px;
		text-align: left;
	}

	.amount {
		font-size: 24px;
		color: #D43030;
		font-weight: 700;
	}
}

.payment-method {
	// margin-bottom: 15px;

	.pm-header {
		display: flex;
		justify-content: space-between;
		margin-bottom: 8px;

		.label {
			font-size: 14px;
			font-weight: 700;
		}

		.small-tag {
			background: #FFEB3B;
			font-size: 10px;
			padding: 2px 6px;
			border-radius: 4px;
		}
	}

	.pm-options {
		display: flex;
		justify-content: space-between;
		gap: 10px;

		.pm-item {
			flex: 1;
			display: flex;
			flex-direction: column;
			align-items: center;

			.icon-placeholder {
				width: 85px;
				height: 85px;
				background: #EEE;
				border-radius: 8px;
				margin-bottom: 8px;

				// 实际开发替换为扫码/被扫图标
				&.scan-icon {
					border: 2px solid #333;
				}

				&.qr-icon {
					border: 2px dashed #333;
				}
			}

			text {
				font-size: 12px;
				color: #999;
			}
		}
	}
}
</style>