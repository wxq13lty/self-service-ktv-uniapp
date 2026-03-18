<script setup lang="ts">
import { reactive, ref } from 'vue'
import PackagePopup from '@/components/merchantPortalWindow/packagePopup.vue'
import UserSelectPopup from '@/components/merchantPortalWindow/userSelectPopup.vue'
import Navbar from '@/components/navbar/navbar.vue'

// 用户信息状态
const userInfo = ref<any>(null)

// 模拟用户列表
const mockUserList = ref<any[]>([
	{ id: 1, name: '狂奔的蜗牛', phone: '18366628886', amount: 23 },
	{ id: 2, name: '狂奔的蜗', phone: '18366628886', amount: 23 },
	{ id: 3, name: '狂奔的', phone: '18366628886', amount: 23 },
	{ id: 4, name: '狂奔', phone: '18366628886', amount: 23 }
])
const showUserPopup = ref(false)// 用户弹窗
// 用户搜索逻辑
function handleUserSearch(keyword: string) {
	console.log('搜索用户:', keyword)
	if (keyword === '111') {
		// 模拟搜不到数据，展示空状态
		mockUserList.value = []
	} else {
		// 模拟重置数据
		mockUserList.value = [
			{ id: 1, name: '狂奔的蜗牛', phone: '18366628886', amount: 23 },
			{ id: 2, name: '狂奔的蜗牛', phone: '18366628886', amount: 23 }
		]
	}
}

// 用户选择逻辑
function handleUserSelect(user: any) {
	console.log('选中用户:', user)
	userInfo.value = {
		...user,
		isHang: true // 模拟挂单状态
	}
}

// 用户创建逻辑
function handleUserCreate(keyword: string) {
	console.log('创建用户:', keyword)
	// 模拟创建后直接选中
	userInfo.value = {
		name: '新用户',
		phone: keyword || '13800000000',
		amount: 0,
		isHang: false
	}
}
// 套餐选择相关
const selectedPackage = ref<string>('')
const showPopup = ref(false)// 套餐弹窗
// 模拟数据自选商品
const mockSelfSelectData = reactive([
	{
		title: '第一组商品（任选6件，可重复选择）',
		checked: true,
		isSimple: false, // 复杂样式（带标签）
		items: [
			{ name: '百威啤酒（275ml/瓶）', count: 2, tags: [{ text: '常温', active: true }, { text: '冷藏', active: false }, { text: '口味各一半', active: false }] },
			{ name: '百威啤酒（275ml/瓶）', count: 2, tags: [{ text: '常温', active: true }, { text: '冷藏', active: false }, { text: '口味各一半', active: false }] },
			{ name: '百威啤酒（275ml/瓶）', count: 2, tags: [{ text: '常温', active: true }, { text: '冷藏', active: false }, { text: '口味各一半', active: false }] }
		]
	},
	{
		title: '第二组商品（任选1件）',
		checked: false,
		isSimple: true, // 简单样式（无标签）
		items: [
			{ name: '缤纷水果拼盘', count: 1 },
			{ name: '缤纷水果拼盘', count: 0 }
		]
	}
])

// Mock 数据：套餐商品
const mockPackageData = reactive({
	title: '百威组合套餐（酒水+水果拼盘1份）',
	totalCount: '1份',
	items: [
		{ name: '百威红酒（275ml/瓶） （冷冻）× 6瓶', price: '99元' },
		{ name: '百威红酒（275ml/瓶） （冷冻）× 6瓶', price: '99元' },
		{ name: '百威红酒（275ml/瓶） （冷冻）× 6瓶', price: '99元' }
	]
})

// 时长控制
const duration = reactive({ hours: 1, minutes: 30 })

function updateDuration(type: 'h' | 'm', val: number) {
	if (type === 'h') {
		const res = duration.hours + val
		if (res >= 0) duration.hours = res
	} else {
		const res = duration.minutes + val
		if (res >= 0) duration.minutes = res
		if (duration.minutes >= 60) {
			duration.hours += 1
			duration.minutes -= 60
		}
	}
}

function openPackagePopup() {
	showPopup.value = true
}

// 处理子组件传回的确认事件
function handleConfirmPackage(type: string) {
	// 这里根据 type 或者实际选中的数据来更新显示
	selectedPackage.value = type === '自选' ? '两小时通用套餐(自选)' : '两小时通用套餐(固定)'
}

function goBack() {
	uni.navigateBack()
}
</script>

