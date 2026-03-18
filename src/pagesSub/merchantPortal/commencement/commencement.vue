<!-- 开台 -->
<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'
import Navbar from '@/components/navbar/navbar.vue'
import icon1 from '@/static/image/merchantPortal/commencement/1.png'
import icon2 from '@/static/image/merchantPortal/commencement/2.png'
import icon3 from '@/static/image/merchantPortal/commencement/3.png'
import icon4 from '@/static/image/merchantPortal/commencement/4.png'
import icon5 from '@/static/image/merchantPortal/commencement/5.png'
import icon6 from '@/static/image/merchantPortal/commencement/6.png'
// 启用和停用的图标
import icon7 from '@/static/image/merchantPortal/commencement/7.png' // 7.png 假设为 '停用场地' (当前启用状态下显示)
import icon9 from '@/static/image/merchantPortal/commencement/8.png'
import icon8 from '@/static/image/merchantPortal/commencement/9.png' // 8.png 假设为 '启用场地' (当前停用状态下显示)
// 房间是否启用状态
const isRoomActive = ref(true) // 默认启用
// 是否显示订单信息（通过开台进入时不显示）
const showOrderInfo = ref(true)

// 切换房间状态的函数
function toggleRoomStatus() {
	isRoomActive.value = !isRoomActive.value
	// 实际应用中：这里应该调用API来更新场地状态
	console.log(`场地状态已切换为: ${isRoomActive.value ? '启用' : '停用'}`)
}

// 计算属性：根据房间状态动态选择图标
const roomStatusIcon = computed(() => {
	// 如果 isRoomActive 为 true (启用状态)，显示 停用图标 (icon7)
	// 如果 isRoomActive 为 false (停用状态)，显示 启用图标 (icon8)
	return isRoomActive.value ? icon7 : icon8
})

// 跳转待客下单
function goPlaceOrderGuests() {
	uni.navigateTo({
		url: '/pagesSub/merchantPortal/placeOrderGuests/placeOrderGuests'
	})
}

// 页面加载时获取参数
onLoad((options) => {
	if (options?.from === 'openTable') {
		showOrderInfo.value = false
	}
})
</script>

<template>
	<Navbar title=" " :back="true" />
	<view class="yellowBg" />
	<view class="page-wrapper">
		<view class="content">
			<view class="room-card">
				<view class="room-img">
					<image
						src="https://img.js.design/assets/img/68da4145c16bba9bcc4e84bc.jpg#d229de94acb7512994dd56d114b1777c" />
					<view class="room-type-tag">大包(8-12人)</view>
				</view>

				<view class="room-info-right">
					<view class="room-name">V777 【大玻璃窗、沙发】</view>

					<view class="price-tags">
						<view class="price-item">19: 00~01: 59享26元/小时</view>
						<view class="price-item">02: 00~18: 59享16元/小时</view>
					</view>

					<view class="time-bar">
						<image class="time-icon" src="" mode="aspectFit" /> <text class="time-text">
							10月17日13:
							00-16: 00 被预定
						</text>
						<text class="more-btn">更多</text>
					</view>
				</view>

				<view class="status-badge">已预定</view>
			</view>

			<view v-if="showOrderInfo" class="order-card">
				<view class="card-title">订单信息</view>

				<view class="time-axis">
					<view class="time-block">
						<text class="time-big">19:00</text>
						<text class="date-small">2025-09-11</text>
					</view>
					<view class="duration-block">
						<text class="duration-text">共5小时</text>
						<view class="dashed-line" />
					</view>
					<view class="time-block">
						<text class="time-big">23:59</text>
						<text class="date-small">2025-09-11</text>
					</view>
				</view>

				<view class="user-box">
					<view class="avatar-wrap"
						style="background-image: url('https://img.js.design/assets/img/647327676bd57be525ac8e80.png');">
						<view class="vip-badge" />
					</view>
					<view class="user-detail">
						<view class="name-row">
							<text class="user-name">狂奔的蜗牛</text>
							<view class="hang-tag">挂单</view>
						</view>
						<view class="phone-row">
							<text class="phone">18366628886</text>
							<image class="copy-icon"
								src="https://img.js.design/assets/img/68f9f5c203df0d2c632e756b.png#93db5d7a060e2a0a176e19e1388513f2" />
						</view>
					</view>
					<view class="change-btn">更改</view>
				</view>

				<view class="order-list">
					<view class="first-item list-item">
						<text class="label">下单时间</text>
						<text class="value">2025-09-10 12: 12</text>
					</view>
					<view class="list-item">
						<text class="label">订单状态</text>
						<text class="value status-red">待支付</text>
					</view>
					<view class="list-item">
						<text class="label">订单编号</text>
						<text class="value">MK6898789489489789789</text>
					</view>
					<view class="list-item">
						<text class="label">订单来源</text>
						<image class="source-icon"
							src="https://img.js.design/assets/img/68db9d8c3f22157da69c4dbb.png#2fad4986c94a238480d610498ecdc6c6" />
					</view>
					<view class="list-item">
						<text class="label">关联订单</text>
						<view class="link-wrap">
							<text class="value">YT87897079778868686588</text>
							<image class="link-icon" src="" />
						</view>
					</view>
					<view class="total-price-row last-item list-item">
						<text class="label">订单总价</text>
						<text class="value price-red">216元</text>
					</view>
				</view>

				<view class="card-footer-btns">
					<view class="btn checkout-btn">结账</view>
					<view class="btn manage-btn">订单管理</view>
				</view>
			</view>

			<view class="card-list">
				<view class="card">
					<view class="card-heade">
						<text>小程序码</text>
					</view>
					<view class="function-grid">
						<view class="card-item">
							<view class="item-icon">
								<image class="item-icon-image" :src="icon1" />
							</view>
							<view class="item-text">预定码下载</view>
						</view>
						<view class="card-item">
							<view class="item-icon">
								<image class="item-icon-image" :src="icon2" />
							</view>
							<view class="item-text">续费码下载</view>
						</view>
						<view class="card-item">
							<view class="item-icon">
								<image class="item-icon-image" :src="icon3" />
							</view>
							<view class="item-text">状态同步</view>
						</view>
					</view>
				</view>

				<view class="card">
					<view class="card-heade">
						<text>快捷操作</text>
					</view>
					<view class="function-grid">
						<view class="card-item">
							<view class="item-icon">
								<image class="item-icon-image" :src="icon4" />
							</view>
							<view class="item-text">开电&开门</view>
						</view>
						<view class="card-item">
							<view class="item-icon">
								<image class="item-icon-image" :src="icon5" />
							</view>
							<view class="item-text">关电&关门</view>
						</view>
						<view class="card-item" @click="goPlaceOrderGuests">
							<view class="item-icon">
								<image class="item-icon-image" :src="icon6" />
							</view>
							<view class="item-text">待客下单</view>
						</view>
					</view>
				</view>

				<view class="card">
					<view class="card-heade">
						<text>场地管理</text>
					</view>
					<view class="function-grid">
						<view class="card-item" @click="toggleRoomStatus">
							<view class="item-icon">
								<image class="item-icon-image" :src="roomStatusIcon" />
							</view>
							<view class="item-text">{{ isRoomActive ? '停用' : '启用' }}</view>
						</view>
						<view class="card-item">
							<view class="item-icon">
								<image class="item-icon-image" :src="icon9" />
							</view>
							<view class="item-text">修改信息</view>
						</view>
					</view>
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
.yellowBg {
	height: 50px;
	opacity: 1;
	background: #FDF100;
}

