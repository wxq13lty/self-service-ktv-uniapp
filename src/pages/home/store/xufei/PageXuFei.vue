<script setup lang="ts">
import {computed, ref, watch} from 'vue';
import {onLoad} from "@dcloudio/uni-app";
import {getGoodsOrderDetails, getRoomOrderDetails} from "@/api/home/order";
import {getRoom} from "@/api/room";
import {TimeUtils} from "@/utils/TimeUtils";
import type {RoomPriceItem, StoreRoomItem} from "@/api/types/store";
import type {TaoCanModel} from "@/model/TaoCanModel";
import {getCurrentPrice} from "@/utils/order";
import type {Coupon} from "@/api/types/coupon";
import {balancePay, getUserDetail} from "@/api/user";
import {getUserInfo} from "@/api/my";
import {useAppStore} from "@/stores/app";
import type {OrderGoods, Pay} from "@/api/types/pay";
import {createOrder} from "@/api/pay";
import {payWeixinHalfScreen} from "@/utils/payment";
import {ImageInfo} from "@/utils/ImageInfo";

// 响应式数据：订单ID
const orderId = ref('')
// 响应式数据：订单编号
const orderNo = ref('')
// 响应式数据：最大续费小时数
const maxHour = ref(12)
// 响应式数据：最小续费小时数
const minHour = ref(0)
// 响应式数据：状态栏高度，用于页面样式计算
const height = uni.getSystemInfoSync().statusBarHeight + 'px'
// 响应式数据：订单详情（通用）
const details = ref<{[key:string]: any}>({})
// 方法：返回上一页
function onClickLeft() {
	uni.navigateBack();
}
// 响应式数据：是否取消选择商品，默认false表示不取消
const cancelSelect = ref(false)
// 响应式数据：房间订单详情
const roomOrderDetail = ref<any>({})
// 响应式数据：房间详情
const roomDetail = ref<StoreRoomItem>({} as StoreRoomItem)
// 响应式数据：父级订单编号
const parentOrder = ref('')
// 响应式数据：分段选择器的选项列表
const segmentedList = ['小时续费', '套餐&团购续费']
// 响应式数据：当前选中的分段索引
const current = ref(0);
// 响应式数据：续费小时数
const hour = ref(0);
// 响应式数据：小时选择器的步长
const hourStep = ref(1);
// 响应式数据：续费后的结束时间戳
const turnsOutTime = ref(new Date().getTime())
// 响应式数据：选中的商品（套餐/团购）
const selectGood = ref<TaoCanModel>({})
// 响应式数据：当前时间对应的价格
const currentTimePrice = ref<RoomPriceItem>({
	id: 0,
	price: 0,
	hourStart: 0,
	hourStop: 0
})
// 响应式数据：dom节点
const couponsPopupRef = ref()
// 响应式数据::优惠券
const coupons = ref<Coupon>({} as Coupon)
// 响应式数据：用户详情
const userDetails = ref<any>({})
const storeId = ref(useAppStore().storeId)
// 响应式数据：订单类型
const orderType = ref<number|undefined>(undefined)
// 计算属性：当前需要支付的价格
const currentPrice = computed(()=>{
	// 如果选中了商品且有价格，则使用商品价格
	if (selectGood.value && selectGood.value.price){
		return selectGood.value.price || 0
	}
	// 否则使用小时单价 * 续费小时数
	if (coupons.value && coupons.value.availableAmount){
		// 满减券
		if (coupons.value.type === 2){
			return Math.max(currentTimePrice.value.price * hour.value - coupons.value.availableAmount,0)
		}
		// 时长券
		if (coupons.value.type === 4){
			// 原来的时长上加时长 但是价格减少 原本 2个小时，时长券2小时，则一共4个小时，价格还是两个小时
			return Math.max(currentTimePrice.value.price * (hour.value - coupons.value.availableAmount),0)
		}
	}
	return currentTimePrice.value.price * hour.value
})
// 方法：获取用户详细
async function fetchUserDetails() {
	if (storeId.value){
		const response = await getUserInfo(storeId.value)
		userDetails.value = response.data
	}

}
// 方法：处理小时数变化
function handleChangeHour(va: number) {
	if (orderType.value !== undefined){
		orderType.value = undefined
	}
	// va 为选择的小时数
	hour.value = va
	// 获取原订单结束时间
	const t = roomOrderDetail.value.endTime
	// 计算续费后的结束时间（原时间 + 续费小时数对应的毫秒数）
	turnsOutTime.value =  t + (hour.value * 60 * 60 * 1000)
}
// 方法：获取房间订单详情
function fetchRoomOrderDetail(){
	// 调用API获取房间订单详情
	getRoomOrderDetails(Number(orderId.value)).then((res: any) => {
		roomOrderDetail.value = res.data
		// 深拷贝原订单结束时间作为初始续费后时间
		turnsOutTime.value = JSON.parse(JSON.stringify(roomOrderDetail.value.endTime))
		parentOrder.value = res.data.orderNo
	})
	// 调用API获取房间信息
	getRoom(Number(orderId.value)).then(res =>{
		roomDetail.value = res.data ? res.data : {} as StoreRoomItem
		// 获取当前时间对应的价格
		currentTimePrice.value = getCurrentPrice(roomDetail.value, new Date())
		console.log(currentTimePrice.value)
	})
}
// 方法：格式化时间戳为年月日时分
function getTime (time: number) {
	const date = TimeUtils.formatTimestampToYearMonthDayHour( time)
	return date.year + ' '+ date.hour
}
// 方法：处理选中商品变化
function handleChangeChecked (e:TaoCanModel){
	// 取消选择状态设为false（表示已选中商品）
	cancelSelect.value = false
	// 根据商品的小时数设置续费时长
	handleChangeHour(Number(e.hours))
	// 保存选中的商品
	selectGood.value = e
	// 更新显示续费后时间
	getTime(turnsOutTime.value)
	orderType.value = 1
}
// 方法：打开优惠券弹窗
function openCouponsPopup() {
	couponsPopupRef.value.open()
}
// 获取优惠券
function selectCouponChange(e:Coupon){
	coupons.value = e
}

