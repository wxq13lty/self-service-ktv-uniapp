<!-- 商品存取 -->
<script setup lang="ts">
import {computed, ref} from 'vue'
import EmptyState from '@/components/emptyState/emptyState.vue'
import Navbar from '@/components/navbar/navbar.vue'
import {ImageInfo} from '@/utils/ImageInfo'
import {onLoad} from "@dcloudio/uni-app";
import {getDepositList} from "@/api/deposit";
import type {DepositDetailItem, DepositItem, DepositRecordList} from "@/api/types/deposit";
import {formatDate} from "@/utils/initTimer";
import {getNearbyStore, type StoreDetailResponse} from "@/api/store";

// 默认图片占位 (实际开发请替换)
const defaultImg = 'https://img.js.design/assets/img/667e70f340864a34a1683d3e.png#4dd13b5120428e1528d96147acdc2817'

const switchTabData = ref(['待取', '已取', '过期'])
const currentTab = ref(0)

// 模拟数据接口定义
interface Product {
	id?: number
	name: string
	image?: string
	count: number
	unit: string
}

interface ShopCard {
	id?: number
	shopName: string
	actionTime: string // 存入/取出/过期时间
	expireTime?: string // 到期时间 (仅待取有)
	products: Product[]
}

const fetchParams = ref({
	state: 1,
	userId: uni.getStorageSync('loginInfo').userId,
	storeId: undefined,
	type: 1,
	page: 1,
	size: 10
})
// 模拟数据源
const listData = ref<{
	0: ShopCard[],
	1: ShopCard[],
	2: ShopCard[]
}>({
	0: [],
	1: [],
	2: []
})
const search = ref<string>('')
const storeList = ref< StoreDetailResponse[]>([])
const selectStorePopup = ref()
// 当前显示的列表
const currentList = computed(() => {
	return listData.value[currentTab.value as 0 | 1 | 2] || []
})

// 切换 Tab
function changeTab(index: number) {
	currentTab.value = index
	// 这里可以加接口请求逻辑
}

// 获取时间标签文案
function getTimeLabel(tab: number) {
	if (tab === 0) return '存入'
	if (tab === 1) return '取出'
	if (tab === 2) return '过期'
	return '时间'
}

// 获取胶囊文案
function getStatusText(prod: Product) {
	if (currentTab.value === 0) return `剩余 ${prod.count}${prod.unit}`
	if (currentTab.value === 1) return `取出${prod.count}${prod.unit}`
	if (currentTab.value === 2) return `过期${prod.count}${prod.unit}`
	return ''
}

function fetchData() {
	uni.showLoading({ title: '加载中...' })
	getDepositList(fetchParams.value).then(res => {
		if (res && res.data && res.data.records && res.data.records.length > 0) {
			const newData = res.data.records.filter(item => item.details.length > 0)
			const pendingTemp = [];
			const takenTemp = [];
			const expiredTemp = [];
			for (let i = 0; i < newData.length; i++) {
				const item = newData[i];
				const shopCard = initData(item);

				if (item.type === 1) {
					pendingTemp.push(shopCard);
				} else if (item.type === 2) {
					takenTemp.push(shopCard);
				} else if (item.type === 3) {
					expiredTemp.push(shopCard);
				}
			}
			listData.value[0] = [...listData.value[0], ...pendingTemp];
			listData.value[1] = [...listData.value[1], ...takenTemp];
			listData.value[2] = [...listData.value[2], ...expiredTemp];
			// console.log(currentList.value)
		}
	}).finally(()=> {uni.hideLoading()})
}

