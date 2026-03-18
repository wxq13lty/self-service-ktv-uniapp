<script setup lang="ts">
import GoodsInfoItem from '@/components/goods-info-item/goods-info-item.vue'
import MTopbarContent from '@/components/topbar/m-topbar-content.vue'
import ZhiFuDetails from '@/components/zhi-fu-details/zhi-fu-details.vue'
import IconCancel from '@/static/image/order/status/icon_order_status_cancel.png'
import IconComplete from '@/static/image/order/status/icon_order_status_complete.png'
import IconPeiSong from '@/static/image/order/status/icon_order_status_peisong.png'
import IconWaitZhiFu from '@/static/image/order/status/icon_order_status_wait_zhifu.png'
import IconZhiFu from '@/static/image/order/status/icon_order_status_zhifu.png'
import { MColor } from '@/utils/MColor'
import {ImageInfo} from "@/utils/ImageInfo";

interface Props {
	status?: number
	orderNumber?: string
}

const props = withDefaults(defineProps<Props>(), {
	status: 1,
	orderNumber: ''
})

interface Status {
	src: string
	name: string
}

function statusIcon(): Status {
	switch (props.status) {
		case 1:
			return {
				src: IconWaitZhiFu,
				name: '订单等待支付'
			}
		case 2:
			return {
				src: IconZhiFu,
				name: '订单已支付'
			}
		case 3:
			return {
				src: IconCancel,
				name: '订单已取消'
			}
		case 4:
			return {
				src: IconPeiSong,
				name: '订单配送中'
			}
		case 5:
			return {
				src: IconComplete,
				name: '订单已完成'
			}
		default:
			return {
				src: '',
				name: ''
			}
	}
}
</script>

<template>
	<view class="PageGoodsOrderDetails" :style="`background:${MColor.Background}`">
		<m-topbar-content style="z-index: 1" :background="MColor.Yellow" background-padding="0 0 78rpx 0" title="订单详情"
			:visible-back-src="true">
			<view style="height: 94rpx" />
		</m-topbar-content>
		<view style="display: flex;flex-direction: row;justify-content: center;margin-top: -78rpx;z-index: 2">
			<view class="PageGoodsOrderDetails-status">
				<image :src="statusIcon().src" style="width: 56rpx;height: 56rpx;" />
				<view style="display: inline-flex;flex-direction: column">
					<text style="font-size: 48rpx">{{ statusIcon().name }}</text>
					<view style="height: 16rpx" />
					<text style="font-size: 28rpx">订单号：{{ orderNumber }}</text>
				</view>
			</view>
		</view>
		<scroll-view scroll-y style="flex: 1">
			<view class="PageGoodsOrderDetails-content">
				<view style="height: 70rpx" />
				<view class="PageGoodsOrderDetails-content-list">
					<view class="PageGoodsOrderDetails-content-list-item" style="padding: 27rpx 46rpx;">
						<image :src="ImageInfo.icon_logo" style="width: 44rpx;height: 44rpx;" />
						<text style="font-size: 34rpx;margin-left: 16rpx">门店名称</text>
						<view style="margin-left: auto" />
						<text style="font-size: 40rpx;font-weight: bold">房间名称</text>
						<image style="width: 28rpx;height: 28rpx;margin-left: 4rpx"
							:src="ImageInfo.icon_arrow_right" />
					</view>
					<goods-info-item />
					<goods-info-item />
					<goods-info-item />
					<view class="PageGoodsOrderDetails-content-list-item" style="padding: 18rpx 26rpx;">
						<view style="flex: 1" />
						<text>共</text>
						<text>2</text>
						<text>件</text>
						<text style="margin-left: 12rpx">总计</text>
						<text :style="`color:${MColor.Red}`">¥</text>
						<text :style="`borderWeight:bold;color:${MColor.Red}`">120.65</text>
					</view>
				</view>
				<view style="height: 132rpx" />
				<zhi-fu-details :visible-need-pay="false" />
			</view>
		</scroll-view>
	</view>
</template>

<style lang="scss">
.PageGoodsOrderDetails {
	box-sizing: border-box;
	width: 100vw;
	height: 100vh;
	display: flex;
	flex-direction: column;

	.PageGoodsOrderDetails-status {
		height: 156rpx;
		margin-top: 16rpx;
		box-sizing: border-box;
		flex-direction: row;
		display: inline-flex;
		align-items: center;
		padding: 32rpx 46rpx;
		background: white;
		border-radius: 16rpx;
		gap: 46rpx;
	}

	.PageGoodsOrderDetails-content {
		box-sizing: border-box;
		display: flex;
		flex-direction: column;

		.PageGoodsOrderDetails-content-list {
			box-sizing: border-box;
			display: flex;
			flex-direction: column;
			gap: 2rpx;

			.PageGoodsOrderDetails-content-list-item {
				box-sizing: border-box;
				display: flex;
				flex-direction: row;
				background: white;
				align-items: center;
				padding: 12rpx;
				justify-content: right;
			}
		}
	}
}
</style>