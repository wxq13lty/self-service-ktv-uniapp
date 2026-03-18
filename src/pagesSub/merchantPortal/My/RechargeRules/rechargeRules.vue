<script setup lang="ts">
import type { UnwrapRef } from 'vue'
import type { addCommodityT } from '@/api/types/commodity'
import type { ApiResponse } from '@/api/types/common'
import type { RechargeList, RechargeResponse, RequestInterface } from '@/api/types/recharge'
import { onShow } from '@dcloudio/uni-app'
import { computed, reactive, ref } from 'vue'
import { getCommodityListBySpecification } from '@/api/commodity'
import { add, deleteData, getList, update } from '@/api/recharge'
import EmptyState from '@/components/emptyState/emptyState.vue'
import ActionPopup from '@/components/merchantPortalWindow/ActionPopup.vue'
import Navbar from '@/components/navbar/navbar.vue'
import UpWindow from '@/components/upWindow/upWindow.vue'
import { useAppStore } from "@/stores/app";

// --- 数据结构 ---
interface Product {
	id: number
	name: string
	spec: string
	count: number
	priceInt: string
	priceDec: string
	image: string
	type?: 'prod' | 'self' // 用于展示列表区分tag
}

interface Rule {
	id: number
	payAmount: string
	giftAmount: string
	products: Product[]
}
interface Goods extends addCommodityT {
	text: string;
	value: string;
}
// --- TODO 页面数据 ---
const ruleList = ref<RechargeList[]>([])
const requestForm = ref<RequestInterface>({
	id: null,
	giftAmount: null,
	giftCommodity: null,
	page: 1,
	size: 10,
	storeId: useAppStore().storeId,
})
// 弹窗控制
const modalVisible = ref(false)
const isEditMode = ref(false)
const currentEditId = ref<number | null>(null)

// 删除确认弹窗控制
const showDeleteConfirm = ref(false)
const deleteTarget = ref<RechargeList>({} as RechargeList)

// 添加表单数据
const formData = reactive<RechargeList>({
	rechargeAmount: 0,
	giftAmount: 0,
	giftCommodity: [],
	storeId: useAppStore().storeId as number
})
const selectGoodsVisible = ref<boolean>(false);

const goodsList = ref<Goods[]>([])
// ---TODO 计算属性 ---
const totalPrice = computed(() => {
	let total = 0
	formData.giftCommodity.forEach((p) => {
		const pPrice = p.originalPrice
		total += pPrice * (p.salesNum || 0)
	})
	return total.toFixed(2)
})

// --- 方法 ---

// 拆分价格显示
function getPriceParts(priceStr: UnwrapRef<RechargeList["rechargeAmount"] | RechargeList['giftAmount']>) {
	const price = String(priceStr);
	const priceArr = price.split('.')
	return {
		int: priceArr[0],
		dec: priceArr[1] || '00'
	}
}

// 打开新增弹窗
function openAddModal() {
	isEditMode.value = false
	formData.rechargeAmount = 0
	formData.giftAmount = 0
	formData.giftCommodity = []
	modalVisible.value = true
}

// 打开编辑
function handleEdit(item: RechargeList) {
	isEditMode.value = true
	currentEditId.value = item.id as number
	formData.rechargeAmount = item.rechargeAmount
	formData.giftAmount = item.giftAmount
	formData.id = item.id
	// 深拷贝产品列表
	if (item.giftCommodity && item.giftCommodity.length > 0) {
		formData.giftCommodity = JSON.parse(JSON.stringify(item.giftCommodity))
	}
	modalVisible.value = true
}

// 点击删除按钮 -> 打开自定义弹窗
async function handleDelete(item: RechargeList) {
	deleteTarget.value = item
	showDeleteConfirm.value = true
}

