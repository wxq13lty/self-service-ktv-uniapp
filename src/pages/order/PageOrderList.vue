<script setup lang="ts">
import {ref} from 'vue'
import {getOrderList} from "@/api/home/order";
import type {AppUserGoodsOrderDTO, ParamsGood} from "@/api/types/order";
import {onShow} from "@dcloudio/uni-app";
import {TimeUtils} from "@/utils/TimeUtils";
import {cancelOrder, openCloseDoor} from "@/api/pay";
import {useAppStore} from "@/stores/app";

interface statusStr {
	statusStr: string,
	bgColor: string,
	color?: string
}

const currentTag = ref(null)
const segmentedList = ['预定订单', '商品订单']
const segmentedCurrent = ref(0)
const goodsOrderList = ref<AppUserGoodsOrderDTO[]>([])
const imagesError = ref(false)
/**
 * 获取订单状态
 * 订单状态 1、未支付 2、待消费 3、使用中 4、已完成 5、已取消
 * @returns {statusStr: string, bgColor: string}
 * */
function orderStatus(item: AppUserGoodsOrderDTO): statusStr {
	switch (item.orderStatus) {
		case 1:
			return {
				statusStr: '未支付',
				bgColor: '#FFE0B2',
				color: '#ff6924'
			}
		case 2:
			return {
				statusStr: '待消费',
				bgColor: '#e1f7ec',
				color: '#25c05a'
			}
		case 3:
			return {
				statusStr: '使用中',
				bgColor: '#fffacf',
				color: '#ff982d'
			}
		case 4:
			return {
				statusStr: '已完成',
				bgColor: '#FFFACF',
				color: '#ff982d'
			}
		case 5:
			return {
				statusStr: '已取消',
				bgColor: '#ebebeb',
				color: '#808080'
			}
		default:
			return {
				statusStr: '未知状态',
				bgColor: '#FFE0B2'
			}
	}
}
const paramsGood = ref<ParamsGood>({
	page: 1,
	size: 10,
	orderStatus: undefined,
	userId: uni.getStorageSync('loginInfo').userId,
	storeId: useAppStore().storeId!,
})
/**
 * 切换标签
 * */
function handleTag(tag: any) {
	currentTag.value = tag.value ? tag.value : null
	paramsGood.value.orderStatus = currentTag.value ? tag.value : undefined
	fetchOrderListReservation()
}

const tagStatusStrArr = [
	{
		name: '全部',
		value: null
	}
	, {
		name: '未支付',
		value: 1
	}, {
		name: '待消费',
		value: 2
	}, {
		name: '使用中',
		value: 3
	}, {
		name: '已完成',
		value: 4
	}, {
		name: '已取消',
		value: 5
	}
]



/**获取我的订单列表-预定订单*/
function fetchOrderListReservation() {
	if (!paramsGood.value.orderStatus){
		goodsOrderList.value = []
	}
	console.log('paramsGood',paramsGood.value)
	uni.showLoading({title: '加载中...'})
	getOrderList(paramsGood.value).then(res =>{
		if (res.data?.records.length === 0){
			goodsOrderList.value = []
		}else {
			goodsOrderList.value = Object.assign(goodsOrderList.value,res.data?.records)
		}
	}).finally(() => {
		uni.hideLoading()
	})
}
/**
 * 跳转详情
 * */