watch(() =>coupons.value, (val) =>{
	if (val.type === 4){
		hour.value += val.availableAmount
	}
})
/**
 * 处理订单请求数据
 * @param orderNo - 订单号
 * @param payTypeF 支付方式 1 微信 2 余额
 * */
function handleOrderData(orderNo: string | undefined, payTypeF: number): Pay {
	const pay: Pay = {} as Pay
	const oType = orderType.value ? orderType.value : roomOrderDetail.value.type
	pay.deposit = roomDetail.value.deposit // 押金
	pay.type = oType // 订单类型 1 套餐 2 预付 3 团购
	pay.orderNo = orderNo
	pay.orderStatus = undefined
	pay.orderSource = 0
	pay.payStatus = undefined
	pay.roomId = roomDetail.value.id
	pay.startTime = roomOrderDetail.value.startTime
	pay.endTime = roomOrderDetail.value.endTime + (hour.value * 60 * 60 * 1000)
	pay.balancePay = payTypeF === 2 ? currentPrice.value : undefined
	pay.cashPay = payTypeF === 1 ? currentPrice.value : undefined
	pay.totalAmount = currentPrice.value
	pay.couponId = coupons.value ? coupons.value.id : undefined
	pay.userId = userDetails.value.id || uni.getStorageSync('loginInfo').userId
	pay.storeId = Number(useAppStore().storeId)
	// 总价
	pay.venueFee = currentPrice.value
	const order:TaoCanModel = selectGood.value ?  selectGood.value : {}
	const detailVos = order ? typeof order.detailVOS !== 'undefined' ? order.detailVOS : [] : []
	pay.packageId =  oType === 1 ? order.id : undefined // 套餐id
	pay.parentOrder = parentOrder.value
	// 订单详情
	delete order.id
	pay.details = [order]
	// 商品详情

	pay.goods = detailVos.map(item => {
		const d: OrderGoods[] = []
		if (item.goodsList && item.goodsList.length > 0) {
			for (let j = 0; j < item.goodsList.length; j++) {
				const goods = item.goodsList[j];
				d.push({
					id: undefined,
					orderNo: undefined,
					goodsId: goods.id,
					specId: goods.specId,
					num: goods.num,
					price: goods.goodsPrice,
				});
			}
			return d
		}
		return d
	})[0]
	pay.hours = roomOrderDetail.value.hours + hour.value // 小时数
	pay.isChoose = oType === 1 ? 0 : 1 // 如果orderType === 1 则为0 否则为 1； 0=> 未选商品 1=> 已选商品
	return pay
}
/**
 * 支付处理
 * @param payType - 支付方式 1: 微信支付 2: 余额支付
 * */
