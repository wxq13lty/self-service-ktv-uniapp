<script setup lang="ts">
import type { StorePackageItem, StorePackageQuery } from '@/api/types/package'
import { onReachBottom, onShow } from '@dcloudio/uni-app'
import { reactive, ref } from 'vue'
import { getStorePackageList, updateStorePackage } from '@/api/package'
import { getRoomTypeList } from '@/api/store'
import EmptyState from '@/components/emptyState/emptyState.vue'
import Navbar from '@/components/navbar/navbar.vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
const formData = reactive<StorePackageQuery>({
	storeId: appStore.merchantStoreId!,
	page: 1,
	size: 15,
	state: undefined,
	roomType: undefined
})
const packageList = ref<StorePackageItem[]>([])

// 状态
const stateIndex = ref<string>('0')
const stateArray = [{ label: '全部', value: undefined }, { label: '下架', value: 0 }, { label: '上架', value: 1 }]
function onStateChange(e: any) {
	stateIndex.value = e.detail.value
	formData.state = stateArray[Number(stateIndex.value)].value
	formData.page = 1
	fetchPackageList()
}
// 场地类型
const roomTypeIndex = ref<string>('0')
const roomTypeArray = ref<{ label: string, value?: number }[]>([])
function onRoomTypeChange(e: any) {
	roomTypeIndex.value = e.detail.value
	const roomType = roomTypeArray.value[Number(roomTypeIndex.value)].value
	formData.roomType = roomType
	formData.page = 1
	fetchPackageList()
}

function toggleFilter(type: string) {
	if (type === 'status') {
		console.log('筛选状态')
		// 弹出上架/下架选择
	} else if (type === 'venue') {
		console.log('筛选场地')
		// 弹出 VIP1 - VIP9 选择
	}
}

function handleEdit(item: StorePackageItem) {
	uni.navigateTo({ url: `/pagesSub/merchantPortal/My/PackageManagement/AddPackage/AddPackage?id=${item.id}` })
}

function handleDelete(item: StorePackageItem) {
	console.log('删除套餐', item.id)
	uni.showModal({
		title: '提示',
		content: '确定要删除该套餐吗？',
		success: (res) => {
			if (res.confirm) {
				const idx = packageList.value.findIndex(p => p.id === item.id)
				if (idx > -1) packageList.value.splice(idx, 1)
			}
		}
	})
}

function handleAddPackage() {
	console.log('跳转新增套餐')
	uni.navigateTo({
		url: '/pagesSub/merchantPortal/My/PackageManagement/AddPackage/AddPackage'
	})
}

// 切换上下架状态
function toggleState(item: StorePackageItem) {
	uni.showModal({
		title: '提示',
		content: `要将状态切换为${item.state === 0 ? '上架' : '下架'}吗？`,
		success: async (res) => {
			if (res.confirm) {
				const params = {
					...item,
					detailList: item.detailVOS,
					state: item.state === 1 ? 0 : 1
				}
				await updateStorePackage(params)
				fetchPackageList()
			}
		}
	})
}

// 获取房间类型
async function fetchRoomTypeList() {
	const { data } = await getRoomTypeList(appStore.merchantStoreId!)
	const arr = data?.map(item => ({
		label: item.name!,
		value: item.id!
	})) || []
	roomTypeArray.value = [{ label: '全部', value: undefined }, ...arr]
}

const total = ref(0)
const loading = ref<'more' | 'loading' | 'noMore'>('more')
async function fetchPackageList() {
	loading.value = 'loading'
	try {
		const res = await getStorePackageList(formData)
		packageList.value = res.data?.records || []
		total.value = res.data?.total || 0
	} finally {
		loading.value = packageList.value.length < total.value ? 'more' : 'noMore'
	}
}

function getGoods(item: StorePackageItem) {
	return item.detailVOS?.find(item => item.chooseType === 1)?.goodsList.map(item => item.goodsName).join('+')
}

// 页面触底，加载下一页
onReachBottom(() => {
	if (loading.value === 'more') {
		formData.page += 1
		fetchPackageList()
	}
})

onShow(() => {
	fetchRoomTypeList()
	fetchPackageList()
})
</script>