// 确认删除 -> 执行逻辑
async function confirmDelete(item: RechargeList) {
	if (!item.id) return;
	uni.showLoading({ title: '删除中' })
	try {
		await deleteData({ id: item.id })
		uni.showToast({
			title: '删除成功！',
			icon: 'none'
		})
	} catch (err: any) {
		uni.showToast({
			title: err.msg || '删除失败！',
			icon: 'none'
		})
	} finally {
		showDeleteConfirm.value = false
		uni.hideLoading()
		await getRechargeDataList()
	}
}

// 保存规则
async function handleSaveRule() {
	if (!formData.rechargeAmount) return uni.showToast({ title: '请输入支付金额', icon: 'none' })
	// TODO 保存
	uni.showLoading({ title: '保存中……' });
	let suMsg = '保存成功'
	suMsg = formData.id ? '更新' : '保存'
	try {
		if (formData.id) {
			await update(formData)
		} else {
			await add(formData);
		}
		uni.showToast({ title: `${suMsg}成功` })
		modalVisible.value = false
	} catch (err: any) {
		uni.showToast({ title: err.msg || `${suMsg}失败！`, icon: 'none' })
	} finally {
		uni.hideLoading()
		await getRechargeDataList(1)
	}
}

// --- 弹窗内商品操作逻辑 (复用 AddPackage) ---
function updateCount(index: number, delta: number) {
	// TODO 赠送商品数量
  formData.giftCommodity[index].salesNum = Number(formData.giftCommodity[index].salesNum) + delta
  if (formData.giftCommodity[index].salesNum < 0) {
    formData.giftCommodity[index].salesNum = 0
  }
}

function removeProduct(index: number) {
	// TODO 删除赠送商品
	const arr = formData.giftCommodity.find((item: addCommodityT) => item.id !== goodsList.value[index].id);
	Object.assign(formData.giftCommodity, arr || [])
}

function openProductSelector() {
	// TODO  模拟添加商品
  uni.showToast({title:'开发中', icon:'none'});
  return
	selectGoodsVisible.value = true
}
/**获取商品列表*/
async function getShopList() {
	const goods: ApiResponse<addCommodityT[]> = await getCommodityListBySpecification(null, useAppStore().storeId)
	goodsList.value = goods.data?.map((item: addCommodityT) => {
		return {
			...item,
			text: item.name,
			value: String(item.id)
		}
	}) || [] as Goods[]
}
/**获取规则列表*/
const total = ref<number>(0)
const flag = ref(false)
const cuPages = ref<number>(0)
const current = ref<number>(-1)
async function getRechargeDataList(pages:number | undefined = undefined) {
	try {
    if (pages !== undefined) {
      requestForm.value.page = pages;
      ruleList.value = []
    }
    if (total.value > 0 && ruleList.value.length >= total.value && !pages || current.value === cuPages.value) return uni.showToast({
      title: '没有更多了',
      icon: 'none'
    })
    if (flag.value) return
    flag.value = true
    uni.showLoading({
      title:'加载中'
    })
    const res: ApiResponse<RechargeResponse> = await getList({
      ...requestForm.value,
      page:requestForm.value.page,
      size: requestForm.value.size,
    });
    if (res.data?.records){
      ruleList.value.push(...res.data?.records)
    }
    total.value = res.data?.total || 0
    requestForm.value.page++
    cuPages.value = res.data?.pages || 0
    current.value = res.data?.current || 0
	} catch (err: any) {
		uni.showToast({
			title: err.msg || '获取数据失败',
		})
	}finally {
    uni.hideLoading()
    flag.value = false
  }
}
function handleSelectChange(e: string) {
	let id: number = Number(e)
	const goods = goodsList.value.find((item: addCommodityT) => item.id === id);
  if (goods){
    if (!formData.giftCommodity.includes(goods)){
      formData.giftCommodity.push(goods)
    }
  }
}
// 添加对应的方法
function handleScroll(e: any) {
  console.log('滚动事件触发:', e.detail)
  // 如果需要监听滚动位置
  const { scrollTop, scrollHeight } = e.detail
  console.log('滚动位置:', scrollTop)
}

