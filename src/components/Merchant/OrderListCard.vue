<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
	// 'booking' | 'goods'
	orderType: {
		type: String,
		default: 'booking'
	},
	orderData: {
		type: Object,
		required: true
	}
})
const emits = defineEmits(['cardClick', 'changeUser'])
// 来源图标映射（source 是数字）
const sourceIconMap: { [key: number]: string } = {
	0: '', // 小程序（暂无图片）
	1: 'https://img.js.design/assets/img/68db9d8c3f22157da69c4dbb.png#2fad4986c94a238480d610498ecdc6c6', // 抖音
	2: '' // 美团（暂无图片）
}

// 支付状态文案（payStatus 是数字）
// function getPayStatusText(status?: number) {
// 	const map: { [key: number]: string } = {
// 		0: '未支付',
// 		1: '已支付'
// 	}
// 	return map[status ?? -1] || '未知'
// }

// 状态样式映射（orderStatus 是数字）
const statusClass = computed(() => {
	const s = props.orderData.orderStatus
	if (s === 1) return 'consuming' // 1-消费中/配送中 (奶黄)
	if (s === 0 || s === 2) return 'pending' // 0-待消费, 2-待配送 (绿)
	if (s === 3 || s === 4 || s === 5) return 'grey' // 3-已取消, 4-已完成, 5-已拒绝 (灰)
	return ''
})

// 状态文案（orderStatus 是数字）
function getStatusText(status?: number) {
	const map: { [key: number]: string } = {
		1: '未支付',
		2: '待消费',
		3: '使用中',
		4: '已完成',
		5: '已取消'
	}
	return map[status ?? -1] || '未知状态'
}

// 商品总数（goodsVOS 字段）
const totalGoodsCount = computed(() => {
	if (!props.orderData.goodsVOS) return 0
	return props.orderData.goodsVOS.reduce((acc: number, item: any) => acc + (item.num || 0), 0)
})