<template>
	<view>
		<Navbar title="套餐管理" :back="true" />

		<view class="yellowBg">
			<view class="control-bar">
				<picker :value="stateIndex" :range="stateArray" range-key="label" style="width: 48%;" @change="onStateChange">
					<view class="filter-btn" @click="toggleFilter('status')">
						<text>{{ stateIndex === '0' ? '全部状态' : stateArray[Number(stateIndex)].label }}</text>
						<image class="arrow" src="@/static/image/merchantPortal/Merchant/toRight.png" mode="aspectFit" />
					</view>
				</picker>
				<picker :value="roomTypeIndex" :range="roomTypeArray" range-key="label" style="width: 48%;"
					@change="onRoomTypeChange">
					<view class="filter-btn" @click="toggleFilter('venue')">
						<text>{{ roomTypeIndex === '0' ? '绑定场地' : roomTypeArray[Number(roomTypeIndex)].label }}</text>
						<image class="arrow" src="@/static/image/merchantPortal/Merchant/toRight.png" mode="aspectFit" />
					</view>
				</picker>
			</view>
		</view>

		<view class="page-wrapper">
			<view class="content-area">
				<view v-if="packageList.length === 0" class="main-empty">
					<EmptyState text="暂无套餐" />
				</view>

				<view v-else class="package-list">
					<view v-for="(item, index) in packageList" :key="index" class="package-card">
						<view class="card-header">
							<text class="pkg-name">{{ item.name }}</text>
							<view class="pkg-price">
								<text class="symbol">¥</text>
								<text class="val">{{ item.price }}</text>
							</view>
						</view>

						<view class="card-body">
							<view class="info-row">
								<view class="tag-label">商品</view>
								<view class="info-text text-truncate">{{ getGoods(item) }}</view>
								<view class="info-right">
									等{{item.detailVOS?.find(item => item.chooseType === 1)?.goodsList.length}}个商品
								</view>
							</view>

							<view class="info-row">
								<view class="tag-label">自选</view>
								<view class="info-text">
									{{item.detailVOS?.reduce((res, item) => res.concat(item.chooseType === 2
										? item.goodsList.map(item => item.goodsName!) : []), [] as string[]).join('+')}}
								</view>
								<view class="info-right">等{{ (item.detailVOS?.length || 1) - 1 }}组自选</view>
							</view>

							<view class="info-row align-start">
								<view class="tag-label">场地</view>
								<view class="venue-grid">
									<text v-for="(v, vIdx) in item.roomType" :key="vIdx" class="venue-item">{{ v }}</text>
								</view>
							</view>
						</view>

						<view class="card-footer">
							<view class="left-section">
								<view class="status-pill" :class="item.state === 1 ? 'on' : 'off'" @click="toggleState(item)">
									{{ item.state === 1 ? '上架' : '下架' }}
								</view>

								<view v-if="item.balancePay" class="circle-icon yu">余</view>
								<view v-if="item.isRenewal" class="circle-icon xu">续</view>
							</view>

							<view class="right-section">
								<text class="limit-text">限购{{ item.limitQuantity }}</text>
								<image class="action-btn edit"
									src="https://img.js.design/assets/img/68fadeafcbf9ed22719d19bc.png#591d61af1694caf314d10798b6134fd4"
									@click="handleEdit(item)" />
								<image class="action-btn delete"
									src="https://img.js.design/assets/img/68ea2748c3a1ea0264725e8d.png#3d5393651c1828cbe3713b462d3da930"
									@click="handleDelete(item)" />
							</view>
						</view>
					</view>
				</view>
				<uni-load-more :status="loading" />
			</view>
		</view>

		<view class="bottom-fixed">
			<view class="add-btn" @click="handleAddPackage">新增套餐</view>
		</view>
	</view>
</template>

<style lang="scss">
page {
	background: rgba(245, 245, 245, 1);
}
</style>

<style lang="scss" scoped>
/* --- 顶部筛选 (复用优惠券样式) --- */
.yellowBg {
	box-sizing: border-box;
	padding: 12px;
	background: $uni-color-yellow;
	width: 100%;
	z-index: 1;

	.control-bar {
		display: flex;
		justify-content: space-between;

		.filter-btn {
			width: 100%;
			height: 30px;
			background: transparent;
			border-radius: 6px;
			border: 1px solid rgba(166, 166, 166, 1);
			box-sizing: border-box;
			padding: 5px 8px;
			display: flex;
			align-items: center;
			justify-content: space-between;

			text {
				margin-left: 10px;
				font-size: 14px;
				font-weight: 400;
				color: rgba(56, 56, 56, 1);
			}

			.arrow {
				width: 8px;
				height: 8px;
				transform: rotate(90deg);
			}
		}
	}
}