onShow(async () => {
	await getShopList();
	await getRechargeDataList()
})
</script>

<template>
	<view>
		<Navbar title="充值规则" :back="true" />
		<view class="yellowBg" />

		<view class="page-wrapper">
			<view class="content">
				<view class="notice-card">
					<view class="notice-header">
						<view class="highlighter" />
						<text class="title">温馨提示</text>
					</view>
					<view class="notice-text">
						此处仅设置<text class="bold">门店自己</text>的充值规则，无法跨门店使用
					</view>
				</view>

				<template v-if="ruleList.length > 0">
					<view class="main">
						<scroll-view class="rule-list" :scroll-y="true"
                         :scroll-top="0" @scrolltolower="getRechargeDataList()" :lower-threshol="50" @scroll="handleScroll">
							<view v-for="(item, index) in ruleList" :key="index" class="rule-card">
								<view class="status-badge">上架</view>

								<view class="card-header">
									<view class="price-section">
										<image class="icon"
											src="https://img.js.design/assets/img/690d5f4737bf0cc7b9d122c1.png#fcccc62941077eec3a590ed118a3a7cc"
											mode="aspectFit" />
										<text class="label">支付</text>
										<view class="price-wrap">
											<text class="symbol">¥</text>
											<text class="int-val">{{ getPriceParts(item.rechargeAmount).int }}</text>
											<text class="dec-val">.{{ getPriceParts(item.rechargeAmount).dec }}</text>
										</view>
									</view>

									<view class="price-section ml-20">
										<image class="icon"
											src="https://img.js.design/assets/img/690d5fa1b5e8b987e5e39ec1.png#1dd3b1548e1ec08b2248d5f61367826b"
											mode="aspectFit" />
										<text class="label">赠送</text>
										<view class="price-wrap">
											<text class="symbol">¥</text>
											<text class="int-val">{{ getPriceParts(item.giftAmount).int }}</text>
											<text class="dec-val">.{{ getPriceParts(item.giftAmount).dec }}</text>
										</view>
									</view>
								</view>

								<view class="divider" />

								<view class="card-content">
									<template v-if="item.giftCommodity && item.giftCommodity.length > 0">
										<view v-for="(prod, pIndex) in item.giftCommodity" :key="pIndex" class="item-row">
											<view class="tag tag-self">
                        自选
											</view>
											<text class="item-name">{{ prod.name }}</text>
										</view>
									</template>
									<template v-else>
										<view class="item-row">
											<text class="item-name">未选择商品</text>
										</view>
									</template>
								</view>

								<view class="card-bottom">
									<view class="action-btn edit" @click="handleEdit(item)" />
									<view class="action-btn delete" @click="handleDelete(item)" />
								</view>
							</view>
						</scroll-view>
					</view>
				</template>

				<view v-else class="empty-wrap">
					<EmptyState text="暂无充值规则~" />
				</view>

				<view class="add-btn-wrap">
					<view class="add-btn" @click="openAddModal">新增规则</view>
				</view>
			</view>
		</view>

		<ActionPopup v-model:visible="modalVisible" title="保存充值规则" confirm-text="保存" @confirm="handleSaveRule">
			<view class="form-content">
				<view class="rule-basic-card">
					<view class="form-group">
						<view class="label-row">支付</view>
						<view class="input-box suffix-box">
							<input v-model="formData.rechargeAmount" type="digit" placeholder="请输入"
								placeholder-class="input-placeholder">
							<text class="suffix">元</text>
						</view>
					</view>

					<view class="form-group last-no-margin">
						<view class="label-row">赠送</view>
						<view class="input-box suffix-box">
							<input v-model="formData.giftAmount" type="digit" placeholder="请输入" placeholder-class="input-placeholder">
							<text class="suffix">元</text>
						</view>
					</view>
				</view>

				<view class="product-card-internal">
					<view class="prod-header">
						<view class="left">
							<text class="main-title">套餐商品</text>
							<text class="sub-info">
								共{{ formData.giftCommodity.length }}件 <text class="total-price">
									¥{{ totalPrice }}
								</text>
							</text>
						</view>
						<view class="add-prod-btn" @click="openProductSelector">新增</view>
					</view>

					<view class="selected-prod-list">
						<view v-for="(item, index) in formData.giftCommodity" :key="index" class="prod-item">
							<view class="del-icon" @click="removeProduct(index)" />
							<image class="prod-img" :src="item.imgUri[0]" mode="aspectFill" />
							<view class="prod-content">
								<view class="prod-name">{{ item.name }}</view>
								<template v-if="item.specificationGroups.length > 0">
									<view class="prod-spec" v-for="spec in item.specificationGroups" :key="spec.id">{{ spec.name }}</view>
								</template>
								<view class="price-stepper-row">
									<view class="price-wrap">
										<text class="symbol">¥</text>
										<text class="int-val">{{ item.originalPrice }}</text>
										<!--										<text class="dec-val">.{{ item.priceDec }}</text>-->
									</view>
									<view class="stepper-box">
										<view class="step-btn minus" @click="updateCount(index, -1)">－</view>
										<text class="count-val">{{ item.salesNum }}</text>
										<view class="step-btn plus" @click="updateCount(index, 1)">＋</view>
									</view>
								</view>
							</view>
						</view>
					</view>
					<uni-data-select class="fake-select-box" :localdata="goodsList" v-show="selectGoodsVisible"
						placeholder="请选择商品" @change="handleSelectChange">
					</uni-data-select>
				</view>
			</view>
		</ActionPopup>

		<UpWindow v-model:show="showDeleteConfirm" title="温馨提示" content="确定删除该规则吗？"
			@confirm="confirmDelete(deleteTarget)" />
	</view>
