<script setup lang="ts">
import type {TaoCanModel} from '@/model/TaoCanModel'
import {ref} from 'vue'
import {roomOrderAdd} from '@/api/home/order'
import {balancePay} from '@/api/user'
import MBaseColumn from '@/components/base/m-base-column.vue'
import MBaseRow from '@/components/base/m-base-row.vue'
import MButton from '@/components/button/m-button.vue'
import CouponItem from '@/components/coupon-item/coupon-item.vue'
import LookPop from '@/components/look-pop/look-pop.vue'
import OpenTableGroupBuyPopTime from '@/components/look-pop/open-table-group-buy-pop/open-table-group-buy-pop-time.vue'
import OpenTable from '@/components/open-table/open-table.vue'
import SelectorPackageZixuan from '@/components/selector-package-zixuan/selector-package-zixuan.vue'
import {MColor} from '@/utils/MColor'
import {ImageInfo} from "@/utils/ImageInfo";

interface NewTaoCanModel extends TaoCanModel {
	startHour: string;
	endHour: string;
	hours: number;
}
interface Props {
	data?: NewTaoCanModel | null
}

const props = withDefaults(defineProps<Props>(), {})
const emit = defineEmits(['onDismiss', 'clickSelector'])
const zixuanRef = ref()
function onDismiss() {
	emit('onDismiss')
}
function selectorTaoCan() {
	emit('clickSelector')
}

// 显示付款明细
const showInfo = ref(true)
function clickShowInfo() {
	showInfo.value = !showInfo.value
}

async function handlePay(type: 'weixin' | 'yue') {
	console.log(zixuanRef.value?.selectedList)
	const goods = zixuanRef.value?.selectedList.map((x: any) => ({ goodsId: x.goodsId, specId: [x.specId], num: x.num, price: x.goodsPrice }))
	const { id, storeId, hours } = props.data || {}
	const info: any = { type: 1, storeId, roomId: 1, hours, startTime: '2026/02/06 18:02:00', endTime: '2026/02/06 22:02:00' }
	if (zixuanRef.value.tabIndex === 0) info.goods = goods // 自选商品
	if (zixuanRef.value.tabIndex === 1) info.packageId = id // 套餐商品
	const { orderNo, id: orderId } = (await roomOrderAdd(info))?.data || {}
	if (type === 'yue') {
		const res = await balancePay(orderNo)
		if (res.code === 0) {
			uni.navigateTo({
				url: `/pages/home/store/room/PageStoreRoom?id=${orderId}`
			})
		}
	}
}
</script>

<template>
	<look-pop title="套餐开台" @on-dismiss="onDismiss">
		<view class="open_table-tao-can-pop">
			<view style="display: flex;flex-direction: row;align-items: center;margin-top: 40rpx">
				<open-table-group-buy-pop-time title="开始时间" :time="data?.startHour || ''" date="2025-12-12" :enabled="true" />
				<view style="display: flex;flex-direction: column;align-items: center;margin: 0 38rpx">
					<text>共{{data?.hours || 0}}小时</text>
					<view>-----------</view>
				</view>
				<open-table-group-buy-pop-time title="结束时间" :time="data?.endHour||''" date="2025-12-12" :enabled="false" />
			</view>

			<m-base-column style="margin-top: 47rpx;">
				<coupon-item :icon="ImageInfo.icon_coupon_ktv" :visible-selector-count="false" :all-count="5" :selector-count="1"
					:name="props.data?.name ?? '选择套餐'" :content="props.data?.name ? '更换套餐' : '选择套餐'" @tap="selectorTaoCan" />
				<coupon-item :icon="ImageInfo.icon_discount_coupon" name="优惠券" />
			</m-base-column>

			<selector-package-zixuan v-if="props.data" ref="zixuanRef" :data="props.data" style="margin-top: 26rpx" />

			<view style="height: 26rpx" />
			<open-table :show-open-click="false" title="退款须知" content="1.xxxxxxx" />
			<view style="height: 150rpx" />

			<m-base-column class="bottom" :border-radius="0">
				<m-base-column v-if="showInfo" :padding="0">
					<m-base-row>
						<text>场地费</text>
						<view style="flex: 1" />
						<text>¥17398</text>
					</m-base-row>
					<m-base-row>
						<text>押金</text>
						<view style="flex: 1" />
						<text :style="`font-size: 20rpx;color:${MColor.DarkGray}`">（剩余押金可退）</text>
						<text>¥17398</text>
					</m-base-row>
					<m-base-row>
						<text>优惠券折扣</text>
						<view style="flex: 1" />
						<text :style="`color:${MColor.Red}`">-¥ 0.00</text>
					</m-base-row>
					<m-base-row>
						<text>会员折扣</text>
						<view style="flex: 1" />
						<text :style="`color:${MColor.Red}`">-¥ 0.00</text>
					</m-base-row>
					<view :style="`width: 100%;height: 2rpx;background: ${MColor.Divider}`" />
				</m-base-column>
				<m-base-row>
					<m-base-column :padding="0" style="flex: 1">
						<m-base-row>
							<view :style="`color:${MColor.Red}`">¥ {{data?.price}}元</view>
							<view :style="`fontSize:20rpx;color:${MColor.DarkGray}`">¥ 0元</view>
							<view style="flex: 1" />
							<m-button :font-size="28" :text-color="MColor.DarkGray"
								:src-right="showInfo ? ImageInfo.icon_arrow_top : ImageInfo.icon_arrow_bottom" :src-right-size="14" @tap="clickShowInfo()">
								明细
							</m-button>
						</m-base-row>
						<view style="font-size: 24rpx;margin-top: 16rpx">09月11日 18:15-22:15</view>
					</m-base-column>
					<view style="width: 20rpx" />
					<m-base-row style="height: 108rpx" :border-radius="16">
						<m-base-row :background="MColor.Yellow" border-radius="16rpx 0 0 16rpx" :height="108" padding="0 10rpx"
							@click="handlePay('weixin')">
							<image :src="ImageInfo.icon_weixin" style="width: 37rpx;height: 37rpx;" />
							<view style="width: 8rpx" />
							<text :style="`font-size: 28rpx;color: ${MColor.Green}`">微信支付</text>
						</m-base-row>
						<m-base-column :background="MColor.BlackGray" height="100%" border-radius="0 16rpx 16rpx 0">
							<m-base-row style="height: 100%" padding="0 10rpx" @click="handlePay('yue')">
								<image :src="ImageInfo.icon_yue" style="width: 37rpx;height: 37rpx;" />
								<view style="width: 8rpx" />
								<text :style="`font-size: 28rpx;color: ${MColor.Orange}`">余额支付</text>
							</m-base-row>
							<text style="font-size: 18rpx;color: white">（账户余额¥20233）</text>
						</m-base-column>
					</m-base-row>
				</m-base-row>
			</m-base-column>
		</view>
	</look-pop>
</template>

<style scoped lang="scss">
.open_table-tao-can-pop {
	display: flex;
	flex-direction: column;
	padding: 0 12rpx;
}

.item {
	width: 100%;
	height: 73rpx;
	margin-top: 53rpx;
	border-radius: 50rpx;
	display: flex;
	flex-direction: row;
	padding: 6rpx;
	background: rgba(255, 253, 240, 1);
}

.selector-row-radius-item {
	height: 100%;
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: center;
	flex: 1;
	border-radius: 50rpx
}

.bottom {
	font-size: 28rpx;
}
</style>