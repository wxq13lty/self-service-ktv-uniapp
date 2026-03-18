<script setup lang="ts">
import { computed } from 'vue'
import { ImageInfo } from '@/utils/ImageInfo'

const props = defineProps({
	state: {
		type: Number,
		default: 0
	},
	roomName: {
		type: String,
		default: '房间名称'
	},
	isPowerOn: {
		type: Boolean,
		default: false
	},
	startTime: String,
	endTime: String,
	duration: [Number, String],
	userAvatar: String,
	userName: String,
	vipLevel: [Number, String],
	price: [Number, String],
	tags: Array,
	cleanEndTime: String,
	nextOrderTip: String
})

const emit = defineEmits(['clean'])

// 引入图片路径 (根据你的描述)
const ICON_EMPTY = '/static/image/merchantPortal/null.png' // 空
const ICON_USE = '/static/image/merchantPortal/times.png' // 用
const ICON_CLEAN = '/static/image/merchantPortal/cleaning.png' // 洁
const ICON_DISABLE = '/static/image/merchantPortal/disable.png' // 禁
const ICON_REPAIR = '/static/image/merchantPortal/Revision.png'

const stateClass = computed(() => {
	switch (props.state) {
		case 1: // 空闲
			return 'header-green'
		case 0: // 使用中
			return 'header-yellow'
		case 2: // 维护中
			return 'header-blue'
		case -1: // 禁用
		case 3:
			return 'header-gray'
		default:
			return 'header-green'
	}
})

const stateIconSrc = computed(() => {
	switch (props.state) {
		case 1: // 空闲
			return ICON_EMPTY
		case 0: // 使用中
			return ICON_USE
		case 2: // 维护中
			return ICON_CLEAN
		case -1: // 禁用
			return ICON_DISABLE
		case 3: // 维修
			return ICON_REPAIR
		default:
			return ICON_EMPTY
	}
})

function goCommencement() {
	uni.navigateTo({
		url: '/pagesSub/merchantPortal/commencement/commencement?from=openTable'
	})
}

// 定义事件

function onCleanClick() {
	// 触发父组件事件
	emit('clean')
}
</script>

<template>
	<view class="room-card">
		<view class="card-header" :class="stateClass">
			<view class="header-left">
				<image class="state-icon-img" :src="stateIconSrc" mode="aspectFit" />
				<text class="room-name">{{ roomName }}</text>
			</view>
			<view class="header-right">
				<view class="power-dot" :class="{ on: isPowerOn }" />
				<text class="power-text">电源</text>
			</view>
		</view>

		<view class="card-content">
			<template v-if="state === 1">
				<view class="empty-status-text">空闲中</view>
				<button class="action-btn btn-yellow open-btn" @click="goCommencement">开台</button>
			</template>

			<template v-else-if="state === 0">
				<view class="info-row time-row">
					<view class="time-group">
						<view class="time-item">
							<text class="tag tag-yellow">起</text>
							<text class="time-text">{{ startTime }}</text>
							<text class="duration-text">{{ duration }}小时</text>
						</view>
						<view class="time-item">
							<text class="tag tag-yellow">止</text>
							<text class="time-text">{{ endTime }}</text>

							<view v-if="tags && tags.length > 0" class="tags-inline">
								<view v-for="(tag, idx) in tags" :key="idx" class="mini-tag">{{ tag }}</view>
							</view>
						</view>
					</view>
				</view>

				<view class="user-row">
					<view class="vip-badge">VIP{{ vipLevel }}</view>
					<image :src="userAvatar" class="avatar" mode="aspectFill" />
					<text class="username">{{ userName }}</text>
				</view>

				<view class="bottom-action-row">
					<view class="price-box">
						<text class="price">¥{{ price }}</text>
					</view>

					<view class="btns">
						<button v-if="state === 0" class="action-btn btn-yellow payment-btn">结账</button>
						<button class="action-btn btn-gray detail-btn">详情</button>
					</view>
				</view>
			</template>

			<template v-else-if="state === 2">
				<view v-if="cleanEndTime" class="clean-time-info">
					<view class="time-tag-row">
						<text class="blue-tag">结束时间</text> {{ cleanEndTime }}
					</view>
					<view v-if="nextOrderTip" class="next-order-tip">{{ nextOrderTip }}</view>
				</view>

				<view class="bottom-action-row clean-action">
					<button class="action-btn btn-yellow payment-btn" @click="onCleanClick">打扫</button>
					<button class="action-btn btn-gray detail-btn">详情</button>
				</view>
			</template>

			<template v-else-if="state === -1 || state === 3">
				<view class="disable-tip-box">
					<text class="tip-title">{{ state === -1 ? '已禁用' : '维修中' }}</text>
					<text v-if="state === -1" class="tip-desc">禁用场地不显示在客户端</text>
				</view>

				<view class="bottom-action-row disable-action">
					<button class="action-btn btn-yellow payment-btn">启用</button>
					<button class="action-btn btn-gray detail-btn">详情</button>
				</view>
			</template>
		</view>
	</view>
</template>

<style lang="scss" scoped>
.room-card {
	width: 100%;
	min-width: 150px;
	height: 130px;
	background: rgba(243, 255, 237, 1);
	border-radius: 12px;
	overflow: hidden;
	box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
	display: flex;
	flex-direction: column;
	box-sizing: border-box;
}

