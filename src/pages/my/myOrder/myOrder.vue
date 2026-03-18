<script setup lang="ts">
import { computed, ref } from 'vue'
import Navbar from '@/components/navbar/navbar.vue'
import checkIconUrl from '@/static/image/my/order/Vector.png'

interface OrderItem {
	id: string
	orderNo: string
	time: string
	typeName: string
	storeName: string
	amount: string
	status: 0 | 1 | 2 | 3
	checked: boolean
	rejectReason?: string
}

const currentTab = ref(0)
const showModal = ref(false)
const modalTitle = ref('')
const modalMessage = ref('')

const rawList: OrderItem[] = [
	{ id: '1', orderNo: 'YT87897079778868686588', time: '2021/10/19 17:35', typeName: '预定', storeName: '氦气KTV-天府店', amount: '90.02', status: 2, checked: false },
	{ id: '2', orderNo: 'YT87897079778868686589', time: '2025/10/20 18:00', typeName: '商品', storeName: '氦气KTV-天府店', amount: '90.02', status: 0, checked: false },
	{ id: '3', orderNo: 'YT87897079778868686590', time: '2025/10/19 12:30', typeName: '充值', storeName: '氦气KTV-天府店', amount: '90.02', status: 1, checked: false },
	{ id: '4', orderNo: 'YT87897079778868686591', time: '2021/10/18 09:15', typeName: '充值', storeName: '氦气KTV-天府店', amount: '90.02', status: 3, checked: false, rejectReason: '该订单已超过开票期限' },
	{ id: '5', orderNo: 'YT87897079778868686592', time: '2025/10/21 17:35', typeName: '预定', storeName: '氦气KTV-天府店', amount: '150.00', status: 0, checked: false }
]

const orderList = ref<OrderItem[]>(rawList)

const sortedList = computed(() => {
	const time = orderList.value.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
	return time
})

const selectedCount = computed(() => {
	return sortedList.value.filter(item => item.checked).length
})

const isAllSelected = computed(() => {
	const availableItems = sortedList.value.filter(item => item.status === 0)
	return availableItems.length > 0 && availableItems.every(item => item.checked)
})

// --- 新增：获取类型图标方法 ---
function getTypeIcon(typeName: string) {
	const iconMap: Record<string, string> = {
		预定: 'https://img.js.design/assets/img/6912a018444590cd268c27c6.png#3ed6e578570a4bb4a8c564d2bc9179a2',
		商品: 'https://img.js.design/assets/img/6912a0fdd56431f9d681fd48.png#b2f3c5a1f1f1ff95d182abfdd5c8f2b6',
		充值: 'https://img.js.design/assets/img/690c440ed56431f9d6ea2ec5.png#d6341d4ea381521bae083dcba1b33c07'
	}
	// 默认返回预定图标，防止空值
	return iconMap[typeName] || iconMap['预定']
}

function switchTab(index: number) {
	currentTab.value = index
}
function navigateTo(page: string) {
	if (page === 'record') {
		uni.navigateTo({
			url: '/pages/my/InvoiceRecords/InvoiceRecords'// 跳转到开票记录
		})
	} else {
		uni.navigateTo({
			url: '/pages/my/invoiceHeader/invoiceHeader'// 发票抬头
		})
	}
}
function getStatusText(status: number) {
	const map = ['可开票', '开票中', '已开票', '不支持']
	return map[status] || ''
}
function getStatusClass(status: number) {
	const map = ['status-available', 'status-process', 'status-done', 'status-disabled']
	return map[status] || ''
}
function toggleCheck(item: OrderItem) {
	if (item.status !== 0) return
	item.checked = !item.checked
}
function toggleSelectAll() {
	const targetState = !isAllSelected.value
	sortedList.value.forEach((item) => {
		if (item.status === 0) item.checked = targetState
	})
}
function handleCardClick(item: OrderItem) {
	console.log(item.status, currentTab.value)
	if (item.status === 3) {
		modalTitle.value = '无法开票'
		modalMessage.value = item.rejectReason || '该订单暂时不支持开票'
		showModal.value = true
	} else if (currentTab.value === 1) {
		modalTitle.value = '订单详情'
		modalMessage.value = '此处显示订单详情'
		showModal.value = true
	} else {
		toggleCheck(item)
	}
}
function closeModal() {
	showModal.value = false
}
function handleApply() {
	if (selectedCount.value === 0) {
		uni.showToast({ title: '请先选择订单', icon: 'none' })
		return
	}
	console.log('申请开票', sortedList.value.filter(i => i.checked))
}
</script>