// 格式化时间戳为 YYYY-MM-DD hh:mm
function formatTimestamp(val?: string | number) {
	if (!val) return ''
	const d = new Date(typeof val === 'string' && !/^\d+$/.test(val) ? val : Number(val))
	if (Number.isNaN(d.getTime())) return String(val)
	const pad = (n: number) => String(n).padStart(2, '0')
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// 格式化时间显示（支持字符串或时间戳）
function formatTime(dateVal?: string | number) {
	if (!dateVal) return ''
	// 如果是数字（时间戳），先转换为日期字符串
	let dateStr: string
	if (typeof dateVal === 'number') {
		const d = new Date(dateVal)
		const pad = (n: number) => String(n).padStart(2, '0')
		dateStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
	} else {
		dateStr = dateVal
	}
	//  '2025-09-11 23:59:00' -> '23:59'
	const timePart = dateStr.split(' ')[1]
	if (!timePart) return ''
	return timePart.substring(0, 5)
}

// 格式化日期显示（支持字符串或时间戳）
function formatDate(dateVal?: string | number) {
	if (!dateVal) return ''
	// 如果是数字（时间戳），先转换为日期字符串
	let dateStr: string
	if (typeof dateVal === 'number') {
		const d = new Date(dateVal)
		const pad = (n: number) => String(n).padStart(2, '0')
		dateStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
	} else {
		dateStr = dateVal
	}
	//  '2025-09-11 23:59' -> '2025-09-11'
	return dateStr.split(' ')[0]
}

// 处理更改下单人
function handleChangeUser() {
	emits('changeUser', props.orderData)
}

function handleCardClick() {
	emits('cardClick', props.orderData)
}
</script>

<template>
	<view class="order-card" @click="handleCardClick">
		<view class="card-header">
			<text v-if="orderType === 'booking'" class="room-name">{{ orderData.roomName }}</text>
			<text v-else class="room-name">商品订单</text>

			<view class="power-status">
				<view class="status-dot" :class="{ on: orderData.isPowerOn }" />
				<text class="status-text">电源</text>
			</view>
		</view>

		<view v-if="orderType === 'booking'" class="time-axis">
			<view class="time-block">
				<text class="time-big">{{ formatTime(orderData.startTime) }}</text>
				<text class="date-small">{{ formatDate(orderData.startTime) }}</text>
			</view>
			<view class="duration-block">
				<text class="duration-text">共{{ orderData.hours || 0 }}小时</text>
				<view class="dashed-line" />
			</view>
			<view class="time-block">
				<text class="time-big">{{ formatTime(orderData.endTime) }}</text>
				<text class="date-small">{{ formatDate(orderData.endTime) }}</text>
			</view>
		</view>

		<view class="user-box">
			<view class="avatar-wrap" :style="{ backgroundImage: `url(${orderData.avatar})` }">
				<view class="vip-badge" />
			</view>
			<view class="user-detail">
				<view class="name-row">
					<text class="user-name">{{ orderData.nickname }}</text>
					<text v-if="orderData.orderStatus !== 4 && orderData.orderStatus !== 5" class="change-user"
						@click.stop="handleChangeUser">
						更改
					</text>
					<!-- <view class="hang-tag" v-if="orderData.isHang">挂单</view> -->
				</view>
				<view class="phone-row">
					<text class="phone">{{ orderData.mobile }}</text>
					<image class="copy-icon"
						src="https://img.js.design/assets/img/68f9f5c203df0d2c632e756b.png#93db5d7a060e2a0a176e19e1388513f2" />
				</view>
			</view>
			<view class="tag">
				<view class="status-tag" :class="statusClass">
					{{ getStatusText(orderData.orderStatus) }}
				</view>
				<view v-if="orderData.isPlace === 1 || orderData.isLock === 1" class="sub-tag">
					<text v-if="orderData.isLock === 1" class="sub-tag-item">锁位</text>
					<text v-if="orderData.isPlace === 1" class="sub-tag-item">挂单</text>
				</view>
			</view>
			<!-- <view class="status-tag" :class="statusClass">
					{{ getStatusText(orderData.orderStatus) }}
				</view> -->
		</view>

		<view v-if="orderData.goodsVOS && orderData.goodsVOS.length > 0" class="goods-section">
			<view class="goods-header">
				<text class="title">商品 (共{{ totalGoodsCount }}件)</text>
				<view class="right-link">
					<text>明细</text>
					<image src="@/static/image/merchantPortal/Merchant/toRight.png" class="arrow-icon"
						mode="aspectFit" />
				</view>
			</view>
			<view class="goods-list-card">
				<view v-for="(goods, idx) in orderData.goodsVOS" :key="idx" class="goods-row">
					<text class="goods-name">{{ goods.name || '商品' }} ({{ goods.spec || '-' }})</text>
					<text class="goods-count">X{{ goods.num }}</text>
				</view>
			</view>
		</view>

		<view class="order-info-list">
			<view class="info-row">
				<text class="label">下单时间</text>
				<text class="value">{{ formatTimestamp(orderData.createTime) }}</text>
			</view>

			<!-- <view v-if="orderData.payStatus !== undefined" class="info-row">
				<text class="label">订单状态</text>
				<text class="value status-red">{{ getPayStatusText(orderData.payStatus) }}</text>
			</view> -->

			<view class="info-row">
				<text class="label">订单编号</text>
				<view class="val-wrap">
					<text class="order-no">{{ orderData.orderNo }}</text>
					<image class="copy-btn"
						src="https://img.js.design/assets/img/68f9f5c203df0d2c632e756b.png#93db5d7a060e2a0a176e19e1388513f2" />
					<view class="link-wrap">
						<view class="link-icon-wrap">
							<image class="link-icon"
								src="https://img.js.design/assets/img/691291c903df0d2c63c29800.png#32241c9ea113a698ac835560697d8a6c"
								mode="aspectFit" />
						</view>
						<text class="link-text">关联</text>
					</view>
				</view>
			</view>

			<view v-if="orderType === 'goods'" class="info-row">
				<text class="label">取餐码</text>
				<view class="pickup-code">{{ orderData.pickupCode }}</view>
			</view>

			<view class="info-row bottom-row">
				<view class="left-part">
					<text class="label">订单来源</text>
					<image v-if="orderData.source !== undefined && sourceIconMap[orderData.source]" class="source-icon"
						:src="sourceIconMap[orderData.source]" />
				</view>
				<view class="center-part">
					<text class="label">总价</text>
					<text class="price-red">{{ orderData.totalAmount }}元</text>
				</view>
				<view class="right-part">
					<text>{{ orderType === 'booking' ? '详情' : '明细' }}</text>
					<image src="@/static/image/merchantPortal/Merchant/toRight.png" mode="aspectFit" />
				</view>
			</view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
.order-card {
	background: #FFFFFF;
	border-radius: 8px;
	padding: 12px; // 整体内边距
	box-sizing: border-box;
	margin-bottom: 12px;
	box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);

	/* 1. 头部 */
	.card-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 12px;
		padding-bottom: 12px; // 配合 border-bottom
		border-bottom: 1px solid rgba(204, 204, 204, 0.5);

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
				background: #ccc; // 默认灰色
				margin-right: 4px;

				&.on {
					background: #40FF4D; // 绿色
				}
			}

			.status-text {
				font-size: 12px;
				color: #666;
			}
		}
	}

	/* 2. 时间轴 */
	.time-axis {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0 10px;
		margin-bottom: 12px;

		.time-block {
			display: flex;
			flex-direction: column;
			align-items: center;

			.time-big {
				font-size: 24px;
				font-weight: 700;
				color: $uni-color-black;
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
				color: $uni-color-black;
				margin-bottom: 4px;
			}

			.dashed-line {
				width: 80px;
				height: 1px;
				border-bottom: 1px dashed #ccc;
			}
		}
	}

	/* 3. 用户信息 */
	.user-box {
		background: #F8F8F8; // 稍微淡一点的背景
		border-radius: 8px;
		padding: 8px;
		display: flex;
		align-items: center;
		margin-bottom: 12px;

		.avatar-wrap {
			width: 50px;
			height: 50px;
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
				background: $uni-color-black;
				border: 1px solid $uni-color-text-write;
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
					color: $uni-color-black;
				}

				.change-user {
					background: rgba(255, 241, 0, 1);
					border-radius: 66px;
					font-size: 10px;
					padding: 5px 15px;
					margin-left: 12px;
				}

				.hang-tag {
					margin-left: 12px;
					padding: 0 6px;
					background: #FF7354;
					color: $uni-color-text-write;
					font-size: 10px;
					border-radius: 86px;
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
					margin-left: 12px;
				}
			}
		}

		.tag {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 4px;

			.status-tag {
				width: 70px;
				height: 30px;
				line-height: 30px;
				text-align: center;
				border-radius: 13px;
				font-size: 12px;
				font-weight: 500;

				&.consuming {
					background: #FFFACF;
					color: #FF8D1A;
				}

				&.pending {
					background: #E1F7EC;
					color: #25C05A;
				}

				&.grey {
					background: #E5E5E5;
					color: #808080;
				}
			}

			.sub-tag {
				display: flex;
				gap: 4px;

				.sub-tag-item {
					font-size: 8px;
					color: white;
					padding: 2px 6px;
					background: rgba(255, 115, 84, 1);
					border-radius: 10px;
				}
			}
		}
	}

	/* 4. 商品列表 */
	.goods-section {
		margin-bottom: 12px;

		.goods-header {
			display: flex;
			justify-content: space-between;
			align-items: center; // 关键：垂直居中
			margin-bottom: 8px;

			.title {
				font-size: 14px;
				font-weight: 500;
				color: #000;
			}

			.right-link {
				display: flex;
				align-items: center; // 关键：垂直居中
				font-size: 12px;
				color: #666;

				.arrow-icon {
					width: 10px;
					height: 10px;
					margin-left: 4px;
				}
			}
		}

		.goods-list-card {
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

	/* 5. 订单信息列表 */
	.order-info-list {
		.info-row {
			display: flex;
			justify-content: space-between;
			align-items: center; // 垂直居中
			margin-bottom: 8px;
			font-size: 14px;

			.label {
				color: #666;
			}

			.value {
				color: #000;
			}

			.status-red {
				color: #D43030;
			}

			.val-wrap {
				display: flex;
				align-items: center;

				.order-no {
					color: #000;
					font-size: 12px;
				}

				.copy-btn {
					width: 13px;
					height: 12px;
					margin-left: 6px;
				}

				.link-wrap {
					display: flex;
					align-items: center;
					margin-left: 8px;
					background: #FFFBD6;
					border-radius: 50px;
					padding: 2px 6px;

					.link-icon-wrap {
						background: $uni-color-yellow;
						border-radius: 50%;
						width: 16px;
						height: 16px;
						display: flex;
						align-items: center;
						justify-content: center;

						.link-icon {
							width: 10px;
							height: 10px;
						}
					}

					.link-text {
						font-size: 10px;
						color: $uni-color-black;
						margin-left: 4px;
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
				margin-bottom: 0;
				padding-top: 10px;
				border-top: 1px solid #eee;

				// 三列布局
				justify-content: flex-start;

				.left-part {
					flex: 1;
					display: flex;
					align-items: center;
					margin-right: 15px;

					.source-icon {
						width: 18px;
						height: 18px;
						margin-left: 14px;
						border-radius: 8px;
					}
				}

				.center-part {
					display: flex;
					align-items: center;
					flex: 1;

					.price-red {
						color: #D43030;
						font-weight: 700;
						margin-left: 6px;
						font-size: 16px;
					}
				}

				.right-part {
					// display: flex;
					// justify-content: center;
					font-size: 12px;
					color: #666;

					>image {
						margin-left: 4px;
						width: 5px;
						height: 10px;
					}
				}
			}
		}
	}
}
</style>