.page-wrapper {
	background-color: transparent;
	box-sizing: border-box;
	padding: 12px;
	padding-bottom: calc(env(safe-area-inset-bottom) + $tabbar-height + 15px);
	position: relative;
	z-index: 2;
	display: flex;
	flex-direction: column;
	justify-items: center;

	.content {
		margin-top: -50px;

		/* --- 1. 房间卡片 --- */
		.room-card {
			height: 127px;
			border-radius: 8px;
			background: $uni-color-bg-write;
			box-sizing: border-box;
			padding: 8px;
			display: flex;
			position: relative;

			.room-img {

				background-size: cover;
				background-position: center;
				// position: relative;
				margin-right: 10px;

				>image {
					width: 80px;
					height: 80px;
					border-radius: 4px;
				}

				.room-type-tag {
					// position: absolute;
					// bottom: 0;
					// left: 0;
					width: 100%;
					height: 25px;
					line-height: 25px;
					text-align: center;
					background: $uni-color-black; // 模拟半透明黑底
					border-radius: 6px;
					font-size: 12px;
					color: $uni-color-text-write;
				}
			}

			.room-info-right {
				flex: 1;

				.room-name {
					margin-top: 4px;
					font-size: 16px;
					font-weight: 700;
					color: #333;
					margin-bottom: 6px;
					width: 75%;
					white-space: nowrap;
					overflow: hidden;
					text-overflow: ellipsis;
				}

				.price-tags {
					.price-item {
						margin-top: 12px;
						width: fit-content; // 自适应宽度
						min-width: 131px;
						height: 16px;
						line-height: 14px; // 微调行高
						border: 1px solid #383838;
						border-radius: 4px;
						font-size: 9px;
						color: #383838;
						padding: 0 4px;
						margin-bottom: 4px;
					}
				}

				.time-bar {
					margin-top: 8px;
					display: flex;
					align-items: center;

					.time-icon {
						width: 12px;
						height: 12px;
						margin-right: 4px;
						background: #eee;
						border-radius: 50%;
					}

					.time-text {
						font-size: 12px;
						color: #FFC300;
						margin-right: 8px;
					}

					.more-btn {
						margin-left: auto;
						font-size: 12px;
						color: #000;
					}
				}
			}

			.status-badge {
				position: absolute;
				top: 0;
				right: 0;
				width: 70px;
				height: 24px;
				line-height: 24px;
				text-align: center;
				background: #FFEB3B;
				border-radius: 0 8px 0 8px;
				font-size: 14px;
				color: #000;
			}
		}

		/* --- 2. 订单信息卡片 --- */
		.order-card {
			margin-top: 12px;
			// height: 445px; // 移除固定高度，由内容撑开
			border-radius: 8px;
			background: $uni-color-bg-write;
			box-sizing: border-box;
			padding: 13px;

			.card-title {
				font-size: 20px;
				font-weight: 700;
				color: #383838;
			}

			.time-axis {
				margin-top: 11px;
				display: flex;
				justify-content: space-between;
				align-items: center;
				padding: 0 10px;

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
						font-size: 14px;
						color: #999;
					}
				}

				.duration-block {
					display: flex;
					flex-direction: column;
					align-items: center;

					.duration-text {
						font-size: 18px;
						color: #333;
						margin-bottom: 4px;
					}

					.dashed-line {
						width: 100px;
						height: 1px;
						border-bottom: 1px dashed #ccc;
					}
				}
			}

			.user-box {
				margin-top: 11px;
				height: 69px;
				background: #F5F5F5;
				border-radius: 8px;
				padding: 8px;
				box-sizing: border-box;
				display: flex;
				align-items: center;

				.avatar-wrap {
					width: 50px;
					height: 50px;
					border-radius: 50%;
					background-size: cover;
					border: 2px solid rgba(255, 255, 255, 0.2);
					position: relative;
					margin-right: 10px;

					.vip-badge {
						position: absolute;
						bottom: 0;
						right: -6;
						width: 18px;
						height: 20px;
						background: #383838;
						border: 1px solid #fff;
						border-radius: 50%;
					}
				}

				.user-detail {
					flex: 1;

					.name-row {
						display: flex;
						align-items: center;
						margin-bottom: 4px;

						.user-name {
							font-size: 18px;
							font-weight: 500;
							margin-right: 6px;
						}

						.hang-tag {
							width: 34px;
							height: 14px;
							line-height: 14px;
							font-weight: 400;
							text-align: center;
							background: rgba(255, 115, 84, 1);
							color: $uni-color-text-write;
							font-size: 10px;
							border-radius: 86px;
							margin-left: 10px;
						}
					}

					.phone-row {
						display: flex;
						align-items: center;

						.phone {
							font-size: 12px;
							color: #666;
							margin-right: 6px;
						}

						.copy-icon {
							width: 13px;
							height: 12px;
							margin-left: 10px;
						}
					}
				}

				.change-btn {
					width: 64px;
					height: 25px;
					line-height: 25px;
					text-align: center;
					background: #FFF100;
					border-radius: 12px;
					font-size: 12px;
					color: #0A0A0A;
				}
			}

			.order-list {
				margin-top: 10px;

				.list-item {
					display: flex;
					justify-content: space-between;
					align-items: center;
					height: 30px; // 增加一点高度
					padding: 0 11px;
					font-size: 14px;
					color: #000;

					.label {
						color: #666;
					}

					.value {
						color: #000;
					}

					&.first-item {
						border-top: 1px solid #eee;
						padding-top: 10px;
						height: 40px;
					}

					&.last-item {
						border-bottom: 1px solid #eee;
						padding-bottom: 10px;
						margin-bottom: 10px;
					}

					.status-red {
						color: #D43030;
					}

					.price-red {
						color: #D43030;
						font-weight: 700;
					}

					.source-icon {
						width: 20px;
						height: 20px;
						border-radius: 4px;
					}

					.link-wrap {
						display: flex;
						align-items: center;

						.link-icon {
							width: 14px;
							height: 14px;
							margin-left: 4px;
							background: #eee;
							border-radius: 50%;
						}
					}
				}
			}

			.card-footer-btns {
				display: flex;
				justify-content: flex-end;
				gap: 12px;
				margin-top: 10px;

				.btn {
					width: 79px;
					height: 30px;
					line-height: 30px;
					text-align: center;
					border-radius: 8px;
					font-size: 14px;
					color: #383838;
				}

				.checkout-btn {
					background: $uni-color-yellow;
				}

				.manage-btn {
					background: #E5E5E5;
				}
			}
		}

		/* --- 3. 功能列表 --- */
		.card-list {
			.card {
				margin-top: 10px;
				// height: 122px; // 自适应
				border-radius: 6px;
				background: $uni-color-bg-write;
				padding-bottom: 10px;

				.card-heade {
					height: 40px;
					line-height: 40px;
					padding: 0 11px;
					border-bottom: 1px solid #eee;
					font-size: 16px;
					color: $uni-color-text-black;
				}

				.function-grid {
					display: flex;
					flex-wrap: wrap;

					.card-item {
						width: 25%;
						display: flex;
						flex-direction: column;
						align-items: center;
						justify-content: center;
						padding: 15px 0;

						.item-icon {
							width: 40px;
							height: 40px;
							border-radius: 50%;
							background: $uni-color-yellow;
							display: flex;
							justify-content: center;
							align-items: center;
							margin-bottom: 6px;

							.item-icon-image {
								width: 20px;
								height: 20px;
							}
						}

						.item-text {
							font-size: 12px;
							color: #000;
						}
					}
				}
			}
		}
	}
}
</style>
