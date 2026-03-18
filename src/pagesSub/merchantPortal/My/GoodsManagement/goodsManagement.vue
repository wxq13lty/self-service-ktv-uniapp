<script setup lang="ts">
import type { addCommodityT, Classification } from '@/api/types/commodity'
import { onMounted, reactive, ref } from 'vue'
import {
	addCommodityCategory,
	deleteCommodity,
	deleteCommodityCategory,
	getCommodityCategoryList,
	getCommodityListBySpecification,
	updateCommodityCategory
} from '@/api/commodity'
import EmptyState from '@/components/emptyState/emptyState.vue'
import ActionPopup from '@/components/merchantPortalWindow/ActionPopup.vue'
import Navbar from '@/components/navbar/navbar.vue'
import UpWindow from '@/components/upWindow/upWindow.vue'
import { useAppStore } from '@/stores/app'
import {onShow} from "@dcloudio/uni-app";
import {isArray} from "@vue/shared";

const useApp = useAppStore()
// --- 数据状态 ---
const showDropdown = ref(false)
const showCategoryPopup = ref(false)
const showEditPopup = ref(false)
const isEditMode = ref(false)
const currentFilterName = ref('全部分类')

// --- 确认弹窗相关状态 ---
const showConfirm = ref(false)
const confirmContent = ref('')
// 用于存储当前正在进行的操作类型和数据
let currentActionType = '' // 'deleteGoods' | 'deleteCategory' | 'toggleStatus'
let tempActionData: any = null

// 表单数据
const form = reactive<{id:number|null;name:string;sort:number}>({
	id: null,
	name: '',
	sort: 0
})

// 模拟分类数据
const categoryList = ref<Classification[]>([])

// 模拟商品数据
const productList = ref<addCommodityT[]>([])
// 分类id
const bindId = ref<number|null>(null)
// --- 方法 ---
// 获取分类列表
function getCategoryList() {
	if (!useApp.merchantStoreId) {
		uni.showToast({
			title: '请先登录！',
			icon: 'none'
		})
		return
	}
	getCommodityCategoryList(useApp.merchantStoreId).then((res) => {
		categoryList.value = res.data || []
	}).catch((err) => {
		categoryList.value = []
		console.log('获取分类列表失败:', err)
	})
}
// 切换下拉框
function toggleDropdown() {
	showDropdown.value = !showDropdown.value
}

// 选择筛选项
function selectFilter(item: any) {
	if (item){
    currentFilterName.value = item.name
    showDropdown.value = false
    bindId.value = item.id
  }else {
    currentFilterName.value = '全部分类'
    bindId.value = null
  }
	getCommodityList()
}

// --- 1. 触发删除商品弹窗 ---
function triggerDeleteGoods(item: any) {
	currentActionType = 'deleteGoods'
	tempActionData = item
	confirmContent.value = '您是否确定操作：删除商品？'
	showConfirm.value = true
}

// --- 2. 触发删除分类弹窗 ---
function triggerDeleteCategory(index: number) {
	currentActionType = 'deleteCategory'
	tempActionData = index
	confirmContent.value = '您是否确定操作：删除分类？'
	showConfirm.value = true
}

// --- 3. 触发上下架弹窗 ---
function triggerToggleStatus(item: any) {
	currentActionType = 'toggleStatus'
	tempActionData = item
	confirmContent.value = '您是否确定操作：调整商品上架/下架？'
	showConfirm.value = true
}

// --- 统一处理确认逻辑 ---
function onConfirmAction() {
	if (currentActionType === 'deleteGoods') {
		// 执行删除商品逻辑
		const id = tempActionData.id
		deleteGoods(id)
	}
	else if (currentActionType === 'deleteCategory') {
		// 执行删除分类逻辑
		const data = categoryList.value[tempActionData]
		uni.showLoading({
			title: '正在删除...'
		})
		if (data && data.id && useApp.merchantStoreId) {
			deleteCommodityCategory(data.id, useApp.merchantStoreId).then(() => {
				uni.showToast({
					title: '删除成功'
				})
				getCategoryList()
			}).catch(() => {
				uni.showToast({
					title: '删除失败'
				})
			}).finally(() => {
				uni.hideLoading()
			})
		}
	}
	else if (currentActionType === 'toggleStatus') {
		// 执行上下架切换逻辑
		const item = tempActionData
		item.isOnShelf = !item.isOnShelf
		console.log('确认切换状态', item.id, item.isOnShelf)
	}

	// 关闭弹窗并重置
	showConfirm.value = false
	tempActionData = null
	currentActionType = ''
}