<template>
	<!-- 待客下单 -->
	<view class="container">
		<Navbar title="待客下单" :back="true" />
		<view class="yellowBg" />
		<view class="page-wrapper">
			<view class="content">
				<view class="user-card">
					<view class="card-title">下单用户</view>

					<!-- <view v-if="!userInfo" class="no-user-wrap">
						<view class="select-btn" @click="mockSelectUser">
							<text>请选择</text>
						</view>
					</view> -->
					<view v-if="!userInfo" class="no-user-wrap">
						<view class="select-btn" @click="showUserPopup = true">
							<text>请选择</text>
						</view>
					</view>

					<view v-else class="user-box">
						<view class="avatar-wrap"
							style="background-image: url('https://img.js.design/assets/img/647327676bd57be525ac8e80.png');">
							<view class="vip-badge" />
						</view>
						<view class="user-detail">
							<view class="name-row">
								<text class="user-name">{{ userInfo.name }}</text>
								<view v-if="userInfo.isHang" class="hang-tag">挂单</view>
							</view>
							<view class="phone-row">
								<text class="phone">{{ userInfo.phone }}</text>
								<image class="copy-icon"
									src="https://img.js.design/assets/img/68f9f5c203df0d2c632e756b.png#93db5d7a060e2a0a176e19e1388513f2" />
							</view>
						</view>
						<view class="change-btn" @click="userInfo = null">更改</view>
					</view>
				</view>

				<scroll-view v-if="userInfo" scroll-y class="scroll-container">
					<view class="order-form-card">
						<view class="time-row">
							<view class="time-col">
								<view class="label">开始时间</view>
								<view class="time-input-box">
									<text class="time-val">12-12 &nbsp; 12:30</text>
									<view class="edit-icon" />
								</view>
							</view>
							<view class="time-col">
								<view class="label">结束时间</view>
								<view class="time-input-box">
									<text class="time-val">12-12 &nbsp; 14:00</text>
									<view class="edit-icon" />
								</view>
							</view>
						</view>

						<view class="quick-edit-row">
							<view class="label">快捷修改</view>
							<view class="edit-controls">
								<view class="control-box">
									<image class="ctrl-icon" src="/static/image/merchantPortal/commencement/dec.png"
										@click="updateDuration('h', -1)" />
									<text class="num-text">{{ duration.hours }}</text>
									<view class="unit-text">时</view>
									<image class="ctrl-icon" src="/static/image/merchantPortal/commencement/add.png"
										@click="updateDuration('h', 1)" />
								</view>
								<view class="control-box ml-12">
									<image class="ctrl-icon" src="/static/image/merchantPortal/commencement/dec.png"
										@click="updateDuration('m', -30)" />
									<text class="num-text">{{ duration.minutes }}</text>
									<view class="unit-text">分</view>
									<image class="ctrl-icon" src="/static/image/merchantPortal/commencement/add.png"
										@click="updateDuration('m', 30)" />
								</view>
							</view>
						</view>

						<view class="select-row-wrap" @click="openPackagePopup">
							<view class="select-bar">
								<text class="bar-label">套餐下单</text>
								<view class="bar-right">
									<text class="selected-text" :class="{ 'orange-text': !selectedPackage }">
										{{ selectedPackage ? selectedPackage : '去选择' }}
									</text>
									<image class="arrow-icon" src="/static/image/merchantPortal/commencement/toright.png" />
								</view>
							</view>
							<text class="hint-text">点击去选择获取套餐列表</text>
						</view>

						<view class="select-row-wrap mt-10">
							<view class="select-bar">
								<text class="bar-label">团购下单</text>
								<view class="bar-right">
									<text class="selected-text orange-text">XX团购套餐</text>
									<image class="arrow-icon" src="/static/image/merchantPortal/commencement/toright.png" />
								</view>
							</view>
							<text class="hint-text">点击跳转去核销进行团购核销</text>
						</view>

						<view class="switch-row">
							<view class="switch-label-wrap">
								<text>是否锁位</text>
								<view class="help-icon">?</view>
								<!-- <image src="https://img.js.design/assets/img/68f9d65537bf0cc7b9a0dfa8.png#48ac2aa871c1b3a3c005a6a6ceca2a78);" mode=""></image> -->
							</view>
							<switch color="#4CD964" style="transform:scale(0.7)" />
						</view>
						<view class="switch-desc">开启锁位，该场地在此订单后面的时间都不允许被其他人预定，直到订单结束。</view>

						<view class="switch-row">
							<view class="switch-label-wrap">
								<text>是否挂单</text>
								<view class="help-icon">?</view>
							</view>
							<switch checked color="#4CD964" style="transform:scale(0.7)" />
						</view>
						<view class="switch-desc">开启挂单，表示这个订单没有被收费，消费结束后需要记得结账。</view>

						<view class="input-section">
							<view class="section-label">应收金额</view>
							<view class="input-wrap">
								<input type="text" placeholder="请输入" placeholder-style="color:#999">
								<text class="suffix">元</text>
							</view>
							<text class="orange-hint">套餐小时按照对应价格，团购核销不再发起收款</text>
						</view>

						<view class="input-section last-section">
							<view class="section-label">备注说明</view>
							<view class="textarea-wrap">
								<textarea placeholder="请输入" auto-height placeholder-style="color:#999" />
							</view>
						</view>

						<view style="height: 100px;" />
					</view>
				</scroll-view>

				<view class="footer-btns">
					<view class="btn back-btn" @click="goBack">返回门店</view>
					<view class="btn confirm-btn">确定下单</view>
				</view>
			</view>
		</view>

		<!-- 下单用户 -->
		<UserSelectPopup v-model:visible="showUserPopup" :user-list="mockUserList" @search="handleUserSearch"
			@select="handleUserSelect" @create="handleUserCreate" />
		<!-- 商品 -->
		<PackagePopup v-model:visible="showPopup" :self-select-data="mockSelfSelectData" :package-data="mockPackageData"
			@confirm="handleConfirmPackage" />
	</view>