function initData(item: DepositRecordList): ShopCard {
	return {
		id: item.id,
		shopName: item.storeName || "未知门店",
		actionTime: formatDate(item.createTime, true, true),
		expireTime: formatDate(item.expireTime, true, true),
		products: item.details.map(detail => {
			return {
				id: detail.id,
				name: detail.goodsName || "未知商品",
				image: detail.imgUri?.[0] || '',
				count: detail.totalNum,
				unit: detail.unit || '个',
			}
		})
	}
}
function searchFn(e:{value: string}){
	if (e.value !== ''){
		// 判断是否有缓存
		if (uni.getStorageSync('location') && Date.now() - uni.getStorageSync('location').time < 5 * 60 * 1000) {
			const data = uni.getStorageSync('location').data
			getStore(data.latitude,data.longitude,search.value)
			return
		}
		// 获取当前经纬度
		uni.getLocation({
			success:function(res){
				// 缓存位置信息 在 5分钟内缓存
				uni.setStorageSync('location', {data:res,time:Date.now() + 5 * 60 * 1000});
				getStore(res.latitude,res.longitude,search.value)
			},
			fail:function(){
				uni.showToast({ title: '获取位置信息失败，请检查权限', icon: 'none' })
			}
		})
	}
}
function getStore(latitude: number,longitude: number,search: string){
	uni.showLoading({ title: '加载中...' })
	getNearbyStore({city: "", latitude: latitude, longitude: longitude, offset: 0, page: 1, pageSize: 10, search:search})
			.then(res => {
				storeList.value = res?.data?.list || []
				if (storeList.value.length > 0){
					// selectStorePopup.value.open()
					selectStore(storeList.value[0])
				}else {
					uni.showToast({ title: '没有找到门店', icon: 'none' })
				}
			}).finally(() => {uni.hideLoading()})
}
function selectStore(item: StoreDetailResponse) {
	fetchParams.value.storeId = item.id
	storeList.value = []
	fetchParams.value.page = 1
	selectStorePopup.value.close()
	fetchData()
}
function back() {
	uni.navigateBack()
}
onLoad(function () {
	fetchData()
})
</script>

<template>
	<view class="page-container">
<!--		<Navbar title="商品存取" :back="true" left-icon="left"/>-->
		<uni-nav-bar title="商品存取" :border="false" back fixed @clickLeft="back" color="#000000"
								 left-icon="left"
								 background-color="#fdf100" status-bar/>
		<view class="switchTab">
			<view v-for="(item, index) in switchTabData" :key="index" class="switch-item"
						:style="{ width: `${100 / switchTabData.length}%` }" @click="changeTab(index)">
				<view class="text-wrapper" :class="[currentTab === index ? 'active' : 'inactive']">
					{{ item }}
				</view>
			</view>
		</view>
<!--		门店搜索-->
		<view class="search-wrapper" style="display: flex;align-items: center;justify-content: space-around;padding: 0 10px;box-sizing: border-box;background: #fff;margin-top: 10px">
			<view style="margin-right: 10px;font-size: 14px">门店名称</view>
			<view style="flex: 1">
				<uni-search-bar bg-color="#f5f5f5"  v-model="search" placeholder="请输入门店名称" clearButton="auto" @blur="searchFn"></uni-search-bar>
			</view>
		</view>

		<view class="main" :class="{ 'main-empty': currentList.length === 0 }">
			<view v-if="currentList.length > 0" class="content">
				<scroll-view :scroll-y="true" :scroll-top="0" :lower-threshold="50" @scrolltolower="()=>{fetchParams.page++;fetchData()}">
					<view v-for="(shop, sIndex) in currentList" :key="sIndex" class="card">
						<view class="card-header">
							<view class="header-top">
								<text class="shop-name">{{ shop.shopName }}</text>
							</view>
						</view>

						<view class="product-list">
							<view v-for="(prod, pIndex) in shop.products" :key="pIndex" class="product-item">
								<view class="product-header">
									<image class="prod-img" :src="prod.image || defaultImg" mode="aspectFill"/>
									<view class="prod-info">
										<text class="prod-name">{{ prod.name }}</text>
									</view>
									<view class="status-pill"
												:class="{ 'pill-yellow': currentTab === 0, 'pill-white': currentTab !== 0 }">
										{{ getStatusText(prod) }}
									</view>
								</view>
								<view class="time-info">
									{{ getTimeLabel(currentTab) }}:{{ shop.actionTime }} | 到期:{{ shop.expireTime }}
								</view>
							</view>
						</view>
					</view>
				</scroll-view>
			</view>

			<!-- <view class="empty-state" v-else>
				<view class="empty-container">
					<image class="empty-img" src="@/static/image/my/null.png" mode="aspectFit"></image>
					<text class="empty-text">空空如也~</text>
				</view>
			</view> -->
			<EmptyState v-else :image-url="ImageInfo.ImageShoppingCartEmpty" text="空空如也~"/>
		</view>
<!--		暂时不显示，如果需要选择多个时 -->
		<uni-popup title="选中门店" type="bottom" ref="selectStorePopup" safeArea>
			<view @click="selectStorePopup.close()" class="close-btn"><text>关闭</text></view>
			<scroll-view class="select-store-view">
				<view v-for="(item, index) in storeList" :key="index" @click="selectStore(item)">{{item.name}}</view>
			</scroll-view>
		</uni-popup>
	</view>
</template>

<style lang="scss" scoped>
.page-container {
	background-color: $uni-color-light-gray;
	min-height: 100vh;
	display: flex;
	flex-direction: column;
}