// 打开分类管理
function openCategoryManager() {
	showCategoryPopup.value = true
	showDropdown.value = false
}
// 新增商品
function goAddGoods(id: number | undefined = undefined) {
  if (id !== undefined){
    uni.navigateTo({
      url: `/pagesSub/merchantPortal/My/AddGoods/addGoods?id=${id}`
    })
  }else {
    uni.navigateTo({
      url: "/pagesSub/merchantPortal/My/AddGoods/addGoods"
    })
  }

}

// 打开新增分类
function openAddCategory() {
	showCategoryPopup.value = false
	isEditMode.value = false
	form.name = ''
	form.sort = 1
	showEditPopup.value = true
}

// 打开编辑分类
function openEditCategory(item: any) {
	isEditMode.value = true
	form.id = item.id
	form.name = item.name
	form.sort = item.sort
	showEditPopup.value = true
}

function getCommodityList() {
	getCommodityListBySpecification(bindId.value,useApp.storeId).then((res) => {
		productList.value = res.data || []
	})
}

// 保存分类
async function saveCategory() {
	if (!useApp.merchantStoreId) {
		uni.showToast({
			title: '请先登录！',
			icon: 'none'
		})
		return
	}
	if (!form.name) {
		uni.showToast({
			title: '请输入分类名称',
			icon: 'none'
		})
		return
	}
	const goodCategory: Classification = {
		name: form.name,
		sort: Number(form.sort) || 1,
		storeId: useApp.merchantStoreId,
    id:form.id
	}
	uni.showLoading({
		title: '保存中...'
	})
	if (isEditMode.value && goodCategory.id) {
		await updateCommodityCategory(goodCategory).then(() => {
			uni.showToast({
				title: '修改成功',
				icon: 'none'
			})
		}).catch((err) => {
			console.log('修改失败:', err)
			uni.showToast({
				title: err.msg || '修改失败',
				icon: 'none'
			})
		})
	} else {
		await addCommodityCategory(goodCategory).then(() => {
			uni.showToast({
				title: '添加成功',
				icon: 'none'
			})
		}).catch((err) => {
			uni.showToast({
				title: err.msg || '添加失败',
				icon: 'none'
			})
			console.log('添加失败:', err)
		})
	}
  getCategoryList()
  uni.hideLoading()
  showEditPopup.value = false
}

// 获取库存
function getInventory(item: addCommodityT) {
	let inventory = 0
	if (item.specificationGroups.length > 0) {
		for (let i = 0; i < item.specificationGroups.length; i++) {
			const group = item.specificationGroups[i]
			if (group.specifications.length < 1) {
				return item.inventory || 0
			}
			for (let j = 0; j < group.specifications.length; j++) {
				const spec = group.specifications[j]
				inventory = inventory + (spec.inventory || 0)
			}
		}
	}
	return inventory
}
function deleteGoods(id: number) {
	uni.showLoading({
		title: '正在删除...'
	})
	deleteCommodity(id).then(() => {
		uni.showToast({
			title: '删除成功'
		})
		getCommodityList()
	}).catch(() => {
		uni.showToast({
			title: '删除失败'
		})
	}).finally(() => {
		uni.hideLoading()
	})
}
function getImage(item: any){
	if (item && isArray(item) && item.length > 0){
		return item[0]
	}else {
		return ''
	}
}
onShow(() => {
	getCategoryList()
	getCommodityList()
})
</script>

