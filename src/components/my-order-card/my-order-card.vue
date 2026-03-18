<script setup lang="ts">
import type { TaoCanGoodsModel, TaoCanModel } from "@/model/TaoCanModel";
import { MColor } from "@/utils/MColor";
import { computed, ref, watch } from "vue";
import { TimeUtils } from "@/utils/TimeUtils";
import { isAvailable, useDayString } from "@/utils/order";
import {ImageInfo} from "@/utils/ImageInfo";
const emits = defineEmits(['changeChecked'])
const props = withDefaults(defineProps<{
	data: TaoCanModel[],
	createTime: number,
	cancelSelect?: boolean,
	isRenewal?: boolean,
	currTime: Date | number,
	caoCanId?: number | null,
	activeShowDetail: boolean,
}>(), {
	isRenewal: false,
	cancelSelect: false,
	caoCanId: null,
	activeShowDetail: false
})
const radio = ref()

function goodsTagStyle(isYellow: boolean) {
	let background
	if (isYellow) {
		background = MColor.Yellow
	} else {
		background = MColor.LightGray
	}
	return {
		background,
		// boxSizing: "border-box",
		borderRadius: '50rpx',
		padding: '2rpx 20rpx',
		// height: "33rpx",
		fontSize: '18rpx'
	}
}

function handleChangeRadio(e: any) {
	radio.value = Number(e.detail.value)
	// 查询套餐详情
	getTaoCanDetail(Number(radio.value))
}
function getTaoCanDetail(id: number) {
	const item = props.data.find(item => item.id === id)
	emits('changeChecked', item)
}
function getTheExpirationTime(day: number | undefined) {
	if (!day) {
		return '未知时间'
	}
	// 获取当前时间
	const now = new Date(props.createTime);
	// 获取指定天数后的时间
	const targetDate = new Date(now.getTime() + day * 24 * 60 * 60 * 1000);
	return TimeUtils.timeStampToTime(targetDate)
}
watch(() => props.cancelSelect, (val) => {
	if (val) {
		radio.value = null
	}
}, { deep: true,immediate: true })
const dataList = ref<TaoCanModel[]>([])

watch(() => props.data, (newData) => {
	if (props.caoCanId) {
		radio.value = Number(props.caoCanId)
		const goods = props.data.find(item => item.id === radio.value)
		if (goods && goods.id != null) {
			if (!isAvailable(goods, props.currTime)) {
				radio.value = null
				uni.showToast({ title: '此套餐在所选时间不可用，请选择其他时间', icon: 'none', duration: 2500 })
			} else {
				getTaoCanDetail(goods.id)
			}
		}
	}
	if (newData && newData.length > 0) {
		dataList.value = [...newData].sort((a, b) => {
			const aAvailable = isAvailable(a)
			const bAvailable = isAvailable(b)
			const aIsRenewal = a.isRenewal === 1
			const bIsRenewal = b.isRenewal === 1

			// 第一优先级：可用且是续费套餐
			if (aAvailable && aIsRenewal && !(bAvailable && bIsRenewal)) return -1;
			if (!(aAvailable && aIsRenewal) && bAvailable && bIsRenewal) return 1

			// 第二优先级：可用套餐（包括续费但不可用和普通可用）
			if (aAvailable && !bAvailable) return -1
			if (!aAvailable && bAvailable) return 1
			// 第三优先级：保持原有顺序（都是不可用的）
			return 0
		})
		// 过滤掉不能续费的套餐
		if (props.isRenewal) {
			dataList.value = dataList.value.filter(item => item.isRenewal === 1)
		}
	} else {
		dataList.value = []
	}
}, { immediate: true })

const detail = ref<{ optional: TaoCanGoodsModel[]; goods: TaoCanGoodsModel[] }>()
const detailPopupRef = ref()
/**
 * 查看详情
 * @param {TaoCanModel} item 商品信息
 * @returns {Void}
 * */
function handleDetail(item: TaoCanModel): void {
	if (!props.activeShowDetail) return
	detail.value = {
		optional: [],
		goods: []
	}
	item.detailVOS?.forEach((good: TaoCanGoodsModel) => {
		if (good.chooseType === 1) {
			detail.value?.goods.push(good)
		} else {
			detail.value?.optional.push(good)
		}
	})
	detailPopupRef?.value.open();
}

</script>