/* Tab 切换部分 */
.switchTab {
	display: flex;
	height: 50px;
	background-color: $uni-color-yellow;
	flex-shrink: 0;

	.switch-item {
		display: flex;
		justify-content: center;
		align-items: center;
		height: 100%;

		.text-wrapper {
			height: 100%;
			display: flex;
			align-items: center;
			box-sizing: border-box;

			&.active {

				font-size: 18px;
				font-weight: 400;
				color: $uni-color-black;
				border-bottom: 2px solid $uni-color-black;
			}

			&.inactive {
				font-size: 16px;
				font-weight: 400;
				color: $uni-color-dark-gray;
				border-bottom: 2px solid transparent;
			}
		}
	}
}

.main {
	flex: 1; // 关键：自动占据剩余高度
	overflow-y: auto; // 列表过长时允许内部滚动
	padding-top: 20px;
	box-sizing: border-box;

	// 当列表为空时应用的样式
	&.main-empty {
		background-color: #FFFFFF; // 背景变白
		padding-top: 0; // 移除顶部内边距
		display: flex;
		justify-content: center;
		align-items: center; // 垂直居中
	}

	.content {
		box-sizing: border-box;
		padding: 0 5px 20px;

		.card {
			background: #FFFFFF;
			border-radius: 12px;
			padding: 18px 5px 11px 5px;
			margin-bottom: 12px;

			.card-header {
				.header-top {
					display: flex;
					justify-content: space-between;
					align-items: center;
					height: 24px;
					margin-bottom: 8px;

					.shop-name {
						margin-left: 14px;
						font-size: 17px;
						font-weight: 700;
						line-height: 23.32px;
						color: rgba(51, 51, 51, 1);
					}

					.record-btn {
						width: 93px;
						height: 28px;
						line-height: 26px; // 减去边框居中
						text-align: center;
						border: 1px solid rgba(51, 51, 51, 1); // 假设是细边框
						border-radius: 14px;
						font-size: 13px; // 估算
						color: rgba(51, 51, 51, 1);
					}
				}
			}

			.product-list {
				.product-item {
					margin-top: 8px;
					height: auto;
					background: rgba(245, 245, 245, 1);
					border-radius: 4px;
					padding: 7px;
					box-sizing: border-box;
					display: flex;
					flex-direction: column;
					align-items: center;

					.product-header {
						width: 100%;
						height: 41px;
						display: flex;
						align-items: center;

						.prod-img {
							width: 27px;
							height: 28px;
							border-radius: 4px;
							background-color: #eee; // 默认底色
							margin-right: 13px;
						}

						.prod-info {
							flex: 1;
							height: 24px;
							display: flex;
							align-items: center;

							.prod-name {
								font-size: 16px;
								font-weight: 400;
								line-height: 24px;
								color: rgba(51, 51, 51, 1);
							}
						}

						.status-pill {
							min-width: 100px;
							height: 32px;
							border-radius: 154px;
							display: flex;
							justify-content: center;
							align-items: center;
							font-size: 16px;
							font-weight: 500;
							line-height: 21.22px;
							color: rgba(51, 51, 51, 1);

							&.pill-yellow {
								background: rgba(255, 235, 59, 1);
							}

							&.pill-white {
								background: rgba(255, 255, 255, 1);
							}
						}
					}

					.time-info {
						width: 100%;
						margin-bottom: 8px;
						margin-top: 8px;
						font-size: 11px;
						text-align: left;
						// 禁止换行
						white-space: nowrap;
						color: #999999;
					}

				}
			}
		}
	}

	/* 空状态样式 */
	.empty-state {
		width: 100%;
		// 移除 margin-top，改用 flex 居中
		display: flex;
		justify-content: center;
		align-items: center;

		.empty-container {
			width: 250px;
			height: 275px;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center; // 确保内部也居中

			.empty-img {
				width: 250px;
				height: 250px;
				margin-bottom: 5px;
			}

			.empty-text {
				height: 20px;
				font-size: 16px;
				font-weight: 400;
				line-height: 20px;
				color: rgba(166, 166, 166, 1);
			}
		}
	}
}
.close-btn {
	width: 100%;
	text-align: right;
	padding: 10px;
	box-sizing: border-box;
	background: white;
}
.select-store-view {
	height: 50vh;
	width: 100%;
	padding: 10px;
	box-sizing: border-box;
	background: white;
	view {
		height: 50px;
		line-height: 50px;
		border-bottom: 1px solid #eee;
	}

}
</style>