</template>

<style lang="scss">
page {
	background: rgba(245, 245, 245, 1);
	height: 100%;
	overflow: hidden;
}

.container {
	height: 100vh;
	display: flex;
	flex-direction: column;
}
</style>

<style lang="scss" scoped>
// 保持原有的父组件样式不变，确保微调效果存在
.yellowBg {
	height: 50px;
	opacity: 1;
	background: $uni-color-yellow;
	flex-shrink: 0;
}

.page-wrapper {
	margin-top: -50px;
	flex: 1;
	background-color: transparent;
	box-sizing: border-box;
	position: relative;
	z-index: 2;
	display: flex;
	flex-direction: column;
	overflow: hidden;

	.content {
		// margin-top: -50px;
		padding: 12px;
		box-sizing: border-box;
		height: 100%;
		display: flex;
		flex-direction: column;
	}
}

/* --- 1. 用户卡片 --- */
.user-card {
	flex-shrink: 0;
	height: 123px;
	background: $uni-color-bg-write;
	border-radius: 8px;
	padding: 11px;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	margin-bottom: 12px;

	.card-title {
		height: 21px;
		font-size: 14px;
		font-weight: 500;
		color: #000000;
		line-height: 20px;
		margin-bottom: 12px;
	}

	.no-user-wrap {
		flex: 1;
		display: flex;
		justify-content: center;
		align-items: center;

		.select-btn {
			width: 282px; // 保留微调的宽度
			height: 33px;
			background: $uni-color-yellow;
			border-radius: 154px;
			padding: 0 26px;
			display: flex;
			align-items: center;
			justify-content: center;

			text {
				font-size: 14px;
				font-weight: 500;
				color: #3D3D3D;
			}
		}
	}

	.user-box {
		background: #F5F5F5;
		border-radius: 8px;
		padding: 8px;
		display: flex;
		align-items: center;
		height: 69px;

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
				right: -2px;
				width: 16px;
				height: 16px;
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
					color: #333;
					margin-right: 6px;
				}

				.hang-tag {
					padding: 0 8px;
					height: 14px;
					line-height: 14px;
					text-align: center;
					background: #FF7354;
					color: #fff;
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
					width: 13px;
					height: 12px;
					margin-left: 6px;
				}
			}
		}

		.change-btn {
			width: 60px;
			height: 28px;
			line-height: 28px;
			text-align: center;
			background: $uni-color-yellow;
			border-radius: 14px;
			font-size: 12px;
			font-weight: 500;
			color: #0A0A0A;
		}
	}
}

.scroll-container {
	padding: 10px 0px;
	flex: 1;
	height: 0;
	border-radius: 8px;
	background: $uni-color-bg-write;
}

