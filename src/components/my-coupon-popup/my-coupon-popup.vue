<script setup lang="ts">
import {getUserCouponList} from "@/api/coupon";
import {ref} from "vue";
import {onMounted} from "vue";
import type {Coupon} from "@/api/types/coupon";
import {TimeUtils} from "@/utils/TimeUtils";
import {isHoliday, useDayString} from "@/utils/order";
const userId = uni.getStorageSync('loginInfo').userId;
const coupons = ref<Coupon[]>([]);
const couponsPopupRef = ref()
const emit = defineEmits(['confirm'])

function close() {
	couponsPopupRef.value.close()
}
function confirm (item:Coupon) {
	const Holiday = isHoliday()
	if ( Holiday && item.isHoliday === 0) return uni.showToast({title: '节假日不可用',icon: 'none'})
	emit('confirm', item)
	close()
}
async function open() {
	uni.showLoading({title: '加载中...'})
	try {
		const res =	await getUserCouponList(userId);
		couponsPopupRef.value.open();
		coupons.value = res.data;
	}catch (e) {
		console.log( e)
	}finally {
		uni.hideLoading()
	}

}
defineExpose({
	open,
	close
})
</script>

<template>
<uni-popup type="bottom" ref="couponsPopupRef" borderRadius="10px 10px 0 0">
<view class="coupons-box">
	<view style="display: flex; align-items: center;justify-content: space-between">
		<uni-title type="h1" title="选择优惠券"></uni-title>
		<uni-icons type="closeempty" size="24" @click="close"></uni-icons>
	</view>
	<scroll-view class="coupons-list" :scroll-y="true" :scroll-top="0">
		<view class="coupons" v-for="item in coupons" :key="item.id"
					:class="[item.type === 1 ? 'purple' : item.type === 2 ? 'purple' : item.type === 3 ? 'yellow' : 'blue']"
		@click="confirm(item)"
		>
			<view class="coupons-left">
				<template v-if="item.type === 1"></template>
				<template v-if="item.type === 2">
					<view class="full-discount-coupon">
						<view style="font-size: 32px;font-weight: bold">￥</view>
						<view style="text-align: center">
							<view style="font-size: 62px;font-weight: bold;line-height: 1">{{item.availableAmount}}</view>
							<view style="font-size: 10px">满{{item.useAmount || 0}}可用</view>
						</view>
					</view>
				</template>
				<template v-if="item.type === 3"></template>
				<template v-if="item.type === 4">
					<view class="full-discount-coupon">
						<view style="font-size: 39px;font-weight: bold;line-height: 1">{{item.availableAmount}}小时</view>
					</view>
				</template>
			</view>
			<view class="coupons-right">
				<view class="coupons-right-content">
					<view style="margin-bottom: 23px">
						<view class="name">{{item.name}}</view>
						<view class="platform-name">{{ item.storeName||'全平台通用' }}</view>
					</view>
					<view style="display: flex;align-items: center;width: 100%;justify-content: space-between;font-size: 10px">
						<view>有效期：{{TimeUtils.timestampToYYYYMMDD(Number(item.expiredTime))}}</view>
						<view>{{item.isHoliday === 1 ? '节假日可用' : '节假日不可用'}}</view>
					</view>
				</view>
			</view>
			<view class="coupon-tag">
				<text v-if="item.type === 1">折扣券</text>
				<text v-if="item.type === 2">抵扣券</text>
				<text v-if="item.type === 3">商品券</text>
				<text v-if="item.type === 4">小时券</text>
			</view>
		</view>
	</scroll-view>
</view>
</uni-popup>
</template>

<style scoped lang="scss">
.coupons-box {
	width: 100%;
	height: 70vh;
	padding: 21px 20px;
	box-sizing: border-box;
	background: linear-gradient(180deg, rgba(255, 246, 61, 1) 0%, rgba(245, 245, 245, 1) 100%);
	.coupons-list{
		margin-top: 13px;
		height: calc(70vh - 21px - 20px - 13px - 20px);
		width: 100%;
		.coupons {
			width: 100%;
			height: 113px;
			position: relative;
			padding: 13px 20px 13px 15px;
			box-sizing: border-box;
			box-shadow: 0px 2px 4px  rgba(0, 0, 0, 0.15);
			border-radius: 8px;
			margin-bottom: 10px;
			display: flex;
			color: #ffffff;
			mask:
					radial-gradient(circle at 40% 0%, transparent 8px, #000 8px) top,
					radial-gradient(circle at 40% 100%, transparent 8px, #000 8px) bottom;
			-webkit-mask:
					radial-gradient(circle at 40% 0%, transparent 8px, #000 8px) top,
					radial-gradient(circle at 40% 100%, transparent 8px, #000 8px) bottom;
			-webkit-mask-size: 100% 50%;
			mask-size: 100% 50%;
			-webkit-mask-repeat: no-repeat;
			mask-repeat: no-repeat;
			&.purple {
				background: linear-gradient(270deg, rgba(214, 162, 242, 1) 0%, rgba(161, 136, 200, 1) 100%);
			}
			&.yellow {
				background: linear-gradient(180deg, rgba(255, 191, 82, 1) 0%, rgba(251, 186, 66, 1) 100%);
			}
			&.blue {
				background: linear-gradient(180deg, rgba(107, 226, 242, 1) 0%, rgba(50, 197, 215, 1) 100%);
			}
			.coupons-left {
				width: 39.4%;
				height: 100%;
				border-right: 1px dashed rgba(255, 255, 255, 1);
				.full-discount-coupon {
					width: 100%;
					height: 100%;
					display: flex;
					align-items: center;
				}
			}
			.coupons-right {
				width: 60.6%;
				height: 100%;
				display: flex;
				flex-direction: column;
				justify-content: center;
				.coupons-right-content {
					padding-left: 17px;
					.name {
						font-size: 16px;
						font-weight: bold;
					}
					.platform-name {
						font-size: 10px;
					}
				}
			}
			.coupon-tag {
				position: absolute;
				top: 10px;
				right: -30px; /* 调整位置，让标签部分溢出 */
				width: 100px;
				height: 20px;
				background:#fff100; /* 标签背景色 */
				color: #FE5840;
				font-size: 11px;
				display: flex;
				align-items: center;
				justify-content: center;
				transform: rotate(45deg); /* 倾斜 45 度 */
				box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1); /* 可选：添加阴影 */
			}
		}
	}

}

</style>