<template>
	<view>
		<Navbar title="商品管理" :back="true" />

		<view class="yellowBg">
			<view class="control-bar">
				<view class="control-item btn" @click="openCategoryManager">
					商品分类管理
					<image class="icon-help"
						src="https://img.js.design/assets/img/68f9d65537bf0cc7b9a0dfa8.png#48ac2aa871c1b3a3c005a6a6ceca2a78"
						mode="scaleToFill" />
				</view>
				<view class="control-item btn" @click="goAddGoods(undefined)">新增商品</view>

				<view class="control-item dropdown" @click.stop="toggleDropdown">
					<text>{{ currentFilterName }}</text>
					<view class="arrow" :class="{ up: showDropdown }" />

					<view v-if="showDropdown" class="dropdown-list" @click.stop>
						<view v-if="categoryList.length === 0" class="dropdown-empty">
							<EmptyState text="暂无分类" image-url="null" />
						</view>
						<view v-else class="list-wrap">
              <view @click="selectFilter(null)" class="list-item">全部</view>
							<view v-for="(item, index) in categoryList" :key="index" class="list-item" @click="selectFilter(item)">
								{{ item.name }}
							</view>

						</view>
					</view>
				</view>
			</view>
		</view>

		<view class="page-wrapper">
			<view class="content-area">
				<view v-if="productList.length === 0" class="main-empty">
					<EmptyState text="暂无商品" />
				</view>

				<view v-else class="goods-list">
					<view v-for="(item) in productList" :key="item.id" class="goods-card">
						<view class="card-left" @click.stop="triggerToggleStatus(item)">
							<image class="goods-img" :src="getImage(item.imgUri)" mode="aspectFill" />
							<view class="status-bar" :class="item ? 'status-on' : 'status-off'">
								{{ item.state === 1 ? '上架' : '下架' }}
							</view>
						</view>

						<view class="card-right">
							<view class="row-top">
								<view class="title-wrap">
									<text class="goods-title">{{ item.name }}</text>
									<view class="tags">
										<text v-if="item.balancePay === 1" class="tag tag-yu">余</text>
										<text v-if="item.memberDiscount === 1" class="tag tag-zhe">折</text>
										<text v-if="item.scoreCommodity === 1" class="tag tag-ji">积</text>
									</view>
								</view>
								<view class="delete-icon" @click.stop="triggerDeleteGoods(item)" />
							</view>

							<view class="row-specs">
								<template v-for="(spec, sIndex) in item.specificationGroups" :key="sIndex">
									<template v-if="spec.specifications.length > 1">
										<view v-for="it in spec.specifications" :key="item.id" class="spec-tag">
											{{ it.name.split('"') ? it.name.split('"')[1] : it.name }}
										</view>
									</template>
									<template v-else>
										<view class="spec-tag"> {{ spec.name }}</view>
									</template>
								</template>
							</view>

							<view class="row-bottom">
								<view class="price-data">
									<text class="price">¥{{ item.originalPrice }}</text>
									<text class="meta">销量 {{ item.salesNum || 0 }}</text>
									<text class="meta inventory" :class="{ 'low-stock': item.inventory < 10 }">
										库存
										{{ getInventory(item) }}
									</text>
								</view>
								<view class="manage-btn" @click="goAddGoods(item.id)">管理</view>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>

		<ActionPopup v-model:visible="showCategoryPopup" title="分类管理" :show-footer="false">
			<view class="popup-inner-list">
				<view v-if="categoryList.length === 0" class="popup-empty">
					<EmptyState text="暂无分类" />
				</view>
				<view v-else class="cate-list">
					<view v-for="(cate, index) in categoryList" :key="cate.id" class="cate-item">
						<text class="cate-name">{{ cate.name }}</text>
						<view class="cate-actions">
							<view class="act-btn edit" @click="openEditCategory(cate)">
								修改
								<image class="iconfont-edit" src="@/static/image/merchantPortal/venues/edit.png" />
							</view>
							<view class="line">|</view>
							<view class="act-btn del" @click="triggerDeleteCategory(index)">
								删除
								<image class="iconfont-del" src="@/static/image/de.png" />
							</view>
						</view>
					</view>
				</view>
				<view class="add-cate-btn" @click="openAddCategory">新增</view>
			</view>
		</ActionPopup>

		<ActionPopup v-model:visible="showEditPopup" :title="isEditMode ? '编辑分类' : '新增分类'" confirm-text="保存"
			cancel-text="取消" @confirm="saveCategory">
			<view class="form-wrap">
				<view class="form-item">
					<text class="label">名称</text>
					<input v-model="form.name" class="input" placeholder="请输入名称" placeholder-class="ph-style">
				</view>
				<view class="form-item">
					<text class="label">排序</text>
					<input v-model="form.sort" class="input" type="number" placeholder="请输入" placeholder-class="ph-style">
				</view>
			</view>
		</ActionPopup>

		<UpWindow v-model:show="showConfirm" title="温馨提示" :content="confirmContent" @confirm="onConfirmAction" />
	</view>