</template>

<style lang="scss">
page {
	background: rgba(245, 245, 245, 1);
}
</style>

<style lang="scss" scoped>
// 变量定义
$price-red: rgba(252, 72, 72, 1);

.yellowBg {
	height: 44px;
	opacity: 1;
	background: $uni-color-yellow;
}

.page-wrapper {
	background-color: transparent;
	box-sizing: border-box;
	padding: 12px;
	padding-bottom: calc(env(safe-area-inset-bottom) + 80px);
	position: relative;
	z-index: 2;
	display: flex;
	flex-direction: column;

	.content {
		margin-top: -50px;

		/* 1. 温馨提示卡片 */
		.notice-card {
			height: 79px;
			border-radius: 8px;
			background: $uni-color-bg-write;
			display: flex;
			flex-direction: column;
			justify-content: center;
			padding-left: 20px;
			box-sizing: border-box;
			margin-bottom: 12px;

			.notice-header {
				position: relative;
				width: fit-content;
				margin-bottom: 8px;

				.highlighter {
					position: absolute;
					bottom: 2px;
					left: 0;
					width: 71px;
					height: 14px;
					border-radius: 20px;
					background: linear-gradient(0deg, rgba(255, 210, 218, 0) 0%, rgba(252, 240, 129, 1) 50%, rgba(255, 235, 59, 1) 100%);
					z-index: 1;
				}

				.title {
					position: relative;
					z-index: 2;
					font-size: 18px;
					font-weight: 700;
					color: $uni-color-black;
					line-height: 1;
				}
			}

			.notice-text {
				font-size: 14px;
				font-weight: 400;
				color: $uni-color-black;

				.bold {
					font-weight: 700;
				}
			}
		}

		/* 空状态容器 */
		.empty-wrap {
			min-height: 300px;
			display: flex;
			align-items: center;
			justify-content: center;
		}

		/* 2. 规则列表区 */
		.main {
      height: calc(100% - 79px);
			.rule-list {
        height: 500px;
				.rule-card {
					position: relative;
					margin-bottom: 12px;
					background: $uni-color-bg-write;
					border-radius: 8px;
					padding: 13px;
					box-sizing: border-box;
					overflow: hidden; // 配合右上角圆角

					// 右上角上架标签
					.status-badge {
						position: absolute;
						top: 0;
						right: 0;
						width: 70px;
						height: 24px;
						line-height: 24px;
						text-align: center;
						background: rgba(175, 224, 92, 1);
						border-radius: 0px 8px 0px 8px;
						font-size: 14px;
						color: #333; // 假设文字颜色
						z-index: 2;
					}

					// 卡片头部 (支付/赠送)
					.card-header {
						display: flex;
						align-items: center;
						margin-top: 5px; // 给上架标签让一点位置视觉上

						.price-section {
							display: flex;
							align-items: center;

							&.ml-20 {
								margin-left: 20px;
							}

							.icon {
								width: 18px;
								height: 18px;
								margin-right: 6px;
							}

							.label {
								font-size: 16px;
								font-weight: 700;
								color: #333;
								margin-right: 6px;
							}

							.price-wrap {
								display: flex;
								align-items: baseline;
								color: $price-red;
								font-weight: 700;

								.symbol {
									font-size: 10px;
									margin-right: 1px;
								}

								.int-val {
									font-size: 16px;
								}

								.dec-val {
									font-size: 10px;
								}
							}
						}
					}

					// 分割线
					.divider {
						width: 100%;
						height: 1px;
						background: rgba(204, 204, 204, 1);
						margin-top: 11px;
						margin-bottom: 11px;
					}

					// 内容列表
					.card-content {
						.item-row {
							display: flex;
							align-items: flex-start;
							margin-bottom: 8px;

							.tag {
								width: 26px;
								height: 14px;
								border-radius: 4px;
								font-size: 9px;
								color: $uni-color-black;
								display: flex;
								align-items: center;
								justify-content: center;
								margin-right: 8px;
								margin-top: 2px;
								flex-shrink: 0;
								background: rgba(165, 214, 63, 1);
							}

							.item-name {
								font-size: 12px;
								color: $uni-color-black;
								line-height: 16px;
								flex: 1;
							}
						}
					}

					// 底部按钮
					.card-bottom {
						display: flex;
						justify-content: flex-end;
						margin-top: 5px;

						.action-btn {
							width: 16px;
							height: 16px;
							background-size: contain;
							background-repeat: no-repeat;
							margin-left: 16px;

							&.edit {
								background-image: url('https://img.js.design/assets/img/68fadeafcbf9ed22719d19bc.png#591d61af1694caf314d10798b6134fd4');
							}

							&.delete {
								background-image: url('https://img.js.design/assets/img/68ea2748c3a1ea0264725e8d.png#3d5393651c1828cbe3713b462d3da930');
							}
						}
					}
				}
			}
		}

		// 底部固定按钮
		.add-btn-wrap {
			position: fixed;
			bottom: 0;
			left: 0;
			right: 0;
			padding: 10px 0 calc(env(safe-area-inset-bottom) + 10px) 0;
			background: #fff;
			z-index: 10;
			display: flex;
			justify-content: center;

			.add-btn {
				width: 200px;
				height: 43px;
				line-height: 43px;
				text-align: center;
				background: linear-gradient(0deg, rgba(255, 242, 128, 1) 0%, rgba(255, 230, 0, 1) 100%);
				border-radius: 8px;
				font-size: 16px;
				font-weight: 500;
				color: $uni-color-black;
			}
		}
	}
}

