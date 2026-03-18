<script setup lang="ts">
	import { ref } from 'vue'
	import {getUserStoreBalance} from '@/api/admin/userManagement'
	import Navbar from '@/components/navbar/navbar.vue'
	import {onShow} from "@dcloudio/uni-app"

	const currentTab = ref(0) // 0: 门店余额, 1: 账单明细

	const tabList = ref([
		{ name: '门店余额' },
		{ name: '账单明细' }
	])

	function changeTab(index: number) {
		currentTab.value = index
	}

	// 模拟数据：门店余额
	const storeList = ref<{storeName:string,balance: number}[]>([
		{ storeName: '咦氪KTV-天府店', balance: 120.00, },
		{ storeName: '咦氪KTV-双流店', balance: 120.00, },
		{ storeName: '咦氪KTV-XX店', balance: 120.00, },
		{ storeName: '咦氪KTV-XX店', balance: 120.00, }
	]);

	// 模拟数据：账单明细
	const billList = ref([
		{
			storeName: '咦氪KTVxxxxxx',
			amount: -668,
			time: '2025-10-12 19:03',
			balanceType: '通用余额',
			type: '订单支付',
			remark: '订单：12312312312，支付...',
			currentBalance: 123
		},
		{
			storeName: '咦氪KTVxxxxxx',
			amount: +668,
			time: '2025-10-12 19:03',
			balanceType: '单店余额',
			type: '订单支付',
			remark: '订单：12312312312，支付...',
			currentBalance: 123
		},
		{
			storeName: '咦氪KTVxxxxxx',
			amount: -668,
			time: '2025-10-12 19:03',
			balanceType: '单店余额',
			type: '订单支付',
			remark: '订单：12312312312，支付...',
			currentBalance: 123
		}
	])
	const userId = ref(uni.getStorageSync('loginInfo').userId || null)
	onShow(()=>{
		if (userId.value){
			getUserStoreBalance(userId.value).then(res=>{
				storeList.value = res.data
			})
		}else {
			uni.showToast({ title: '请先登录', icon: 'none'}).then(()=>{
				uni.redirectTo({ url: '/pages/login/index' })
			})
		}
	})
</script>

<template>
	<Navbar title="余额账单" :back="true" />
	<view class="yellowBg" />
	<view class="page-wrapper">
		<view class="content">
			<view class="heade">
				<view class="switchTab">
					<view v-for="(item, index) in tabList" :key="index" class="tab-item" :class="{ activeItem: currentTab === index }"
						@click="changeTab(index)">
						<text class="tab-text">{{ item.name }}</text>
					</view>
				</view>

				<view v-if="currentTab === 1" class="filter-box">
					<view class="date-picker">
						<text class="placeholder">开始时间</text>
						<text class="separator">至</text>
						<text class="placeholder">结束时间</text>
					</view>
					<view class="store-filter">
						<image src="@/static/image/my/point/filter.png" class="filter-icon" mode="aspectFit" />
						<text class="filter-text">门店</text>
					</view>
				</view>
			</view>

			<view class="tabBody" :class="{ 'with-margin': currentTab === 1 }">
<view v-if="currentTab === 0" class="cardList">
					<template v-if="storeList.length > 0">
						<view v-for="(item, index) in storeList" :key="index" class="card-item">
							<view class="item-left">
								<view class="item-title">{{ item.storeName }}</view>
								<text class="item-money">
									余额：<text class="money-title">
									￥<text class="money-number">{{ item.balance }}</text>
								</text>
								</text>
							</view>
							<view class="item-right">
								<view class="goTopup">去充值</view>
							</view>
						</view>
					</template>
					<template v-else>
						<view class="empty">暂无数据</view>
					</template>
				</view>

				<view v-if="currentTab === 1" class="billList">
					<view v-for="(item, index) in billList" :key="index" class="bill-item">
						<view class="bill-main">
							<view class="row row-1">
								<view class="left">
									<image src="@/static/image/my/point/store_icon.png" class="icon" mode="aspectFit" />
									<text class="text">门店：{{ item.storeName }}</text>
								</view>
								<text class="rightmoney" :class="item.amount > 0 ? 'text-green' : 'text-red'">
									{{ item.amount > 0 ? '+' : '' }}{{ item.amount }}元
								</text>
							</view>

							<view class="row row-2">
								<text class="left">时间：{{ item.time }}</text>
								<text class="right type">{{ item.balanceType }}</text>
							</view>

							<view class="row row-3">
								<text class="left">类型：{{ item.type }}</text>
							</view>

							<view class="row row-4">
								<text class="left ellipsis">备注：{{ item.remark }}</text>
							</view>
						</view>

						<view class="bill-footer">
							<text class="balance-text">当前余额：{{ item.currentBalance }}元</text>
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
		height: 44px;
		opacity: 1;
		background: #FDF100;
	}