</template>

<style lang="scss">
page {
	background: rgba(245, 245, 245, 1);
}
</style>

<style lang="scss" scoped>
.yellowBg {
	box-sizing: border-box;
	padding: 12px;
	background: $uni-color-yellow;
	width: 100%;
	z-index: 1;

	.control-bar {
		display: flex;
		justify-content: space-between;
		position: relative;

		.control-item {
			height: 32px;
			line-height: 32px;
			background: rgba(245, 245, 245, 1);
			border-radius: 8px;
			font-size: 14px;
			color: $uni-color-text-black;
			padding: 0 10px;
			display: flex;
			align-items: center;
			justify-content: center;

			.icon-help {
				width: 12px;
				height: 12px;
				margin-left: 4px;
			}

			&.dropdown {
				min-width: 80px;
				justify-content: space-between;
				position: relative;

				.arrow {
					width: 0;
					height: 0;
					border-left: 4px solid transparent;
					border-right: 4px solid transparent;
					border-top: 5px solid #666;
					margin-left: 6px;
					transition: transform 0.2s;

					&.up {
						transform: rotate(180deg);
					}
				}

				.dropdown-list {
					position: absolute;
					top: 36px;
					right: 0;
					width: 120px;
					background: #fff;
					border-radius: 4px;
					box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
					z-index: 99;
					overflow: hidden;

					.dropdown-empty {
						height: 100px;
					}

					.list-wrap {
						max-height: 200px;
						overflow-y: auto;

						.list-item {
							padding: 8px 12px;
							font-size: 14px;
							color: $uni-color-black;
							border-bottom: 1px solid #f5f5f5;

							&:active {
								background: #fafafa;
							}

							&:last-child {
								border-bottom: none;
							}
						}
					}
				}
			}
		}
	}
}