// --- 弹窗内部样式 ---
.form-content {
	padding: 10px 0;

	/* 新增：支付与赠送的卡片容器 */
	.rule-basic-card {
		background: rgba(255, 255, 255, 1);
		border-radius: 8px;
		padding: 10px 16px;
		margin-bottom: 12px; // 与下方商品卡片隔开

		.form-group {
			margin-bottom: 16px;

			// 最后一个去边距
			&.last-no-margin {
				margin-bottom: 0;
			}

			.label-row {
				font-size: 14px;
				font-weight: 700;
				color: $uni-color-black;
				margin-bottom: 8px;
				padding-left: 4px;
			}

			.input-box {
				width: 100%;
				height: 40px;
				background: #F5F5F5;
				border-radius: 8px;
				padding: 0 10px;
				display: flex;
				align-items: center;
				box-sizing: border-box;

				input {
					width: 100%;
					font-size: 14px;
					color: #333;
				}

				&.suffix-box {
					justify-content: space-between;

					.suffix {
						color: $uni-color-black;
						font-size: 14px;
					}
				}
			}
		}
	}

	/* 内部套餐商品卡片样式复用 */
	.product-card-internal {
		background: #FFFFFF;
		border-radius: 8px;
		padding: 10px;
		box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);

		.prod-header {
			height: 40px;
			display: flex;
			align-items: center;
			justify-content: space-between;
			border-bottom: 1px solid #E5E5E5;
			margin-bottom: 10px;

			.left {
				.main-title {
					font-size: 16px;
					font-weight: 700;
					color: $uni-color-black;
					margin-right: 8px;
				}

				.sub-info {
					font-size: 14px;
					color: $uni-color-black;
				}

				.total-price {
					color: #EE0A24;
					font-weight: 700;
				}
			}

			.add-prod-btn {
				width: 60px;
				height: 28px;
				line-height: 28px;
				text-align: center;
				background: linear-gradient(0deg, rgba(255, 242, 128, 1) 0%, rgba(255, 230, 0, 1) 100%);
				border-radius: 6px;
				font-size: 12px;
				color: $uni-color-black;
			}
		}

		.selected-prod-list {
			.prod-item {
				position: relative;
				background: #fff;
				padding: 4px 0;
				margin-bottom: 10px;
				display: flex;

				.del-icon {
					position: absolute;
					top: 0;
					right: 0;
					width: 16px;
					height: 16px;
					background: url('https://img.js.design/assets/img/68ea2748c3a1ea0264725e8d.png#3d5393651c1828cbe3713b462d3da930') no-repeat center;
					background-size: contain;
					z-index: 1;
				}

				.prod-img {
					width: 60px;
					height: 60px;
					border-radius: 4px;
					margin-right: 10px;
					flex-shrink: 0;
				}

				.prod-content {
					flex: 1;
					display: flex;
					flex-direction: column;
					justify-content: space-between;

					.prod-name {
						font-size: 14px;
						color: #323232;
						padding-right: 15px;
					}

					.prod-spec {
						width: 36px;
						height: 15px;
						line-height: 15px;
						text-align: center;
						background: #808080;
						border-radius: 4px;
						font-size: 10px;
						color: #fff;
					}

					.price-stepper-row {
						display: flex;
						justify-content: space-between;
						align-items: flex-end;

						.price-wrap {
							color: #FC4848;

							.symbol {
								font-size: 10px;
							}

							.int-val {
								font-size: 16px;
							}

							.dec-val {
								font-size: 10px;
							}
						}

						.stepper-box {
							display: flex;
							align-items: center;

							.step-btn {
								width: 24px;
								height: 24px;
								display: flex;
								align-items: center;
								justify-content: center;
								font-size: 16px;
								border-radius: 4px;

								&.minus {
									background: #EEE;
									color: #333;
								}

								&.plus {
									background: #FFEB3B;
									color: #333;
								}
							}

							.count-val {
								margin: 0 8px;
								font-size: 16px;
								min-width: 20px;
								text-align: center;
							}
						}
					}
				}
			}
		}

		.fake-select-box {
			height: 39px;
			background: #F5F5F5;
			border-radius: 8px;
			padding: 0 10px;
			display: flex;
			align-items: center;
			justify-content: space-between;
			color: #999;
			font-size: 14px;

			.arrow-down {
				width: 12px;
				height: 12px;
				transform: rotate(90deg);
			}
		}
	}
}

::v-deep .input-placeholder {
	font-size: 14px;
	color: #999;
}
</style>