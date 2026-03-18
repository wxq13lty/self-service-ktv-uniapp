<script setup lang="ts">
import { ref } from 'vue'

defineProps({
	visible: {
		type: Boolean,
		default: false
	},
	// 自选商品数据结构
	selfSelectData: {
		type: Array,
		default: () => []
	},
	// 套餐商品数据结构
	packageData: {
		type: Object,
		default: () => ({})
	}
})

const emits = defineEmits(['update:visible', 'confirm'])

const currentTab = ref(0)

function close() {
	emits('update:visible', false)
}

function switchTab(index: number) {
	currentTab.value = index
}

function confirm() {
	// 这里可以将当前选中的数据传回父组件
	const selectedType = currentTab.value === 0 ? '自选' : '套餐'
	emits('confirm', selectedType)
	close()
}

// 简单的数量更新逻辑演示
function updateCount() {
	// 在实际项目中，最好通过 emit 事件让父组件修改数据，或者在这里直接修改 props (Vue不推荐直接改props，深拷贝或emit更好)
	// 这里为了演示 UI 反应，假设父组件传入的是响应式对象引用，直接修改可能生效，但在严格模式下应 emit
	// console.log('Update count', gIndex, iIndex, val)
}
</script>

<template>
	<!-- 商品弹窗 -->
	<view v-if="visible" class="popup-mask" @click="close">
		<view class="popup-content" @click.stop>
			<view class="popup-header">
				<text class="popup-title">{{ currentTab === 0 ? '自选商品' : '套餐商品' }}</text>
				<view class="close-icon" @click="close">×</view>
			</view>

			<view class="goods-select-area">
				<view class="tab-switch">
					<view class="tab-item" :class="{ active: currentTab === 0 }" @click="switchTab(0)">
						<text class="tab-title">自选商品</text>
						<text class="tab-sub">(两组商品任选一组)</text>
					</view>
					<view class="tab-item" :class="{ active: currentTab === 1 }" @click="switchTab(1)">
						<text class="tab-title">套餐商品</text>
					</view>
				</view>

				<scroll-view v-if="currentTab === 0" scroll-y class="goods-list-scroll">
					<view v-for="(group, gIndex) in selfSelectData" :key="gIndex" class="group-card">
						<view class="group-header">
							<text>{{ group.title }}</text>
							<view class="check-box" :class="{ checked: group.checked }">
								<view v-if="group.checked" class="css-check" />
							</view>
						</view>

						<view v-for="(item, iIndex) in group.items" :key="iIndex" class="goods-item"
							:class="{ simple: group.isSimple }">
							<view class="goods-row">
								<text class="goods-name">{{ item.name }}</text>
								<view class="stepper">
									<image class="step-icon" src="/static/image/merchantPortal/commencement/dec.png"
										@click="updateCount(gIndex, iIndex, -1)" />
									<text class="step-num">{{ item.count }}</text>
									<image class="step-icon" src="/static/image/merchantPortal/commencement/add.png"
										@click="updateCount(gIndex, iIndex, 1)" />
								</view>
							</view>
							<view v-if="item.tags && item.tags.length" class="tags-row">
								<view v-for="(tag, tIndex) in item.tags" :key="tIndex" class="tag" :class="{ active: tag.active }">
									{{ tag.text }}
								</view>
							</view>
						</view>
					</view>
				</scroll-view>

				<scroll-view v-else scroll-y class="goods-list-scroll">
					<view v-if="packageData" class="group-card">
						<view class="goods-row header-row">
							<text class="goods-title-bold">{{ packageData.title }}</text>
							<text class="goods-title-bold">{{ packageData.totalCount }}</text>
						</view>
						<view class="goods-list-plain">
							<view v-for="(pItem, pIndex) in packageData.items" :key="pIndex" class="plain-row">
								<text class="plain-name">{{ pItem.name }}</text>
								<text class="plain-price">{{ pItem.price }}</text>
							</view>
						</view>
					</view>
				</scroll-view>

				<view class="confirm-exchange-btn" @click="confirm">
					确定兑换
				</view>
			</view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
.popup-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.5);
	z-index: 999;
	display: flex;
	flex-direction: column;
	justify-content: flex-end;
}