<template>
	<view class="page-container">
		<Navbar title="我的订单" :back="true" />

		<view class="top-actions">
			<view class="action-btn" @click="navigateTo('record')">开票记录</view>
			<view class="action-btn" @click="navigateTo('header')">抬头管理</view>
		</view>

		<view class="filter-bar">
			<view class="tabs">
				<view class="tab-item" :class="{ active: currentTab === 0 }" @click="switchTab(0)">
					可开订单
					<view v-if="currentTab === 0" class="active-line" />
				</view>
				<view class="tab-item" :class="{ active: currentTab === 1 }" @click="switchTab(1)">
					其他订单
					<view class="info-icon">i</view>
					<view v-if="currentTab === 1" class="active-line" />
				</view>
			</view>
			<view class="date-picker">
				<text>2025-10-17</text>
				<view class="sort-icon">⇅</view>
			</view>
		</view>

		<scroll-view scroll-y class="list-content">
			<view v-for="(item) in sortedList" :key="item.id" class="order-card">
				<view class="card-row row-check" @click="handleCardClick(item)">
					<view v-if="item.status === 0" class="check-icon" :class="{ checked: item.checked }"
						@click.stop="toggleCheck(item)">
						<image v-if="item.checked" :src="checkIconUrl" class="check-img" mode="aspectFit" />
					</view>
					<view v-else class="check-icon disabled" />
				</view>

				<view class="card-row row-order-info">
					<view class="order-no">订单号：{{ item.orderNo }}</view>
					<view class="status-badge" :class="getStatusClass(item.status)">
						{{ getStatusText(item.status) }}
					</view>
				</view>

				<view class="card-row row-time">
					<text class="time-text">下单时间：{{ item.time }}</text>
				</view>

				<view class="divider-line" />

				<view class="card-row row-2">
					<view class="type-wrapper">
						<image :src="getTypeIcon(item.typeName)" class="type-icon-img" mode="aspectFit" />
						<text class="type-text">{{ item.typeName }}</text>
					</view>
					<view class="store-wrapper">
						<text class="store-name">{{ item.storeName }}</text>
						<view class="arrow-icon">
							<image src="/src/static/image/my/right.png" />
						</view>
					</view>
				</view>

				<view class="card-row row-3">
					<text class="label">合计</text>
					<view class="price-wrapper">
						<text class="symbol">¥</text>
						<text class="amount">{{ item.amount }}</text>
					</view>
				</view>
			</view>
			<view style="height: 100px;" />
		</scroll-view>

		<view class="footer-bar">
			<view class="select-all-wrapper" @click="toggleSelectAll">
				<view class="check-icon" :class="{ checked: isAllSelected }">
					<image v-if="isAllSelected" :src="checkIconUrl" class="check-img" mode="aspectFit" />
				</view>
				<text class="select-text">全选</text>
			</view>
			<view class="selected-info">
				已选发票: {{ selectedCount }}
			</view>
			<view class="apply-btn" @click="handleApply">
				申请发票
			</view>
		</view>
		<view v-if="showModal" class="modal-mask" @click="closeModal">
			<view class="modal-content" @click.stop>
				<view class="modal-title">{{ modalTitle }}</view>
				<view class="modal-body">
					{{ modalMessage }}
				</view>
				<view class="modal-btn" @click="closeModal">知道了</view>
			</view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