.page-wrapper {
	padding: 12px;
	padding-bottom: calc(env(safe-area-inset-bottom) + 20px);
	position: relative;
	z-index: 2;

	.content-area {
		margin-top: 20px;

		.main-empty {
			height: 300px;
		}
	}

	.goods-card {
		height: 105px;
		background: rgba(255, 255, 255, 1);
		border-radius: 8px;
		padding: 10px;
		margin-bottom: 10px;
		display: flex;
		box-sizing: border-box;

		.card-left {
			width: 80px;
			height: 80px;
			flex-shrink: 0;
			position: relative;
			margin-right: 10px;

			.goods-img {
				width: 80px;
				height: 80px;
				border-radius: 4px;
				background-color: #eee;
			}

			.status-bar {
				position: absolute;
				bottom: 0;
				left: 0;
				width: 80px;
				height: 19px;
				line-height: 19px;
				text-align: center;
				border-radius: 0px 0px 4px 4px;
				font-size: 14px;
				color: rgba(56, 56, 56, 0.67);

				&.status-off {
					background: rgba(229, 229, 229, 1);
				}

				&.status-on {
					background: rgba(165, 214, 63, 1);
					color: #fff;
				}
			}
		}

		.card-right {
			flex: 1;
			display: flex;
			flex-direction: column;
			justify-content: space-between;
			overflow: hidden;

			.row-top {
				display: flex;
				justify-content: space-between;
				align-items: flex-start;

				.title-wrap {
					flex: 1;
					display: flex;
					align-items: center;
					flex-wrap: wrap;

					.goods-title {
						font-size: 14px;
						color: $uni-color-text-black;
						margin-right: 6px;
						overflow: hidden;
						text-overflow: ellipsis;
						white-space: nowrap;
						max-width: 140px;
					}

					.tags {
						display: flex;

						.tag {
							width: 18px;
							height: 18px;
							text-align: center;
							font-size: 12px;
							color: #fff;
							border-radius: 50%;
							margin-right: 4px;
							font-weight: 400;

							&.tag-yu {
								background: rgba(255, 193, 7, 1);
							}

							&.tag-zhe {
								background: rgba(61, 202, 220, 1);
							}

							&.tag-ji {
								background: rgba(195, 161, 247, 1);
							}
						}
					}
				}

				.delete-icon {
					width: 16px;
					height: 16px;
					background-image: url('https://img.js.design/assets/img/68ea2748c3a1ea0264725e8d.png#3d5393651c1828cbe3713b462d3da930');
					background-size: cover;
					margin-left: 8px;
				}
			}

			.row-specs {
				display: flex;
				flex-wrap: wrap;
				margin-top: 4px;

				.spec-tag {
					padding: 0 6px;
					height: 13px;
					line-height: 13px;
					background: $uni-color-midulle-gray;
					border-radius: 4px;
					font-size: 8px;
					color: rgba(255, 255, 255, 1);
					margin-right: 8px;
					margin-bottom: 4px;
					white-space: nowrap;
				}
			}

			.row-bottom {
				display: flex;
				justify-content: space-between;
				align-items: flex-end;

				.price-data {
					font-size: 12px;

					.price {
						color: $uni-color-red;
						font-size: 14px;
						margin-right: 8px;
						font-weight: bold;
					}

					.meta {
						color: $uni-color-midulle-gray;
						margin-right: 8px;
						font-size: 10px;

						&.inventory.low-stock {
							color: $uni-color-red;
						}
					}
				}

				.manage-btn {
					width: 53px;
					height: 22px;
					line-height: 22px;
					text-align: center;
					background: rgba(255, 235, 59, 1);
					border-radius: 47px;
					font-size: 12px;
					color: $uni-color-text-black;
				}
			}
		}
	}
}

.popup-inner-list {
	padding: 10px;
	background: rgba(255, 255, 255, 1);
	border-radius: 8px;

	.popup-empty {
		min-height: 150px;
	}

	.cate-list {
		margin-bottom: 20px;

		.cate-item {
			display: flex;
			justify-content: space-between;
			align-items: center;
			height: 44px;
			background: #F8F8F8;
			border-radius: 8px;
			margin-bottom: 10px;
			padding: 0 12px;

			.cate-name {
				font-size: 14px;
				font-weight: bold;
				color: $uni-color-black;
			}

			.cate-actions {
				display: flex;
				align-items: center;
				font-size: 12px;
				color: #666;

				.line {
					margin: 0 8px;
					color: #ddd;
				}

				.act-btn {
					display: flex;
					align-items: center;

					.iconfont-edit,
					.iconfont-del {
						margin-left: 4px;
						width: 15px;
						height: 15px;
					}
				}
			}
		}
	}

	.add-cate-btn {
		width: 100%;
		height: 40px;
		line-height: 40px;
		text-align: center;
		background: $uni-color-yellow;
		border-radius: 20px;
		font-size: 15px;
		font-weight: bold;
		color: $uni-color-black;
		box-shadow: 0 2px 6px rgba(253, 241, 0, 0.3);
	}
}

.form-wrap {
	padding: 10px;
	background: rgba(255, 255, 255, 1);
	border-radius: 8px;

	.form-item {
		margin-bottom: 16px;

		.label {
			font-size: 14px;
			font-weight: bold;
			color: $uni-color-black;
			display: block;
			margin-bottom: 8px;
		}

		.input {
			height: 40px;
			background: #F5F5F5;
			border-radius: 8px;
			padding: 0 12px;
			font-size: 14px;
		}

		.ph-style {
			color: $uni-color-light-gray;
		}
	}
}
</style>