.order-form-card {
	border-radius: 8px;
	min-height: 100%;
	background: $uni-color-bg-write;
	padding: 14px;
	box-sizing: border-box;

	.label,
	.section-label {
		font-size: 14px;
		font-weight: 500;
		color: #000000;
		margin-bottom: 8px;
	}

	.section-label {
		font-weight: 500;
		font-size: 14px;
	}

	.time-row {
		display: flex;
		justify-content: space-between;
		height: 68px;
		margin-bottom: 12px;

		.time-col {
			width: 48%;

			.label {
				margin-left: 12px;
			}

			.time-input-box {
				width: 100%;
				height: 39px;
				background: #F5F5F5;
				border-radius: 8px;
				padding: 0 6px;
				box-sizing: border-box;
				display: flex;
				align-items: center;
				justify-content: space-between;

				.time-val {
					font-size: 18px;
					font-weight: 400;
					color: #FF8D1A;
				}

				.edit-icon {
					width: 21px;
					height: 21px;
					background-image: url('https://img.js.design/assets/img/68fadeafcbf9ed22719d19bc.png#591d61af1694caf314d10798b6134fd4');
					background-size: cover;
				}
			}
		}
	}

	.quick-edit-row {
		height: 64px;
		margin-bottom: 12px;

		.label {
			margin-left: 12px;
		}

		.edit-controls {
			display: flex;
			align-items: center;

			.control-box {
				display: flex;
				align-items: center;
				background: #F5F5F5;
				border-radius: 8px;
				width: 45%;
				height: 39px;
				padding: 0 7px;

				.ctrl-icon {
					width: 20px;
					height: 20px;
				}

				.num-text {
					font-size: 14px;
					color: #232323;
					margin: 0 9px;
					min-width: 16px;
					text-align: center;
				}

				.unit-text {
					font-size: 14px;
					color: #232323;
					margin-right: 9px;
				}
			}

			.ml-12 {
				margin-left: 12px;
			}
		}
	}

	.select-row-wrap {
		margin-bottom: 10px;

		&.mt-10 {
			margin-top: 15px;
		}

		.select-bar {
			height: 39px;
			background: #F5F5F5;
			border-radius: 8px;
			padding: 0 10px;
			display: flex;
			justify-content: space-between;
			align-items: center;

			.bar-label {
				font-size: 14px;
				font-weight: 500;
				color: #000;
			}

			.bar-right {
				display: flex;
				align-items: center;

				.selected-text {
					font-size: 14px;
					color: #000;
					margin-right: 6px;

					&.orange-text {
						color: #FF8D1A;
					}
				}

				.arrow-icon {
					width: 10px;
					height: 10px;
				}
			}
		}

		.hint-text {
			display: block;
			margin-top: 4px;
			margin-left: 10px;
			font-size: 10px;
			font-weight: 500;
			color: #FF8D1A;
		}
	}

	.switch-row {
		border-radius: 8px;
		height: 39px;
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-top: 15px;
		padding: 0 4px;
		background: #F5F5F5;

		.switch-label-wrap {
			display: flex;
			align-items: center;
			font-size: 14px;
			font-weight: 700;
			color: #333;

			.help-icon {
				width: 14px;
				height: 14px;
				border: 1px solid #999;
				border-radius: 50%;
				color: #999;
				font-size: 10px;
				text-align: center;
				line-height: 14px;
				margin-left: 6px;
			}
		}
	}

	.switch-desc {
		margin-left: 10px;
		font-size: 10px;
		color: $uni-color-midulle-gray;
		margin-top: 4px;
		margin-bottom: 8px;
		padding-left: 4px;
	}

	.input-section {
		margin-top: 15px;

		.input-wrap {
			background: #F5F5F5;
			border-radius: 8px;
			height: 44px;
			display: flex;
			align-items: center;
			padding: 0 12px;

			input {
				flex: 1;
				font-size: 14px;
			}

			.suffix {
				font-size: 14px;
				color: #333;
			}
		}

		.orange-hint {
			font-size: 10px;
			color: $uni-color-orange;
			margin-top: 6px;
			margin-left: 10px;
			display: block;
		}

		.textarea-wrap {
			background: #F5F5F5;
			border-radius: 8px;
			min-height: 80px;
			padding: 10px 12px;

			textarea {
				width: 100%;
				font-size: 14px;
				line-height: 1.5;
			}
		}
	}
}

.footer-btns {
	position: absolute;
	bottom: 24px;
	left: 0;
	right: 0;
	display: flex;
	justify-content: center;
	gap: 50px;
	z-index: 10;

	.btn {
		height: 43px;
		line-height: 43px;
		text-align: center;
		border-radius: 8px;
		font-size: 14px;
		font-weight: 400;
		color: $uni-color-black;
	}

	.back-btn {
		width: 100px;
		background: linear-gradient(90deg, rgba(232, 232, 232, 1) 0%, rgba(212, 212, 212, 1) 100%);
	}

	.confirm-btn {
		width: 100px;
		background: linear-gradient(90deg, rgba(255, 242, 128, 1) 0%, rgba(255, 244, 140, 1) 100%, rgba(255, 230, 0, 1) 100%);
		font-weight: 500;
	}
}
</style>