/* 定义基础颜色变量 */
$text-main: rgba(56, 56, 56, 1);
$text-sub: rgba(153, 153, 153, 1);
$text-red: rgba(246, 38, 10, 1);
$bg-yellow: #FFEB3B;
$btn-yellow: rgba(255, 235, 59, 1);

.page-container {
	background-color: #F5F5F5;
	height: 100vh;
	/* 强制占满屏幕高度 */
	display: flex;
	/* 开启Flex布局 */
	flex-direction: column;
	/* 垂直方向排列 */
	overflow: hidden;
	/* 隐藏溢出，防止整个页面滚动 */
}

.top-actions {
	display: flex;
	justify-content: space-between;
	align-items: center;
	height: 40px;
	background-color: $uni-color-yellow;
	font-size: 14px;
	color: #333;
	padding: 0 4px;

	.action-btn {
		height: 40px;
		width: 48%;
		text-align: center;
		line-height: 40px;
		opacity: 1;
		border-radius: 5px;
		background: rgba(255, 255, 255, 1);
		box-sizing: border-box;
		font-size: 18px;
		font-weight: 400;
		letter-spacing: 0px;
		line-height: 40px;
		color: rgba(56, 56, 56, 1);
	}

	.divider {
		color: #999;
	}
}

.filter-bar {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 10px 15px;
	background-color: $uni-color-yellow;

	.tabs {
		display: flex;
		gap: 20px;

		.tab-item {
			font-size: 15px;
			font-weight: 500;
			color: #333;
			position: relative;
			padding-bottom: 4px;
			display: flex;
			align-items: center;

			&.active {
				font-weight: 700;
			}

			.active-line {
				position: absolute;
				bottom: 0;
				left: 50%;
				transform: translateX(-50%);
				width: 20px;
				height: 3px;
				background-color: #333;
				border-radius: 2px;
			}

			.info-icon {
				font-size: 10px;
				border: 1px solid #333;
				border-radius: 50%;
				width: 12px;
				height: 12px;
				display: flex;
				justify-content: center;
				align-items: center;
				margin-left: 4px;
			}
		}
	}

	.date-picker {
		display: flex;
		align-items: center;
		font-size: 13px;
		color: #333;

		.sort-icon {
			margin-left: 4px;
			font-weight: bold;
		}
	}
}

.list-content {
	flex: 1;
	height: 0;
	padding: 10px 12px;
	box-sizing: border-box;
	border-radius: 6px;
}