function goPage(id: number|undefined) {
	uni.navigateTo({ url: '/pages/home/store/room/PageStoreRoom?id=' + id })
}
/**
 * 按钮点击事件
 * @param {AppUserGoodsOrderDTO} item
 * @param {number} status 1 支付 2 开门 3 取消 4 再来一单
*/
function handleClick(item:AppUserGoodsOrderDTO,status:number){
	if (status === 1) {
	// 	TODO 支付

	} else if (status === 2) {
	// 	TODO 开门
		uni.showLoading({title: '开门中...'})
		// 判断开始时间是否超过当前时间
		if (Number(item.startTime) > new Date().getTime()){
			uni.showModal({
				title: '温馨提示',
				content: '当前订单未到预约时间，您是否确认提前开始消费？',
				success: function (res) {
					if (res.confirm){
						if (item.roomId && useAppStore().storeId){
							openCloseDoor(useAppStore().storeId,item.roomId,true).then(res => {
								console.log('开门res',res)
								fetchOrderListReservation()
							}).catch(err => {
								console.log('开门err',err)
							}).finally(() => {
								uni.hideLoading()
							})
						}else {
							uni.showToast({title: '当前订单无门店！'})
						}
					}
				}
			})
		}

	} else if (status === 3) {
	// 	 取消
		uni.showModal({
			title: '温馨提示',
			content: '取消订单将无法恢复，请确认是否取消订单？',
			success: function (res) {
				if (res.confirm){
					uni.showLoading({title: '取消中...'})
					if (item.id){
						cancelOrder(item.id).then(() =>{
								uni.hideLoading()
							uni.showToast({title: '取消成功！',icon: 'success',duration: 1500,success: function () {
									fetchOrderListReservation()
								}})
						}).catch(err =>{
								uni.showToast({title: err.msg || '取消失败！'})
						}).finally(() => {
								uni.hideLoading()
						})
					}else {
						uni.showToast({title: '订单单号错误！'})
					}

				}
			}
		})
	} else if (status === 4) {
	// 	TODO 再来一单
		uni.navigateTo({url:'/pages/home/store/index?id='+item.roomId})
	}
}
onShow(()=>{
	fetchOrderListReservation()
})
</script>
<template>
	<view class="body">
		<uni-nav-bar title="我的订单" fixed :border="false" @click-left="()=>{}" status-bar
								 backgroundColor="#fdf100"
		></uni-nav-bar>
		<tabbar :checked-index="3"/>
		<view class="segmented">
			<uni-segmented-control :values="segmentedList" :current="segmentedCurrent" styleType="text" inActiveColor="#A6A6A6" activeColor="#000000"
			@click-item="(e:any)=>{segmentedCurrent = e.currentIndex}"
			/>
		</view>
		<view class="tag-pill">
			<view v-for="(tag,index) in tagStatusStrArr" :key="index"
						class="tag-item"
						:class="{ 'active': currentTag === tag.value }"
						@click="()=>handleTag(tag)">
				{{ tag.name }}
			</view>
		</view>
		<scroll-view :scroll-y="true" :scroll-top="0" class="order-list">
			<template v-if="segmentedCurrent === 0">
				<view class="card" v-for="goods in goodsOrderList" :key="goods.id">
					<view class="card-item"  @click="goPage(goods.id)">
						<view class="header">
							<text class="store-name bold">{{goods.storeName}}</text>
							<uni-tag :text="orderStatus(goods).statusStr" :custom-style="{fontSize:'13px',border:'none',color:orderStatus(goods).color,backgroundColor:orderStatus(goods).bgColor}" circle></uni-tag>
						</view>
						<view class="reservation-time">
							<view class="start">
								<view class="hour">{{TimeUtils.formatTimestampToYearMonthDayHour(Number(goods.startTime)).hour}}</view>
								<view class="date">{{TimeUtils.formatTimestampToYearMonthDayHour(Number(goods.startTime)).year}}</view>
							</view>
							<view class="interval">
								<text>共{{goods.hours || 0}}小时</text>
								<view class="line"></view>
							</view>
							<view class="end">
								<view class="hour">{{TimeUtils.formatTimestampToYearMonthDayHour(Number(goods.endTime)).hour}}</view>
								<view class="date">{{TimeUtils.formatTimestampToYearMonthDayHour(Number(goods.endTime)).year}}</view>
							</view>
						</view>
						<view class="goods-info">
							<image :src="goods.bannerUri" mode="aspectFill" @error="()=> imagesError = true" v-if="!imagesError"></image>
							<view class="image-error" v-else>暂无图片</view>
							<view class="good-detail">
								<text class="tag-good" v-if="false">大包</text>
								<text class="room-name">{{goods.roomName}}</text>
							</view>
						</view>
						<view class="order-pay-time">
							<view class="item">
								<view class="label">下单时间</view>
								<view class="value">{{TimeUtils.timeStampToTime(goods.createTime!)}}</view>
							</view>
							<view class="item">
									<view class="label">订单编号</view>
									<view class="value">{{goods.orderNo}}</view>
							</view>
							<view class="item">
								<view class="label">下单总价</view>
								<view class="value">
									<text style="color: #D43030; font-size: 14px; font-weight: bold;margin-right: 10px">{{goods.totalAmount}}元</text>
									<view style="font-size: 12px;color: #000000;display: flex;align-items: center;justify-content: space-around">明细 <uni-icons type="right" size="15" color="#A6A6A6"></uni-icons></view>
								</view>
							</view>
						</view>
						<view class="footer">