async function pay(payType: number) {
	const prams = handleOrderData(undefined, payType)
	if (!prams.userId) {
		uni.showToast({
			title: '请先登录',
			icon: 'none',
			duration: 2000
		})
		// 清空缓存
		setTimeout(() => {
			uni.removeStorageSync('loginInfo')
			uni.removeStorageSync('token')
			uni.reLaunch({url: '/pages/login/index'})
		}, 2000)
		return
	}
	if (!prams.storeId) {
		uni.showToast({
			title: '店铺信息未找到',
			icon: 'none',
			duration: 2000
		})
		return
	}
	uni.showLoading({title: '加载中'})
	try {
		const creatOrderRes = await createOrder(prams)
		console.log('创建订单成功:', creatOrderRes)
		if (payType === 1) {
			try {
				uni.showLoading({title: '支付中'})
				const payRes = await payWeixinHalfScreen(creatOrderRes.data.orderNo, 'release')
				console.log('支付成功', payRes)
			} catch (err) {
				console.log('支付失败', err)
			} finally {
				uni.hideLoading()
			}
		} else {
			uni.showLoading({title: '支付中'})
			try {
				const balancePayRes = await balancePay(creatOrderRes.data.orderNo)
				uni.showToast({
					title: balancePayRes.data || '支付成功',
					icon: 'none',
				})
				console.log('余额支付成功:', balancePayRes)
			} catch (err) {
				console.log('余额支付失败：', err)
			} finally {
				uni.hideLoading()
			}
		}
	} catch (err) {
		console.log('创建订单失败', err)
	} finally {
		uni.hideLoading()
	}
}
// 生命周期钩子：页面加载时
onLoad((options: any)=>{
	// 如果参数中包含roomId，则获取房间订单详情
	fetchUserDetails()
	if (options.roomId) {
		orderId.value = options.roomId
		fetchRoomOrderDetail()
	}
	// 如果参数中包含orderNo，则保存订单编号
	if (options.orderNo) {
		orderNo.value = options.orderNo
	}
})

</script>
<template>
	<uni-nav-bar title="" @click-left="onClickLeft" fixed left-icon="left" :status-bar="true" :border="false"
							 background-color="#fff436"></uni-nav-bar>
	<view class="container" :style="{'--height--': height}">
		<view class="header">
			<view class="title">订单续费</view>
			<view class="header-item">
				<view class="order-time">原结束时间</view>
				<view class="order-value">{{getTime(roomOrderDetail.endTime)}}</view>
			</view>
			<view class="header-item">
				<view class="order-time">续费后时间</view>
				<view class="order-value" style="color: #FFC300">{{getTime(turnsOutTime)}}</view>
			</view>
		</view>
		<view class="body">
			<uni-segmented-control :current="current" :values="segmentedList" @clickItem="current = $event.currentIndex" styleType="text"
														 activeColor="#000000"></uni-segmented-control>
			<template v-if="current === 0">
				<view class="body-item">
					<!--			是否为会员：是-》显示 不是-》不显示	-->
					<view class="body-item-title">续费单价</view>
					<view class="body-item-value">￥{{currentTimePrice.price || 0}}/小时</view>
				</view>
				<view class="body-item">
					<view class="body-item-title">续费时长</view>
					<view style="display: flex;align-items: center;gap: 5px">
						<uni-number-box v-model="hour" @change="handleChangeHour" :step="hourStep" background="#ffeb3b" :max="maxHour" :min="minHour"/>
						小时
					</view>
				</view>
			</template>
			<template v-else>
				<scroll-view :scroll-y="true" class="scroll">
					<my-order-card :checked="true" :data="roomDetail.packageList" :createTime="roomOrderDetail.startTime"
												 :cancel-select="cancelSelect"
												 :is-renewal="true"
												 :curr-time="turnsOutTime"
												 @change-checked="handleChangeChecked"
					></my-order-card>
				</scroll-view>
			</template>
		</view>
		<view class="footer">
			<!--			团购续费-->
			<view class="group-purchase" v-if="current === 1">
				<view style="display: flex;width: 100%;justify-content: space-between;align-items: center">
					<view>团购续费
						<image src="/static/image/group.png" style="width: 48px;height: 16px" mode="aspectFit"></image>
					</view>
					<radio-group @change="()=> {
						cancelSelect = true
						handleChangeHour(0)
						getTime(turnsOutTime)
						orderType = 3
					}">
						<radio :checked="cancelSelect" ></radio>
					</radio-group>
				</view>
				<view style="display: flex;">
<!--					团购-->
					<input type="text" style="border: 1px solid #000;height: 26px" @focus="()=> {cancelSelect = true}">
					<image src="/static/image/scanCode.png" style="height: 26px;width: 26px" mode="aspectFit"></image>
				</view>
			</view>
			<!--			优惠券-->
			<view class="coupon-box">
				<view class="label">
					<view class="img">
						<image src="/static/image/coupon.png" mode="aspectFit"></image>
					</view>
					优惠券
				</view>
				<view class="value" @click="openCouponsPopup">
					<view class="coupon-name">{{coupons.name || '暂无优惠券'}}</view>
					<uni-icons type="right" size="12"></uni-icons>
				</view>
			</view>
			<!--			付款-->
			<view class="pay-box">
				<view class="details">
					需付：￥{{currentPrice}}元
				</view>
				<view class="group-button">
					<view class="wei-pay" @click="pay(1)">
						<view style="width: 20px;height: 20px;border-radius: 50%;background-color: #28C445;display: flex;align-items: center;justify-content: center;">
							<view class="image-balance"></view>
						</view>
						<text>微信支付</text>
					</view>

					<view class="balance-pay" @click="pay(2)">
						<image :src="ImageInfo.icon_yue" mode="aspectFit"></image>
						<view style="text-align: center">
							<text>余额支付</text>
							<view>(￥{{userDetails.balance}})</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		<my-coupon-popup ref="couponsPopupRef" @confirm="selectCouponChange"></my-coupon-popup>
	</view>