<template>
	<view class="card">
		<view v-for="item in dataList" class="item" :key="item.id">
			<view class="order-name">
				<text>{{ item.name }}</text>
				<text class="price">¥{{ item.price }}</text>
			</view>
			<radio-group @change="handleChangeRadio">
				<view class="table">
					<view class="tr">
						<view class="td">
							<image :src="ImageInfo.icon_business_hours" style="width: 28rpx;height: 28rpx" />
							<view class="hour">{{ item.hours }}小时
							</view>
						</view>
						<view class="td">
							可用时间：<text v-if="item.startHour === '00:00' && item.endHour === '00:00'">全天可用</text>
							<text v-else>{{ item.startHour }} - {{ item.endHour }}</text>
						</view>
						<view class="td right">
							限购{{ item.limitQuantity }}
						</view>
					</view>
					<view class="tr">
						<view class="td">
							<view style="display: flex;flex-direction: row;flex-wrap: wrap;gap: 12rpx;margin-top: 12rpx">
								<view v-if="item.isHoliday === 0" :style="goodsTagStyle(false)">节假日不可用</view>
								<view v-if="item.isHoliday === 1" :style="goodsTagStyle(true)">节假日可用</view>
								<view v-if="item.balancePay === 1" :style="goodsTagStyle(true)">可余额支付</view>
								<view v-if="item.balancePay === 1" :style="goodsTagStyle(true)">{{
									useDayString(item.useDay) }}可用</view>
								<view v-if="item.isRenewal === 0" :style="goodsTagStyle(true)">不可续时</view>
							</view>
						</view>
					</view>
					<view @click="handleDetail(item)">
						<view class="tr" v-if="item.detailVOS && item.detailVOS.length > 0">
							<view class="td"
										style="background-color: #75D254;padding: 2px 4px;box-sizing: border-box;border-radius: 4px">
								商品</view>
							<view class="td" v-for="self in item.detailVOS" :key="item.id">
								<template v-if="self.chooseType === 1">
									<view v-for="goods in self.goodsList" :key="goods.id">
										<view class="goods-name" style="margin-right: 5px">{{ goods.goodsName }}</view>
									</view>
								</template>
							</view>
						</view>
						<view class="tr" v-if="item.detailVOS && item.detailVOS.length > 0">
							<view class="td"
										style="background-color: #75D254;padding: 2px 4px;box-sizing: border-box;border-radius: 4px">
								自选
							</view>
							<view class="td" v-for="self in item.detailVOS" :key="item.id">
								<template v-if="self.chooseType === 2">
									<view v-for="goods in self.goodsList" :key="goods.id">
										<view class="goods-name" style="margin-right: 5px">{{ goods.goodsName }} *
											{{ goods.num }}</view>
									</view>
								</template>
							</view>
						</view>
					</view>
					<view class="tr">
						<view class="td radio">
							<radio :value="item.id" :checked="radio === item.id"></radio>
						</view>
					</view>
				</view>
			</radio-group>
			<!--		时长卡-->
			<view class="times" v-if="item.packageType === 1">
				<text>卡券过期时间：{{ getTheExpirationTime(item.hours) }}</text>
				<text>今日可用{{ item.times }}次</text>
			</view>
			<view class="disabled" v-if="!isAvailable(item, currTime)">此套餐在所选时间不可用，请选择其他时间</view>
			<view class="disabled" v-if="item.isRenewal === 0 && isRenewal">此套餐不可续费</view>
		</view>
		<uni-popup ref="detailPopupRef" type="center">
			<view class="detail-box">
				<view class="logo">
					<image src="/src/static/image/image_ktv.png" mode="widthFix" class="image_ktv" />
					<image :src="ImageInfo.icon_notice_logo" mode="scaleToFill" class="icon_notice_logo" />
				</view>
				<view class="content-detail">
					<view class="bg">
						<view style="position: relative;z-index: 2;">
							<uni-title title="套餐商品" type="h1" />
						</view>
						<view class="before"></view>
					</view>
					<view class="item">
						<text class="label">商品</text>
						<view class="values">
							<template v-if="detail?.goods && detail.goods.length > 0">
								<view v-for="self in detail.goods" :key="self.id">
									<template v-if="self.chooseType === 1">
										<view v-for="goods in self.goodsList" :key="goods.id">
											<view style="margin-right: 5px;font-size: 12px;">{{ goods.goodsName }}
											</view>
											<view v-for="(deep, t) in goods.specifications" class="goods-name" :key="t">
												{{ goods.goodsName }} ({{ deep.name }}) × {{ goods.num }}
											</view>
										</view>
									</template>
								</view>
							</template>
						</view>
					</view>
					<view class="item">
						<text class="label">自选</text>
						<view class="values">
							<template v-if="detail?.optional && detail.optional.length > 0">
								<view v-for="(self, index) in detail.optional" :key="self.id">
									<template v-if="self.chooseType === 2">
										<view style="margin-right: 5px;font-size: 12px;">第{{ index + 1
										}}组商品（任选{{ self.optionalNum }}件，可重复选择）</view>
										<view v-for="(goods) in self.goodsList" :key="goods.id" style="font-size: 12px;">
											<view v-for="(deep, t) in goods.specifications" class="goods-name" :key="t">
												{{ goods.goodsName }} ({{ deep.name }}) × {{ goods.num }}
											</view>
										</view>
									</template>
								</view>
							</template>
						</view>
					</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<style scoped lang="scss">
