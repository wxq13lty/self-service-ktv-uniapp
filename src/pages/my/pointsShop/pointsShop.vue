<script setup lang="ts">
	import { ref } from 'vue'
	import Navbar from '@/components/navbar/navbar.vue'
	import UpWindow from '@/components/upWindow/upWindow.vue'

	const showStorePopup = ref(false)
	function openDetails() {
		uni.navigateTo({
			url: '/pages/my/usageDetails/usageDetails'
		})
	}
	function openStorePopup() {
		showStorePopup.value = true
	}

	function closeStorePopup() {
		showStorePopup.value = false
	}

	// 模拟商品数据 (补充数据以展示列表效果)
	const goodsList = ref([
		{
			name: 'Kylie Baby 润唇膏系列',
			stock: 88,
			specs: ['规格一', '规格二'],
			points: 5000,
			image: 'https://img.js.design/assets/img/65a740a67b5ead1b5f65bbbb.webp'
		},
		{
			name: '限量版麦克风保护套',
			stock: 12,
			specs: ['红色', '蓝色'],
			points: 2000,
			image: 'https://img.js.design/assets/img/65a740a67b5ead1b5f65bbbb.webp'
		},
		{
			name: '包厢欢唱抵扣券',
			stock: 999,
			specs: ['1小时', '3小时'],
			points: 1500,
			image: 'https://img.js.design/assets/img/65a740a67b5ead1b5f65bbbb.webp'
		},
		{
			name: '豪华果盘套餐兑换券',
			stock: 50,
			specs: ['大份'],
			points: 3500,
			image: 'https://img.js.design/assets/img/65a740a67b5ead1b5f65bbbb.webp'
		}
	])

	// 模拟门店数据
	const storeList = ref([
		{
			name: '咦氪KTV.成都天府店',
			address: '四川省成都市郫都区红光街道徐独路626附201-206号1栋2层626号',
			distance: '500m',
			image: 'https://img.js.design/assets/img/65a740a67b5ead1b5f65bbbb.webp'
		},
		{
			name: '咦氪KTV.春熙路店',
			address: '四川省成都市锦江区春熙路街道12号',
			distance: '2.5km',
			image: 'https://img.js.design/assets/img/65a740a67b5ead1b5f65bbbb.webp'
		},
		{
			name: '咦氪KTV.高新店',
			address: '四川省成都市高新区天府大道北段1700号',
			distance: '8.1km',
			image: 'https://img.js.design/assets/img/65a740a67b5ead1b5f65bbbb.webp'
		},
		{
			name: '咦氪KTV.建设路店',
			address: '四川省成都市成华区建设路2号',
			distance: '12km',
			image: 'https://img.js.design/assets/img/65a740a67b5ead1b5f65bbbb.webp'
		}
	])

	// 1. 定义弹窗控制变量
	const showConfirmPopup = ref(false) // 控制“确认兑换”弹窗
	const showSuccessPopup = ref(false) // 控制“兑换成功”弹窗

	// 2. 定义当前操作的商品对象
	const currentGoods = ref<any>({})

	// 3. 点击列表中的【兑换】按钮触发
	function handleExchangeClick(item: any) {
		currentGoods.value = item // 记录当前点击的商品
		showConfirmPopup.value = true // 打开确认弹窗
	}

	// 4. 用户点击确认弹窗的【确定】
	function onConfirmExchange() {
		// 这里应该调用后端的兑换 API
		// console.log('正在兑换:', currentGoods.value.name)

		showConfirmPopup.value = false // 关闭确认弹窗

		// 模拟 API 成功回调，打开成功弹窗
		setTimeout(() => {
			showSuccessPopup.value = true
		}, 300)
	}

	// 5. 用户点击成功弹窗的【前往查看】(对应取消按钮位置)
	function onViewOrder() {
		showSuccessPopup.value = false
		// 跳转到订单页面或积分明细页
		uni.navigateTo({ url: '/pages/order/list' })
	}

	// 6. 用户点击成功弹窗的【继续兑换】(对应确定按钮位置)
	function onContinue() {
		showSuccessPopup.value = false
		// 只是关闭弹窗，留在当前页
	}