.popup-content {
	height: 617px;
	border-radius: 10px 10px 0px 0px;
	background: linear-gradient(1deg, rgba(245, 245, 245, 1) 0%, rgba(255, 241, 0, 1) 100%);
	padding: 6px;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;

	.popup-header {
		height: 44px;
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0 10px;

		.popup-title {
			font-size: 24px;
			font-weight: 700;
			color: $uni-color-black;
		}

		.close-icon {
			font-size: 24px;
			color: $uni-color-black;
			padding: 5px;
		}
	}

	.goods-select-area {
		flex: 1;
		background: $uni-color-text-write;
		border-radius: 8px;
		padding: 13px;
		display: flex;
		flex-direction: column;
		overflow: hidden;

		/* Tab */
		.tab-switch {
			height: 36px;
			background: $uni-color-text-write;
			border: 1px solid $uni-color-amber;
			border-radius: 64px;
			display: flex;
			padding: 4px;
			box-sizing: border-box;
			margin-bottom: 10px;
			flex-shrink: 0;

			.tab-item {
				width: 50%;
				display: flex;
				align-items: center;
				justify-content: center;
				border-radius: 64px;

				.tab-title {
					font-size: 12px;
					font-weight: 500;
					color: #000;
				}

				.tab-sub {
					font-size: 10px;
					color: rgba(0, 0, 0, 0.8);
					margin-left: 2px;
				}

				&.active {
					background: rgba(255, 230, 68, 1);
					;
				}
			}
		}

		/* Goods List Scroll */
		.goods-list-scroll {
			flex: 1;
			height: 0;
		}

		.group-card {
			background: #F2F2F2;
			border-radius: 6px;
			padding: 14px;
			margin-bottom: 10px;

			.group-header {
				display: flex;
				justify-content: space-between;
				align-items: center;
				margin-bottom: 8px;

				text {
					font-size: 12px;
					color: #000;
					margin-left: 4px;
				}

				.check-box {
					width: 13px;
					height: 13px;
					border: 0.5px solid #000;
					border-radius: 3px;
					display: flex;
					justify-content: center;
					align-items: center;
					opacity: 0.6;

					&.checked {
						.css-check {
							width: 8px;
							height: 4px;
							border-left: 2px solid #000;
							border-bottom: 2px solid #000;
							transform: rotate(-45deg);
							margin-top: -2px;
						}
					}
				}
			}

			.goods-item {
				background: #FFF;
				border-radius: 6px;
				padding: 6px;
				margin-bottom: 6px;

				.goods-row {
					display: flex;
					justify-content: space-between;
					align-items: center;
					height: 30px;

					.goods-name {
						font-size: 10px;
						color: rgba(0, 0, 0, 0.7);
					}

					.stepper {
						display: flex;
						align-items: center;

						.step-icon {
							width: 13px;
							height: 13px;
						}

						.step-num {
							margin: 0 6px;
							font-size: 12px;
						}
					}
				}

				.tags-row {
					display: flex;
					margin-top: 4px;

					.tag {
						height: 16px;
						line-height: 16px;
						padding: 0 12px;
						border-radius: 55px;
						font-size: 8px;
						margin-right: 6px;
						border: 0.5px solid #000;

						&.active {
							background: $uni-color-amber;
							border: none;
						}
					}
				}

				&.simple {
					padding: 6px;
				}
			}

			// 套餐商品样式
			.goods-title-bold {
				font-size: 12px;
				color: #000;
				font-weight: 400;
			}

			.header-row {
				margin-bottom: 6px;
			}

			.plain-row {
				display: flex;
				justify-content: space-between;
				margin-top: 6px;

				.plain-name {
					font-size: 10px;
					color: rgba(0, 0, 0, 0.7);
				}

				.plain-price {
					font-size: 10px;
					color: rgba(0, 0, 0, 0.7);
				}
			}
		}

		.confirm-exchange-btn {
			height: 40px;
			line-height: 40px;
			background: $uni-color-yellow;
			border-radius: 8px;
			text-align: center;
			font-size: 14px;
			color: #383838;
			margin-top: 10px;
			font-weight: 500;
			flex-shrink: 0;
		}
	}
}
</style>