<!--							订单状态: 2、3-->
							<view v-if="goods.orderStatus === 2 || goods.orderStatus === 3" @click.stop="handleClick(goods,2)">开门</view>
<!--							订单状态：1、2-->
							<view class="cancel" v-if="goods.orderStatus === 1 || goods.orderStatus === 2" @click.stop="handleClick(goods,3)">取消</view>
<!--							订单状态：1-->
							<view v-if="goods.orderStatus === 1" @click.stop="handleClick(goods,1)">支付</view>
<!--							订单状态：4、5-->
							<view class="one-more-order"  v-if="goods.orderStatus === 4 || goods.orderStatus === 5" @click.stop="handleClick(goods,4)">再来一单</view>
						</view>
					</view>
				</view>
			</template>
			<template v-if="segmentedCurrent === 1">
				<view class="card">
					<view class="card-item">
						<view class="header">
							<text class="store-name bold">店铺名称</text>
							<uni-tag text="待消费" :custom-style="{fontSize:'13px',border:'none',color:orderStatus({status: 2}).color,backgroundColor:orderStatus({status: 2}).bgColor}" circle></uni-tag>
						</view>
						<view class="order-pay-time">
							<view class="item">
								<view class="label">下单时间</view>
								<view class="value">2023-05-05 09:09:09</view>
							</view>
							<view class="item">
								<view class="label">订单编号</view>
								<view class="value">MK6898789489489789789</view>
							</view>
							<view class="item">
								<view class="label">下单总价</view>
								<view class="value">
									<text style="color: #D43030; font-size: 14px; font-weight: bold;margin-right: 10px">999.99元</text>
									<view style="font-size: 12px;color: #000000;display: flex;align-items: center;justify-content: space-around">明细 <uni-icons type="right" size="15" color="#A6A6A6"></uni-icons></view>
								</view>
							</view>
						</view>
						<view class="footer">
							<!--							订单状态: 2、3-->
							<view>开门</view>
							<!--							订单状态：1、2-->
							<view class="cancel">取消</view>
							<!--							订单状态：1-->
							<view>支付</view>
							<!--							订单状态：4、5-->
							<view class="one-more-order">再来一单</view>
						</view>
					</view>
				</view>
			</template>
		</scroll-view>
	</view>