.order-card {
	min-height: 131px;
	border-radius: 6px;
	background: rgba(255, 255, 255, 1);
	box-shadow: 0px 2px 10px rgba(0, 0, 0, 0.05);
	margin-bottom: 10px;
	display: flex;
	flex-direction: column;
	padding: 0 12px 8px 12px;
	box-sizing: border-box;

	.row-check {
		display: flex;
		align-items: center;
		padding-top: 10px;
		min-height: 24px;
		margin-bottom: 4px;

		.check-icon {
			width: 24px;
			height: 24px;
			border-radius: 50%;
			border: 1px solid #ddd;
			box-sizing: border-box;
			display: flex;
			justify-content: center;
			align-items: center;

			&.checked {
				border: none;
			}

			&.disabled {
				background-color: #f5f5f5;
				border: none;
			}

			.check-img {
				width: 25px;
				height: 25px;
			}
		}
	}

	.row-order-info {
		display: flex;
		justify-content: space-around;
		align-items: center;
		margin-bottom: 4px;
		padding-left: 14px;

		.order-no {
			flex: 1;
			height: 17px;
			font-size: 14px;
			color: $text-main;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
			margin-right: 10px;
		}

		.status-badge {
			width: 61px;
			height: 24px;
			border-radius: 13px;
			display: flex;
			justify-content: center;
			align-items: center;
			font-size: 12px;
			flex-shrink: 0;

			&.status-available {
				background: rgba(255, 250, 207, 1);
				color: rgba(255, 141, 26, 1);
			}

			&.status-done {
				background: rgba(225, 247, 236, 1);
				color: rgba(37, 192, 90, 1);
			}

			&.status-process {
				background: rgba(255, 247, 244, 1);
				color: rgba(255, 103, 34, 1);
			}

			&.status-disabled {
				background: rgba(235, 235, 235, 1);
				color: rgba(128, 128, 128, 1);
			}
		}
	}

	.row-time {
		padding-left: 14px;

		.time-text {
			font-size: 12px;
			color: $text-sub;
		}
	}

	.divider-line {
		margin-top: 10px;
	}

	.row-2 {
		height: 28px;
		display: flex;
		justify-content: space-between;
		align-items: center;
		border-top: 1px solid #f5f5f5;
		border-bottom: 1px solid #f5f5f5;
		padding-left: 14px;
		margin-right: 6px;

		.type-wrapper {
			display: flex;
			align-items: center;

			.type-icon-img {
				width: 19px;
				height: 19px;
				border-radius: 4px;
			}

			.type-text {
				margin-left: 8px;
				font-size: 15px;
				color: rgba(51, 51, 51, 1);
			}
		}

		.store-wrapper {
			display: flex;
			align-items: center;

			.store-name {
				font-size: 16px;
				font-weight: 700;
				color: $text-main;
				font-family: "Alibaba PuHuiTi", sans-serif;
			}

			.arrow-icon {
				margin-left: 8px;
				font-size: 12px;
				color: #999;
				display: flex;
				align-items: center;

				>image {
					width: 8px;
					height: 14px;
					margin-left: 4px;
				}
			}
		}
	}

	.row-3 {
		display: flex;
		justify-content: flex-end;
		align-items: center;
		// padding-right: 14px;

		.label {
			font-size: 14px;
			color: rgba(51, 51, 51, 1);
			margin-right: 4px;
		}

		.price-wrapper {
			display: flex;
			align-items: baseline;
			color: $text-red;

			.symbol {
				font-size: 14px;
			}

			.amount {
				font-size: 20px;
				font-weight: 700;
				margin-right: 6px;
			}
		}
	}
}

.footer-bar {
	position: fixed;
	bottom: 0;
	left: 0;
	width: 100%;
	height: 77px;
	background: #fff;
	box-shadow: 1px -4px 10px rgba(0, 0, 0, 0.04);
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0 15px;
	box-sizing: border-box;
	z-index: 100;

	.select-all-wrapper {
		display: flex;
		align-items: center;

		.check-icon {
			width: 25px;
			height: 25px;
			border-radius: 50%;
			border: 1px solid #ccc;
			margin-right: 8px;
			display: flex;
			justify-content: center;
			align-items: center;

			&.checked {
				// background-color: $btn-yellow;
				border: none;
				border: 1px solid transparent;
			}

			.check-img {
				width: 25px;
				height: 25px;
			}
		}

		.select-text {
			font-size: 13px;
			color: #000;
		}
	}

	.selected-info {
		font-size: 13px;
		color: #000;
	}

	.apply-btn {
		width: 101px;
		height: 39px;
		border-radius: 8px;
		background: $btn-yellow;
		display: flex;
		justify-content: center;
		align-items: center;
		font-size: 16px;
		color: $text-main;
	}
}

.modal-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.5);
	z-index: 999;
	display: flex;
	justify-content: center;
	align-items: center;
}

.modal-content {
	width: 80%;
	background: #fff;
	border-radius: 12px;
	padding: 20px;
	text-align: center;

	.modal-title {
		font-size: 18px;
		font-weight: bold;
		margin-bottom: 10px;
	}

	.modal-body {
		font-size: 15px;
		color: #666;
		margin-bottom: 20px;
		min-height: 40px;
	}

	.modal-btn {
		background: $btn-yellow;
		padding: 10px;
		border-radius: 20px;
		font-size: 14px;
	}
}
</style>