.empty {
	text-align: center;
	color: rgba(153, 153, 153, 1);
	margin-top: 20px;
	font-size: 14px;
	line-height: 20px;
	font-weight: 400;
}
	.page-wrapper {
		background-color: transparent;
		box-sizing: border-box;
		padding: 12px;
		padding-bottom: calc(env(safe-area-inset-bottom) + 15px);
		position: relative;
		margin-top: -56px;
		z-index: 2;
		display: flex;
		flex-direction: column;

		.content {
			border-radius: 8px;

			// --- 头部区域 ---
			.heade {
				box-sizing: border-box;
				padding: 8px 5px;
				border-radius: 8px;
				background-color: $uni-color-bg-write;

				// Tab 切换
				.switchTab {
					width: 100%;
					height: 36px;
					border-radius: 64px;
					background: rgba(255, 253, 240, 1);
					border: 1px solid $uni-color-yellow;
					box-sizing: border-box;
					padding: 4px;
					display: flex;

					.tab-item {
						flex: 1;
						height: 100%;
						border-radius: 64px;
						display: flex;
						justify-content: center;
						align-items: center;
						transition: all 0.3s;

						.tab-text {
							font-size: 12px;
							font-weight: 500;
							color: rgba(0, 0, 0, 1);
						}

						&.activeItem {
							background-color: $uni-color-yellow;
							.tab-text {
								font-weight: 500;
								color: rgba(0, 0, 0, 1);
							}
						}
					}
				}

				// 筛选器区域
				.filter-box {
					margin-top: 10px; // 与 Tab 的间距
					height: 43px;
					background: rgba(245, 245, 245, 1);
					border-radius: 8px;
					display: flex;
					align-items: center;
					justify-content: space-between;
					padding: 7px 12px;
					box-sizing: border-box;

					.date-picker {
						box-sizing: border-box;
						padding: 0 18px;
						border-radius: 6px;
						width: 75%;
						height: 100%;
						display: flex;
						align-items: center;
						background-color: $uni-color-bg-write;
						justify-content: space-between; // 两端对齐

						.placeholder {
							font-size: 14px;
							font-weight: 400;
							color: rgba(128, 128, 128, 1);
						}

						.separator {
							font-size: 14px;
							color: rgba(0, 0, 0, 1);
							margin: 0 10px;
						}
					}

					.store-filter {
						display: flex;
						align-items: center;

						.filter-icon {
							width: 18px;
							height: 16.5px;
							margin-right: 6px;
						}

						.filter-text {
							font-size: 14px;
							font-weight: 400;
							color: rgba(128, 128, 128, 1);
						}
					}
				}
			}

			// --- 内容列表区域 ---
			.tabBody {
				&.with-margin {
					margin-top: 10px; // 账单明细时与头部隔开
				}
				.cardList {
					background-color: #FFFFFF;
					padding: 12px 5px;
					border-radius: 0 0 8px 8px;

					.card-item {
						height: 60px;
						background: #F8F8F8;
						border-radius: 8px;
						margin-bottom: 8px;
						padding: 8px 18px;
						display: flex;
						justify-content: space-between;
						align-items: center;

						.item-left {
							display: flex;
							flex-direction: column;
							justify-content: center;

							.item-title {
								font-size: 16px;
								font-weight: 700;
								color: #333;
								margin-bottom: 4px;
							}

							.item-money {
								font-size: 14px;
								color: #333;

								.money-title {
									color: $uni-color-red;
									font-weight: 500;

									.money-number {
										font-size: 16px;
									}

									.decimal {
										font-size: 14px;
									}
								}
							}
						}

						.item-right {
							width: 62px;
							height: 22px;
							background: $uni-color-yellow;
							border-radius: 50px;
							display: flex;
							justify-content: center;
							align-items: center;

							.goTopup {
								font-size: 12px;
								font-weight: 700;
								color: #000;
							}
						}
					}
				}

				// 2. 账单明细列表样式
				.billList {
					background-color: #FFFFFF;
					border-radius: 8px;

					.bill-item {
						height: 122px;
						box-sizing: border-box;
						border-bottom: 1px solid rgba(0, 0, 0, 0.05); // 下框线
						padding: 12px 12px 0 12px; // 内部间距
						display: flex;
						flex-direction: column;

						// 上部分：主要信息 (高度87px，上下居中)
						.bill-main {
							height: 87px;
							display: flex;
							flex-direction: column;
							justify-content: center; // 上下居中

							.row {
								display: flex;
								justify-content: space-between;
								align-items: center;
								margin-bottom: 6px; // 每行下边距
								line-height: 1;

								// 通用左侧文本
								.left {
									font-size: 14px;
									font-weight: 400;
									color: $uni-color-text-black;
									display: flex;
									align-items: center;
								}

								// 第一行特殊样式
								&.row-1 {
									margin-bottom: 6px; // 第一行间距稍大
									.icon {
										width: 18px;
										height: 18px;
										margin-right: 4px;
									}
									.text {
										font-size: 14px;
									}

									.rightmoney {
										font-size: 14px;
										font-weight: 700;

										&.text-red {
											color: $uni-color-red;
										}

										&.text-green {
											color: $uni-color-green;
										}
									}
								}

								// 第二行特殊样式
								&.row-2 {
									.type {
										font-size: 12px;
										color: rgba(166, 166, 166, 1);
									}
								}

								// 第四行备注 (超长省略)
								&.row-4 {
									.left {
										width: 66%;
										white-space: nowrap;
										overflow: hidden;
										text-overflow: ellipsis;
										display: block; // 必须block才能省略
									}
								}
							}
						}

						// 下部分：当前余额
						.bill-footer {
							flex: 1;
							display: flex;
							justify-content: flex-end; // 右对齐
							align-items: center; // 垂直居中
							// border-top: 1px solid #f5f5f5; // 可选分割线
							padding-bottom: 8px; // 底部留白

							.balance-text {
								font-size: 14px;
								font-weight: 400;
								color: rgba(166, 166, 166, 1);
							}
						}
					}
				}
			}
		}
	}
</style>