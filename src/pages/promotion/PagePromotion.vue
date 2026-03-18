<script setup lang="ts">
import Tabbar from "@/components/tabbar/tabbar.vue";
import {ref} from "vue";
import MemberCard from "@/components/my/memberCard/memberCard.vue";
import {onShow} from "@dcloudio/uni-app";
import {payWeixinHalfScreen} from "@/utils/payment";
import {getUserInfo} from "@/api/my";
import {useAppStore} from "@/stores/app";
import {balanceOrderAdd} from "@/api/pay";
const height = uni.getSystemInfoSync().statusBarHeight + 'px';
const items = ref<string[]>(['会员充值', '优惠卡券'])
const current = ref<number>(0)
const userInfo = ref<any>({})
const isErrorImage = ref(false)
function handleChangeSegmented(index: number){
	current.value = index
}
function fetchUserInfo(){
	uni.showLoading({title: '加载中...'})
	getUserInfo(Number(useAppStore().storeId)).then(res => {
		userInfo.value = res.data
	}).catch(err => {
		console.log(err)
	}).finally(() => {
			uni.hideLoading()
	})
}
function handleError(){
	isErrorImage.value = true
}
onShow(()=>{
	fetchUserInfo()
})
</script>
<template>
	<view class="PageMy">
		<uni-nav-bar fixed statusBar :shadow="false" :border="false" title="优惠中心" backgroundColor="#fdf100"/>
		<view class="page-body" :style="{height:`calc(100vh - ${height} - 96px - 44px)`}">
			<view class="tabs">
				<view v-for="(i,index) in items" :key="i" class="tab-item" @click="handleChangeSegmented(index)">
					<text :class="[index === current ? 'active' : '']">{{i}}</text>
				</view>
			</view>
			<view class="user-box">
				<view class="user-bg-color"></view>
				<view class="user-info">
					<view class="user">
						<view class="avatar-box">
							<view class="avatar-image">
								<image v-if="isErrorImage" :src="userInfo.avatarUri" mode="aspectFit" @error="()=>handleError"></image>
								<image v-else src="https://img.js.design/assets/img/647327676bd57be525ac8e80.png" mode="aspectFit"></image>
							</view>
							<view class="info">
								<view class="name">{{userInfo.nickname}}</view>
								<view class="phone">{{userInfo.phone}}</view>
							</view>
						</view>
						<view class="accountBalance">
							<view class="item">
								<view class="value">￥{{userInfo.balance}}</view>
								<view class="label">我的余额</view>
							</view>
							<view class="item">
								<view class="value">{{userInfo.coupon}}</view>
								<view class="label">我的卡券</view>
							</view>
						</view>
					</view>
				</view>
			</view>
			<button @click="()=>{
				balanceOrderAdd({
				ruleId:1,
				}).then(res => {
						payWeixinHalfScreen(res.data.orderNo,'release').then(res => {
							console.log(res)
						})
				})
			}" type="primary">师傅</button>

		</view>
		<tabbar :checked-index="1" />
	</view>
</template>
<style lang="scss" scoped>
.PageMy {
	width: 100vw;
	height: 100vh;
	:deep(.uni-nav-bar-text){
		font-size: 16px;
	}
	.page-body {
		width: 100vw;
		display: flex;
		flex-direction: column;
		align-items: center;
		background: #f5f5f5;
	}
	.tabs {
		width: 100%;
		height: 46px;
		background: #fdf100;
		display: flex;

		justify-content: space-around;
		.tab-item {
			width: 50%;
			height: 100%;
			text-align: center;

			& > text {
				color: #a6a6a6;
				padding-bottom: 10px;
				border-bottom: 2px solid transparent;
			}
			& >  text.active {
				color: black;
				border-bottom: 2px solid #000;
			}
		}
	}
	.user-box {
		width: 100%;
		height: 142px;
		position: relative;
		.user-bg-color {
			width: 100%;
			height: calc(142px / 2);
			background: #fdf100;
		}
		.user-info {
			position: absolute;
			width: calc(100% - 20px);
			height: 100%;
			top: 50%;
			left: 50%;
			transform: translate(-50%, -50%);
			background: transparent;
			.user {
				position: relative;
				height: 100%;
				width: 100%;
				border-radius: 8px;
				background: white;
				padding: 5px 9px;
				box-sizing: border-box;
				display: flex;
				flex-direction: column;
				.avatar-box {
					display: flex;
					align-items: center;
					height: 59px;
					width: auto;
					gap: 10px;
					.avatar-image {
						width: 59px;
						height: 59px;
						image {
							width: 100%;
							height: 100%;
							border-radius: 50%;
						}
					}
					.info {
						height: 59px;
						width: auto;
						display: flex;
						flex-direction: column;
						justify-content: space-around;
						.name {
							font-size: 18px;
							font-weight: bold;
						}
					}
				}
				.accountBalance {
					display: flex;
					align-items: center;
					justify-content: space-between;
					margin-top: 7px;
					flex: 1;
					background: #f5f5f5;
					border-radius: 8px;
					.item {
						width: 50%;
						height: 100%;
						display: flex;
						flex-direction: column;
						justify-content: center;
						text-align: center;
						.value {
							font-size: 26px;
							font-weight: bold;
							color: #d43030;
						}
						.label{
							font-size: 14px;
							color: black;
						}
					}
				}
			}
		}
	}
}

</style>