</template>
<style scoped lang="scss">
.body {
	width: 100vw;
	height: 100vh;
	display: flex;
	flex-direction: column;
	background: #f5f5f5;

	:deep(.uni-nav-bar-text) {
		font-size: 16px;
	}

	:deep(.uni-navbar--fixed) {
		top: 0;
	}

	.segmented {
		background-color: #fdf100;
	}

	.tag-pill {
		min-width: 100%;
		height: auto;
		display: flex;
		flex-direction: row;
		flex-wrap: nowrap;
		gap: 5px;
		padding: 9px 11px;
		box-sizing: border-box;
		background-color: #ffffff;
		overflow-x: auto;
		margin-bottom:12px;


		.tag-item {
			padding: 6px 12px;
			border-radius: 20px;
			font-size: 16px;
			color: #F5F5F5;
			background-color: #A6A6A6;
			cursor: pointer;
			transition: all 0.3s;
			white-space: nowrap;

			&.active {
				background-color: #fdf100;
				color: #383838;
				font-size: 18px;
				box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
			}
		}
	}
	.order-list {
		width: 100%;
		height: calc(100vh - 270px);
		padding: 0 10px;
		box-sizing: border-box;
		position: relative;
		.card {
			width: 100%;
			height: auto;
			padding: 13px;
			box-sizing: border-box;
			position: relative;
			background-color: white;
			border-radius: 8px;
			box-shadow: 0px 2px 4px  rgba(0, 0, 0, 0.25);
			margin-bottom: 8px;
			.card-item{
				width: 100%;
				height: 100%;
				position: relative;
				margin-bottom: 11px;
				.header {
					display: flex;
					justify-content: space-between;
					align-items: center;
					padding-bottom: 11px;
					border-bottom: 1px solid #CCCCCC;
					margin-bottom: 11px;
					.store-name {
						font-size: 16px;
						&.bold {
							font-weight: bold;
						}
					}
				}

				.goods-info{
					width: 100%;
					height: auto;
					padding: 8px 0 8px 10px;
					box-sizing: border-box;
					border-radius: 4px;
					margin-bottom: 11px;
					display: flex;
					align-items: center;
					justify-content: space-between;
					background-color: #f5f5f5;

					image{
						width: 50px;
						height: 50px;
						border-radius: 4px;
						margin-right: 12px;
					}
					.image-error {
						width: 50px;
						height: 50px;
						display: flex;
						align-items: center;
						justify-content: center;
						color: #dfdfdf;
						background-color: #a5a5a5;
						font-size: 10px;
						border-radius: 4px;
						margin-right: 12px;
					}
					.good-detail{
						flex: 1;
						height: 50px;
						.tag-good {
							padding: 2px 8px;
							box-sizing: border-box;
							border-radius: 4px;
							font-size: 12px;
							margin-right: 5px;
							background-color: #383838;
							color: #ffffff;
						}
						.room-name{
							font-weight: bold;
							font-size: 16px;
						}
					}
				}


				.order-pay-time {
					width: 100%;
					height: auto;
					font-size: 14px;
					border-top: 1px solid #CCCCCC;
					border-bottom:  1px solid #CCCCCC;
					margin-bottom: 10px;
					color: #000000;
					.item {
						display: flex;
						justify-content: space-between;
						align-items: center;
						margin: 11px 0;
						.label {
							width: 40%;
						}
						.value{
							width: 60%;
							display: flex;
							justify-content: flex-end;
							align-items: center;
						}
					}
				}
				.footer {
					width: 100%;
					display: flex;
					justify-content: flex-end;
					align-items: center;
					gap: 21px;
					view{
						width: 75px;
						height: 32px;
						display: flex;
						justify-content: center;
						align-items: center;
						border-radius: 8px;
						font-size: 14px;
						background: linear-gradient(90deg, rgba(255, 242, 128, 1) 30%,  rgba(255, 230, 0, 1) 100%);
					}
					.cancel,.one-more-order{
						background: linear-gradient(90deg, rgba(232, 232, 232, 1) 30%, rgba(212, 212, 212, 1) 100%);
					}
				}
			}
		}
	}
	.reservation-time{
		width: 100%;
		display: flex;
		justify-content: space-between;
		align-items: center;
		height: 50px;
		margin-bottom: 11px;
		color: #000000;
		text-align: center;
		.interval  {
			width: 30%;
			text-align: center;
			text {
				font-size: 18px;
			}
			.line {
				width: 100%;
				border-bottom: 5px dashed #333333;
			}
		}
		.start,.end {
			height: 50px;
			display: flex;
			flex-direction: column;
			justify-content: space-between;
			align-items: center;
			.hour {
				font-size: 24px;
				font-weight: bold;
			}
			.date {
				font-size: 14px;
			}
		}
	}
}
</style>