</script>

<template>
	<Navbar title="积分商城" :back="true" />
	<view class="yellowBg" />

	<view class="page-wrapper">
		<view class="content">
			<view class="vip-card">
				<view class="card-top">
					<view class="store-info">
						<text class="store-name">咦氪KTV.成都天府店</text>
						<view class="points-row">
							<image class="icon-crown" src="" mode="aspectFit" />
							<text class="label">我的积分</text>
						</view>
					</view>
					<view class="points-num">29,880</view>
				</view>
				<view class="card-bg-decoration" />

				<view class="card-bottom-actions">
					<view class="action-btn" @click="openDetails">使用明细</view>
					<view class="divider" />
					<view class="action-btn" @click="openStorePopup">切换门店</view>
				</view>
			</view>

			<view class="shopList">
				<view v-for="(item, index) in goodsList" :key="index" class="list-card">
					<image class="s-image" :src="item.image" mode="aspectFill" />
					<view class="shop-content">
						<view class="shop-name">
							<text class="s-name">{{ item.name }}</text>
							<text class="s-Inventory">库存：<text class="s-value">{{ item.stock }}</text></text>
						</view>
						<view class="s-specifications">
							<view v-for="(spec, idx) in item.specs" :key="idx" class="cations-items">{{ spec }}</view>
						</view>
						<view class="card-bottom">
							<view class="left-bottom">
								<image src="@/static/image/my/point/point.png" mode="aspectFit" />
								<text>{{ item.points }}</text>
							</view>
							<view class="exchange" @click="handleExchangeClick(item)">兑换</view>
						</view>
					</view>
				</view>
			</view>
		</view>
	</view>

	<view v-if="showStorePopup" class="popup-mask" @click="closeStorePopup">
		<view class="store-popup" @click.stop>
			<view class="popup-header">
				<text class="title">门店选择</text>
				<view class="close-btn" @click="closeStorePopup">
					<image src="@/static/image/my/point/exit.png" class="close-icon" />
					<!-- <text style="font-size: 20px; color: #333;">×</text> -->
				</view>
			</view>

			<view class="search-box">
				<view class="search-input-area">
					<image class="search-icon" src="@/static/image/my/point/search.png" mode="aspectFit" />
					<input class="input" type="text" placeholder="搜索" placeholder-class="input-placeholder">
				</view>
				<view class="search-btn">搜索</view>
			</view>

			<scroll-view scroll-y="true" class="store-list-scroll">
				<view class="store-list">
					<view v-for="(item, index) in storeList" :key="index" class="store-item">
						<view class="item-left">
							<image class="store-img" :src="item.image" mode="aspectFill" />
							<view class="store-info-text">
								<text class="name">{{ item.name }}</text>
								<text class="address">{{ item.address }}</text>
							</view>
						</view>
						<view class="item-right">
							<text class="distance-num">{{ item.distance }}</text>
							<text class="distance-label">距离你有</text>
						</view>
					</view>
				</view>
			</scroll-view>
		</view>
	</view>
	<UpWindow v-model:show="showConfirmPopup" title="温馨提示" :content="`您是否确定兑换商品：${currentGoods.name || ''}`"
		@confirm="onConfirmExchange">
		<!-- <UpWindow v-model:show="showConfirmPopup" title="温馨提示" @confirm="submitBlock"> -->
		<!-- <template #extra>
			<view style="display: flex; justify-content: space-between; width: 100%; align-items: center;">
				<text style="color: #FF5000;">退款比例</text>
				<view class="my-dropdown">全部退回 v</view>
			</view>
		</template> -->
		<!-- 自定义内容部分，不用传content，完全由插槽去决定里面的结构 -->
		<!-- <view style="margin: 30px 0;">
				<view style="text-align: center; color: #666; margin-bottom: 15px;">
					您确定要拉黑当前用户吗？
				</view>

				<view style="display: flex; align-items: center;">
					<text style="color: #666;">拉黑理由：</text>
					<input placeholder="请输入拉黑理由" style="border-bottom: 1px solid #eee; flex: 1;" />
				</view>
				<view style="text-align: right; color: #ccc; font-size: 12px; margin-top: 4px;">0/50</view>
			</view> -->
	</UpWindow>

	<UpWindow v-model:show="showSuccessPopup" title="兑换成功" :content="`您兑换的商品：${currentGoods.name || ''}`"
		cancel-text="前往查看" confirm-text="继续兑换" @cancel="onViewOrder" @confirm="onContinue" />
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

	.page-wrapper {
		background-color: transparent;
		box-sizing: border-box;
		padding: 0 11px 0 9px;
		padding-bottom: calc(env(safe-area-inset-bottom) + 15px);
		margin-top: -10%;
		position: relative;
		z-index: 2;
		display: flex;
		flex-direction: column;

		.content {

			// VIP Card 样式 (保持原样)
			.vip-card {
				height: 120px;
				border-radius: 8px;
				background: linear-gradient(135deg, #2A2D3E 0%, #1F212E 100%);
				position: relative;
				overflow: hidden;
				display: flex;
				flex-direction: column;
				justify-content: space-between;
				color: #F8E7AB;
				margin-bottom: 12px; // 增加与下方列表的距离

				.card-top {
					padding: 15px 15px 0 15px;
					display: flex;
					justify-content: space-between;
					align-items: flex-start;
					z-index: 2;

					.store-info {
						.store-name {
							font-size: 14px;
							font-weight: bold;
							color: #F8E7AB;
							display: block;
							margin-bottom: 5px;
						}

						.points-row {
							display: flex;
							align-items: center;

							.icon-crown {
								width: 14px;
								height: 14px;
								background: #F8E7AB;
								margin-right: 4px;
								border-radius: 50%;
							}

							.label {
								font-size: 12px;
								color: rgba(248, 231, 171, 0.8);
							}
						}
					}

					.points-num {
						font-size: 24px;
						font-weight: 500;
						color: #F8E7AB;
					}
				}

				.card-bottom-actions {
					height: 40px;
					background: rgba(255, 255, 255, 0.1);
					backdrop-filter: blur(5px);
					display: flex;
					align-items: center;
					z-index: 2;

					.action-btn {
						flex: 1;
						text-align: center;
						font-size: 14px;
						color: #FFFFFF;
						line-height: 40px;
					}

					.divider {
						width: 1px;
						height: 16px;
						background: rgba(255, 255, 255, 0.3);
					}
				}

				.card-bg-decoration {
					position: absolute;
					top: -20px;
					right: -20px;
					width: 100px;
					height: 100px;
					border-radius: 50%;
					background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0) 70%);
					z-index: 1;
				}
			}

			// --- 商品列表样式修改 ---
			.shopList {
				box-sizing: border-box;
				padding: 0 4px; // 微调外边距
				display: flex;
				flex-wrap: wrap; // 自动换行
				justify-content: center;
				// row-gap: 16px; // 每一行之间的间距
				gap: 16px;
				// row-gap: 13px;

				.list-card {
					width: 163px; // 固定宽度
					height: 209px; // 固定高度
					background: #FFFFFF;
					border-radius: 8px;
					display: flex;
					flex-direction: column;
					overflow: hidden;

					.s-image {
						width: 100%;
						height: 106px; // 图片高度占比
						background-color: #f5f5f5; // 图片加载前的占位色
					}

					.shop-content {
						flex: 1;
						padding: 8px;
						display: flex;
						flex-direction: column;
						justify-content: space-around;

						.shop-name {
							.s-name {
								display: block;
								font-size: 14px;
								color: #333;
								font-weight: bold;
								white-space: nowrap;
								overflow: hidden;
								text-overflow: ellipsis;
								margin-bottom: 2px;
							}

							.s-Inventory {
								font-size: 10px;
								color: #999;
								display: flex;
								justify-content: flex-end; // 库存右对齐

								.s-value {
									color: #666;
								}
							}
						}

						.s-specifications {
							display: flex;
							gap: 6px;
							margin-top: 4px;

							.cations-items {
								padding: 2px 6px;
								border-radius: 4px;
								background-color: #F5F5F5;
								font-size: 10px;
								color: #999;
							}
						}

						.card-bottom {
							display: flex;
							justify-content: space-between;
							align-items: center;
							margin-top: auto; // 推到底部

							.left-bottom {
								display: flex;
								align-items: center;

								image {
									width: 16px;
									height: 16px;
									margin-right: 2px;
								}

								text {
									font-size: 16px;
									color: #FF5000; // 价格颜色
									font-weight: bold;
								}
							}

							.exchange {
								padding: 4px 12px;
								background: #FDF100;
								border-radius: 12px;
								font-size: 12px;
								color: #333;
								font-weight: 500;
							}
						}
					}
				}
			}
		}
	}

	// --- 门店弹窗样式 (匹配黄色设计) ---
	.popup-mask {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.5);
		z-index: 998;
		display: flex;
		align-items: flex-end;
	}

	.store-popup {
		width: 100%;
		height: 70vh;
		background: linear-gradient(0deg, rgba(245, 245, 245, 1) 0%, rgba(253, 241, 0, 1) 100%);
		border-radius: 20px 20px 0 0;
		box-sizing: border-box;
		padding: 16px 18px;
		padding-bottom: env(safe-area-inset-bottom);
		z-index: 999;
		display: flex;
		flex-direction: column;

		.popup-header {
			height: 30px;
			display: flex;
			justify-content: space-between;
			align-items: center;
			margin-bottom: 12px;
			width: 100%;

			.title {
				font-size: 20px;
				font-weight: bold;
				color: #333;
			}

			.close-icon {
				width: 16px;
				height: 16px;
			}
		}

		.search-box {
			display: flex;
			align-items: center;
			margin-bottom: 16px;

			.search-input-area {
				flex: 1;
				height: 36px;
				background: #FFFFFF;
				border-radius: 18px;
				display: flex;
				align-items: center;
				padding: 0 12px;
				margin-right: 10px;

				.search-icon {
					width: 14px;
					height: 14px;
					// background-color: #ddd; // 占位
					margin-right: 8px;
				}

				.input {
					flex: 1;
					font-size: 14px;
					color: #333;
				}
			}

			.search-btn {
				width: 60px;
				height: 36px;
				line-height: 36px;
				text-align: center;
				background: #FDE047; // 稍微深一点的黄色按钮
				border-radius: 18px;
				font-size: 14px;
				color: #333;
				font-weight: bold;
			}
		}

		.store-list-scroll {
			flex: 1;
			height: 0;

			.store-list {
				padding-bottom: 20px;

				.store-item {
					background: #FFFFFF;
					border-radius: 10px;
					padding: 12px;
					margin-bottom: 12px; // 列表项之间的间距
					display: flex;
					align-items: center;
					justify-content: space-between;
					box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05); // 添加轻微阴影

					.item-left {
						flex: 1;
						display: flex;
						align-items: center;
						padding-right: 12px;

						.store-img {
							width: 50px;
							height: 50px;
							border-radius: 6px;
							margin-right: 12px;
							background-color: #eee;
						}

						.store-info-text {
							flex: 1;
							display: flex;
							flex-direction: column;

							.name {
								font-size: 15px;
								font-weight: bold;
								color: #333;
								margin-bottom: 4px;
							}

							.address {
								font-size: 11px;
								color: #999;
								line-height: 1.4;
								display: -webkit-box;
								-webkit-box-orient: vertical;
								-webkit-line-clamp: 2;
								overflow: hidden;
							}
						}
					}

					.item-right {
						padding-left: 12px;
						border-left: 1px solid #eee; // 竖线分隔
						display: flex;
						flex-direction: column;
						align-items: center;
						justify-content: center;
						min-width: 50px;

						.distance-num {
							font-size: 14px;
							font-weight: bold;
							color: #333;
						}

						.distance-label {
							font-size: 10px;
							color: #999;
							margin-top: 2px;
						}
					}
				}
			}
		}
	}
</style>