</template>
<style scoped lang="scss">
.container {
	position: relative;
	height: auto;
	width: 100vw;
	box-sizing: border-box;
	background-color: #f5f5f5;

	.header {
		height: 110px;
		width: calc(100% - 42px);
		padding: 0 21px 0 21px;
		background: linear-gradient(180deg, rgba(255, 241, 0, 1) 0%, #f5f5f5 100%);

		.title {
			font-size: 24px;
			font-weight: bold;
			text-align: center;
			margin-bottom: 10px;
			color: #383838;
		}

		.header-item {
			display: flex;
			justify-content: space-between;
			height: 30px;
			align-items: center;
			margin-bottom: 5px;

			.order-time {
				font-size: 16px;
				color: #66655b;
				position: relative;

				&::after {
					content: "";
					position: absolute;
					left: -9px;
					top: 50%;
					transform: translateY(-50%);
					height: 30px;
					width: 3px;
					border-radius: 4px;
					background: linear-gradient(180deg, rgba(233, 96, 13, 1) 0%, rgba(243, 146, 44, 1) 45.81%, rgba(255, 206, 80, 1) 100%);
				}
			}

			.order-value {
				font-size: 18px;
				color: #808080;
			}
		}
	}

	.body {
		height: calc(100vh - var(--height--) - 220px - 44px - 110px);
		width: 100%;
		padding: 0 21px;
		background-color: transparent;
		font-size: 16px;
		box-sizing: border-box;
		margin-bottom: 220px;
		color: #000000;
		.body-item {
			display: flex;
			align-items: center;
			justify-content: space-between;
			margin-bottom: 18px;
		}
		.scroll {
			height: calc(100vh - var(--height--) - 220px - 44px - 110px - 36px)
		}
	}

	.footer {
		width: 100%;
		height: 220px;
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		padding: 16px 9px;
		box-sizing: border-box;
		background-color: #fff;
		display: flex;
		flex-direction: column;

		.coupon-box {
			width: 100%;
			display: flex;
			height: 20px;
			justify-content: space-between;
			align-items: center;
			font-size: 12px;
			color: #333333;

			.label {
				width: 20%;
				height: auto;
				display: flex;
				gap: 5px;
				align-items: center;

				.img {
					width: 15px;
					height: 15px;
					background-color: #ffe644;
					border-radius: 3px;
					padding: 4px;
					box-sizing: border-box;
					position: relative;
					display: flex;
					justify-content: center;
					align-items: center;

					image {
						position: relative;
						width: 15px;
						height: 15px;
					}
				}
			}

			.value {
				flex: 1;
				height: 20px;
				display: flex;
				align-items: center;
				justify-content: flex-end;
				margin-left: auto;

				.coupon-name {
					color: #ff5733;
				}
			}
		}
		.pay-box {
			margin-top: auto;
			width: 100%;
			display: grid;
			grid-template-columns: 1fr 1fr;
			grid-template-rows: 1fr 1fr;
			column-gap: 10px;
			.details {
				width: 100%;
				display: flex;
				align-items: center;
				justify-content: space-between;
				color: #ff5733;
				font-size: 14px;
				.details-text{
					color: #808080;
				}
			}
			.group-button {
				width: 100%;
				display: grid;
				grid-template-columns: 1fr 1fr;
				grid-template-rows: 1fr;
				.wei-pay,.balance-pay {
					height: 53px;
					width: 100%;
					display: flex;
					align-items: center;
					justify-content: center;
					padding: 0 5px;
					box-sizing: border-box;
					font-size: 12px;
					gap: 5px;
					image {
						width: 18px;
						height: 18px;
					}
					.image-balance {
						width: 15px;
						height: 15px;
						mask-size: 100% 100%;
						mask-image: url("/static/image/weix.png");
						background-color: #ffeb3b;
					}
				}
				.wei-pay {
					background-color: #FFEB3B;
					color: #28C445;
					border-top-left-radius: 10px;
					border-bottom-left-radius: 10px;
				}
				.balance-pay {
					color: #FFEB3B;
					background-color: black;
					border-top-right-radius: 10px;
					border-bottom-right-radius: 10px;
				}
			}
		}
		.group-purchase {
			width: 100%;
			display: flex;
			flex-direction: column;
		}
	}
}
</style>