.card {
	width: 100%;
	height: auto;
	display: flex;
	flex-direction: column;
	position: relative;

	.item {
		width: 100%;
		min-height: 100px;
		margin-bottom: 18px;
		border-radius: 8px;
		box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
		box-sizing: border-box;
		position: relative;
		padding-bottom: 10px;
		background: linear-gradient(135deg, rgba(255, 249, 209, 1) 0%, rgba(255, 255, 255, 1) 100%, rgba(245, 255, 235, 1) 101%, rgba(255, 255, 255, 0) 102%), linear-gradient(135deg, rgba(255, 253, 240, 1) 0%, rgba(255, 255, 255, 1) 100%, rgba(245, 255, 235, 1) 101%, rgba(255, 255, 255, 0) 102%);

		.table {
			width: 100%;
			display: flex;
			flex-direction: column;
			font-size: 12px;
			color: #333333;
			padding: 2px 8px 10px 8px;
			box-sizing: border-box;
			position: relative;

			.tr {
				width: 100%;
				display: flex;
				flex-direction: row;
				gap: 10px;
				margin: 2px 0;

				.td {
					display: flex;
					flex-direction: row;
					height: 20px;
					align-items: center;
				}

				.right {
					margin-left: auto;
				}

				.radio {
					position: absolute;
					right: 0;
					bottom: 15px;
				}
			}
		}

		.order-name {
			display: flex;
			justify-content: space-between;
			align-items: center;
			background-color: black;
			box-sizing: border-box;
			border-top-right-radius: 8px;
			border-top-left-radius: 8px;
			padding: 8px;

			text {
				font-size: 16px;
				color: #fff;
				font-weight: bold;
			}

			.price {
				color: #FC4848;
			}
		}

		.times {
			width: calc(100% - 16px);
			margin: 0 auto;
			color: #FC4848;
			background-color: rgba(252, 72, 72, 0.38);
			font-size: 12px;
			display: flex;
			justify-content: space-between;
			align-items: center;
			border-radius: 4px;
			padding: 6px 8px;
			box-sizing: border-box;
		}

		.disabled {
			position: absolute;
			top: 0;
			left: 0;
			z-index: 1;
			width: 100%;
			height: 100%;
			background-color: rgba(255, 255, 255, 0.5);
			font-size: 16px;
			font-weight: bold;
			display: flex;
			justify-content: center;
			align-items: center;
			color: #FF1A00;
			border-radius: 8px;
		}
	}

	.detail-box {
		width: 97vw;
		margin: 0 auto;
		min-height: 355px;
		border-radius: 42px;
		padding: 19px 22px;
		box-sizing: border-box;
		background: linear-gradient(139.71deg, rgba(255, 237, 237, 1) 0%, rgba(239, 255, 204, 1) 52.22%, rgba(249, 255, 181, 1) 100%);
		box-shadow: 0px 0px 20px rgba(255, 255, 255, 0.27), inset 0px 5px 5px rgba(255, 255, 255, 0.53);
		position: relative;

		.logo {
			width: 100%;

			.image_ktv {
				position: absolute;
				width: 80px;
				height: 100%;
				left: 50%;
				top: -10px;
				transform: translateX(-50%) scale(1.2);
			}

			.icon_notice_logo {
				position: absolute;
				width: 141px;
				height: 64px;
				right: 0;
				top: -14%;
				transform: translateY(50%) rotate(-5deg);
			}
		}

		.content-detail {
			width: 100%;
			min-height: calc(355px - 20px);
			max-height: 50vh;
			overflow-y: auto;
			background-color: #ffffff;
			border-radius: 8px;
			padding: 16px 8px;
			box-sizing: border-box;

			.bg {
				position: relative;
				height: 30px;
				width: 100px;
				margin-bottom: 16px;

				.before {
					width: 70px;
					height: 15px;
					content: "";
					position: absolute;
					bottom: -5px;
					right: 20px;
					z-index: 0;
					border-radius: 20px;
					background: linear-gradient(93.18deg, rgba(255, 210, 218, 0) 0%, rgba(252, 240, 129, 1) 50%, rgba(255, 235, 59, 1) 100%);
				}
			}

			.item {
				width: 100%;
				height: auto;
				background: transparent;
				box-shadow: unset;
				display: flex;
				align-items: start;
				gap: 8px;

				.label {
					padding: 2px 8px;
					border-radius: 5px;
					background-color: #75D254;
					color: #333333;
					font-size: 10px;
					font-weight: normal;
				}

				.values {
					padding: 8px;
					box-sizing: border-box;
					flex: 1;
					height: auto;
					display: flex;
					flex-direction: column;
					justify-content: left;
					border-radius: 4px;
					background-color: #f2f2f2;

					.goods-name {
						font-size: 10px;
						color: #858585;
					}
				}
			}

		}
	}
}
</style>