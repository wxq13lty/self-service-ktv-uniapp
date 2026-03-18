<script lang="ts" setup>
import type { addCommodityT } from '@/api/types/commodity'
import { onMounted, ref } from 'vue'
import { getCommodityListBySpecification } from '@/api/commodity'
import EmptyState from '@/components/emptyState/emptyState.vue'
import Navbar from '@/components/navbar/navbar.vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

const searchValue = ref('')
const productList = ref<addCommodityT[]>([])
const filteredProductList = ref<addCommodityT[]>([])
function search() {
	if (searchValue.value) {
		filteredProductList.value = productList.value.filter(item => item.name.includes(searchValue.value))
	} else {
		filteredProductList.value = productList.value
	}
}
function resetSearch() {
	searchValue.value = ''
	filteredProductList.value = productList.value
}
async function fetchGoodsList() {
	const res = await getCommodityListBySpecification(undefined, appStore.merchantStoreId!)
	productList.value = res.data || []
	filteredProductList.value = productList.value
}

function handleSelect(item: addCommodityT) {
	appStore.setSelectedGoods(item)
	uni.navigateBack()
}

onMounted(() => {
	fetchGoodsList()
})
</script>

<template>
	<view>
		<Navbar title="选择商品" :back="true" />

		<uni-search-bar v-model="searchValue" placeholder="搜索商品名称" :focus="true" @confirm="search" @cancel="resetSearch"
			@clear="resetSearch" />

		<view class="page-wrapper">
			<view class="content-area">
				<view v-if="filteredProductList.length === 0" class="main-empty">
					<EmptyState text="暂无商品" />
				</view>

				<view v-else class="goods-list">
					<view v-for="(item) in filteredProductList" :key="item.id" class="goods-card">
						<view class="card-left">
							<image class="goods-img" :src="item.imgUri" mode="aspectFill" />
							<view class="status-bar" :class="item.state === 1 ? 'status-on' : 'status-off'">
								{{ item.state === 1 ? '上架' : '下架' }}
							</view>
						</view>

						<view class="card-right">
							<view class="row-top">
								<view class="title-wrap">
									<text class="goods-title">{{ item.name }}</text>
								</view>
							</view>

							<view class="row-specs">
								<template v-for="specGroup in item.specificationGroups.filter(item => item.specifications.length > 0)"
									:key="specGroup.id">
									<view v-for="spec in specGroup.specifications" :key="spec.id" class="spec-tag">
										{{ spec.name }}
									</view>
								</template>
							</view>

							<view class="row-bottom">
								<view class="price-data">
									<text class="price">¥{{ item.originalPrice }}</text>
									<text class="meta">销量 {{ item.salesNum }}</text>
									<text class="meta inventory" :class="{ 'low-stock': item.inventory < 10 }">
										库存
										{{ item.inventory }}
									</text>
								</view>
								<view class="manage-btn" @click="handleSelect(item)">选择</view>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
.page-wrapper {
	padding: 12px;
	padding-bottom: calc(env(safe-area-inset-bottom) + 20px);
	position: relative;
	z-index: 2;

	.content-area {
		// margin-top: 20px;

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
</style>