/* --- 头部 --- */
.card-header {
	height: 30px;
	border-radius: 12px;
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 0 8px;
	color: $uni-color-text-write;
	box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.2);

	&.header-green {
		background: #A5D63F;
	}

	&.header-yellow {
		background: $uni-color-orange ;
	}

	&.header-orange {
		background: $uni-color-amber;
	}

	&.header-blue {
		background: $uni-color-cyan;
	}

	&.header-gray {
		background: $uni-color-midulle-gray;
	}

	.header-left {
		display: flex;
		align-items: center;

		.state-icon-img {
			width: 18px;
			height: 18px;
			margin-right: 4px;
		}

		.room-name {
			font-size: 12px;
			font-weight: 500;
		}
	}

	.header-right {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;

		.power-dot {
			width: 10px;
			height: 10px;
			border-radius: 50%;
			background: #ccc;
			margin-bottom: 1px;

			&.on {
				background: #45EB74;
			}
		}

		.power-text {
			font-size: 8px;
			opacity: 0.8;
			transform: scale(0.8);
		}
	}
}

/* --- 内容区域 --- */
.card-content {
	padding: 8px 6px;
	flex: 1;
	display: flex;
	flex-direction: column;
	justify-content: center;

	/* 通用按钮 */
	.action-btn {
		border: none;
		margin: 0;
		padding: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		font-weight: 500;
		color: #333;

		&::after {
			border: none;
		}

		&.btn-yellow {
			background: #FFD700;
		}

		// 或 $uni-color-yellow
		&.btn-gray {
			background: rgba(194, 194, 194, 1);
			color: #fff;
		}

		/* 空闲大按钮 */
		&.open-btn {
			width: 80%;
			height: 32px;
			border-radius: 4px;
			margin: 5px auto 0;
			font-size: 16px;
		}

		/* 【修改点】特定尺寸按钮 */
		&.payment-btn {
			width: 68px;
			height: 20px;
			border-radius: 4px;
			font-size: 12px;
		}

		&.detail-btn {
			width: 34px;
			height: 20px;
			border-radius: 4px;
			font-size: 10px;
			margin-left: 6px;
		}
	}

	/* 1. 空闲 */
	.empty-status-text {
		text-align: center;
		font-size: 14px;
		color: #666;
		margin-bottom: 5px;
	}

	/* 2. 使用中/预订 */
	.info-row {
		margin-bottom: 4px;
		font-size: 11px;
		color: #333;

		.time-group {
			width: 100%;

			.time-item {
				display: flex;
				align-items: center;
				margin-bottom: 2px;
				position: relative;

				.tag-yellow {
					background: $uni-color-amber;
					color: $uni-color-text-write;
					font-size: 11px;
					margin-right: 4px;
					border-radius: 4px;
					width: 15px;
					height: 16px;
					text-align: center;
				}

				.time-text {
					font-family: monospace;
					transform: scale(0.95);
					transform-origin: left center;
				}

				/* 稍微缩小时间字体 */

				.duration-text {
					margin-left: auto;
					font-size: 12px;
					font-weight: 400;
					color: rgba(0, 0, 0, 1);
				}

				.tags-inline {
					margin-left: auto;
					display: flex;
					gap: 2px;

					.mini-tag {
						width: 25px;
						height: 11px;
						text-align: center;
						line-height: 11px;
						background: $uni-color-red;
						color: $uni-color-text-write;
						font-size: 7px;
						font-weight: 400;
						border-radius: 3px;
						white-space: nowrap;
						transform: scale(0.9);
					}
				}
			}
		}
	}

	.user-row {
		display: flex;
		align-items: center;
		margin-bottom: 6px;

		.vip-badge {
			background: #FF9800;
			color: #fff;
			font-size: 9px;
			padding: 0 2px;
			border-radius: 2px;
			margin-right: 2px;
			transform: scale(0.9);
		}

		.avatar {
			width: 16px;
			height: 16px;
			border-radius: 50%;
			margin-right: 2px;
			background: #eee;
		}

		.username {
			font-size: 11px;
			color: #333;
			overflow: hidden;
			white-space: nowrap;
			text-overflow: ellipsis;
			max-width: 70px;
		}
	}

	.bottom-action-row {
		display: flex;
		justify-content: space-between; // 左右对齐
		align-items: center;
		margin-top: auto;

		/* 推到底部 */
		.price-box {
			width: 37px;
			height: 18px;
			display: flex;
			align-items: center;

			.price {
				color: #FF5252;
				font-size: 14px;
				font-weight: bold;
			}
		}

		.btns {
			display: flex;
			align-items: center;
		}

		&.clean-action,
		&.disable-action {
			justify-content: flex-end;
		}
	}
}

/* 3. 清洁 */
.clean-time-info {
	text-align: center;
	margin-bottom: 8px;

	.time-tag-row {
		font-size: 12px;
		color: #333;
		margin-bottom: 2px;
		display: flex;
		align-items: center;
		justify-content: center;

		.blue-tag {
			box-sizing: border-box;
			background: $uni-color-cyan;
			text-align: center;
			color: #fff;
			font-size: 11px;
			font-weight: 400;
			border-radius: 3px;
			margin-right: 2px;
			width: 56px;
			height: 16px;
		}
	}

	.next-order-tip {
		font-size: 10px;
		color: #666;
		transform: scale(0.9);
	}
}

/* 4. 禁用/维修 */
.disable-tip-box {
	text-align: center;
	flex: 1;
	display: flex;
	flex-direction: column;
	justify-content: center;

	.tip-title {
		font-size: 14px;
		font-weight: bold;
		color: #333;
		margin-bottom: 2px;
	}

	.tip-desc {
		font-size: 9px;
		color: #999;
		transform: scale(0.9);
	}
}
</style>