/* --- 页面主体 --- */
.page-wrapper {
	padding: 12px;
	padding-bottom: calc(env(safe-area-inset-bottom) + 80px);

	.content-area {
		.main-empty {
			height: 300px;
		}
	}

	/* --- 套餐卡片样式 --- */
	.package-card {
		width: 100%;
		// height: 161px; // 尽量让内容自适应，设置最小高度即可，避免内容溢出
		min-height: 161px;
		background: rgba(255, 255, 255, 1);
		border-radius: 6.76px;
		margin-bottom: 12px;
		display: flex;
		flex-direction: column;
		box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);

		/* 1. 头部黑色区域 */
		.card-header {
			height: 30px; // 约等于 29.57px
			background: rgba(0, 0, 0, 1);
			border-radius: 6.76px 6.76px 0px 0px; // 保持圆角一致
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding: 0 8px;

			.pkg-name {
				font-size: 16px;
				font-weight: 700;
				color: #FFFFFF;
				overflow: hidden;
				white-space: nowrap;
				text-overflow: ellipsis;
				max-width: 70%;
			}

			.pkg-price {
				color: #FF3B30; // 红色
				font-weight: 700;

				.symbol {
					font-size: 10px;
					margin-right: 1px;
				}

				.val {
					font-size: 16px;
				}
			}
		}

		/* 2. 中间内容区域 */
		.card-body {
			padding: 8px;
			flex: 1;
			display: flex;
			flex-direction: column;
			gap: 8px; // 行间距

			.info-row {
				display: flex;
				align-items: center;
				font-size: 12px;
				line-height: 16px;
				color: rgba(51, 51, 51, 1);

				&.align-start {
					align-items: flex-start;
				}

				.tag-label {
					height: 14px;
					padding: 0 4px;
					border-radius: 4px;
					background: rgba(165, 214, 63, 1); // 绿色背景
					font-size: 9px;
					color: rgba(56, 56, 56, 1);
					display: flex;
					align-items: center;
					justify-content: center;
					margin-right: 8px;
					flex-shrink: 0;
				}

				.info-text {
					flex: 1;
					margin-right: 8px;
					color: #333;
				}

				.text-truncate {
					overflow: hidden;
					white-space: nowrap;
					text-overflow: ellipsis;
				}

				.info-right {
					color: #333;
					flex-shrink: 0;
				}

				/* 场地网格布局 */
				.venue-grid {
					flex: 1;
					display: flex;
					flex-wrap: wrap;
					gap: 8px; // 左右间距

					.venue-item {
						margin-bottom: 2px; // 上下微调
					}
				}
			}
		}

		/* 3. 底部操作栏 */
		.card-footer {
			height: 40px;
			padding: 0 8px 8px 8px; // 上0 右8 下8 左8
			display: flex;
			justify-content: space-between;
			align-items: flex-end;

			.left-section {
				display: flex;
				align-items: center;
				gap: 8px;

				// 状态胶囊
				.status-pill {
					width: 60px;
					height: 25px;
					border-radius: 13px;
					display: flex;
					align-items: center;
					justify-content: center;
					font-size: 13px;

					&.on {
						background: rgba(218, 255, 212, 1);
						color: rgba(67, 207, 124, 1);
					}

					&.off {
						background: #F0F0F0;
						color: #999;
					}
				}

				// 圆形图标
				.circle-icon {
					width: 25px;
					height: 25px;
					border-radius: 50%;
					display: flex;
					align-items: center;
					justify-content: center;
					font-size: 13px;

					&.yu {
						background: rgba(255, 206, 46, 1);
						color: rgba(0, 0, 0, 1);
					}

					&.xu {
						background: rgba(195, 161, 247, 1);
						color: rgba(0, 0, 0, 1);
					}
				}
			}

			.right-section {
				display: flex;
				align-items: center;

				.limit-text {
					font-size: 10px;
					color: rgba(128, 128, 128, 1);
					margin-right: 12px;
				}

				.action-btn {
					width: 16px;
					height: 16px;
					margin-left: 12px;
				}
			}
		}
	}
}

/* --- 底部固定按钮 --- */
.bottom-fixed {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	padding: 10px 20px;
	padding-bottom: calc(env(safe-area-inset-bottom) + 10px);
	background: #fff;
	z-index: 10;
	box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
	display: flex;
	justify-content: center;

	.add-btn {
		width: 100%;
		height: 44px;
		line-height: 44px;
		background: $uni-color-yellow;
		border-radius: 8px;
		text-align: center;
		font-size: 16px;
		font-weight: 500;
		color: #333;
	}
}
</style>