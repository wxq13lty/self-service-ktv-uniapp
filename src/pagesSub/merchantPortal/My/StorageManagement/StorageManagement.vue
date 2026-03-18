<script setup lang="ts">
import { getDepositList} from "@/api/deposit";
import {ref} from "vue";
import type { DepositRecordList} from "@/api/types/deposit";
import Card from "@/pagesSub/merchantPortal/My/StorageManagement/card.vue";
import {useAppStore} from "@/stores/app";
import {getUserList} from "@/api/admin/userManagement";
import {onShow} from "@dcloudio/uni-app";
import {ImageInfo} from "@/utils/ImageInfo";
const height =  uni.getSystemInfoSync().statusBarHeight + 'px'
function navBack() {
	uni.navigateBack({
		delta: 1, // 返回层级
	})
}

// 响应式变量：押金记录列表
const listData = ref<DepositRecordList[]>([])


// 响应式变量：查询手机号
const phone = ref<number|null>(null)

/**
 * 根据手机号搜索用户
 */
function search() {
	console.log(phone.value)
	if (phone.value){
		// 调用用户列表API查询用户
		getUserList({page: 1, pageSize: 1, storeId: useAppStore().storeId!, phone:phone.value.toString()}).then(res =>{
			if (res && res.data && res.data?.list.length > 0){
				// 找到用户后查询其押金记录
				fetchDepositList(res.data.list[0].id)
			}
		})
	}
}

/**
 * 获取用户的押金记录列表
 * @param id - 用户ID
 */
function fetchDepositList(id: number|undefined = undefined){
	getDepositList({
		depositDetailList: [], // 空详情列表
		userId: id, // 用户ID
		storeId: useAppStore().storeId!, // 店铺ID
		page: 1, // 页码
		size: 10 // 每页数量
	}).then(res =>{
		if (res && res.data && res.data.records.length > 0){
			listData.value = res.data.records.filter(item=>item.details.length > 0)// 设置押金记录列表
		}
	})
}
/**
 * 获取商品取出列表
 */
function handleGetGoods(id:number|undefined = undefined) {
	uni.navigateTo({
		url: '/pagesSub/merchantPortal/My/StorageManagement/RetrieveStorage/RetrieveStorage?id='+ id
	})
}
/**新增寄存*/
function handleAddStorage() {
	uni.navigateTo({
		url: '/pagesSub/merchantPortal/My/StorageManagement/AddStorage/AddStorage'
	})
}
onShow(()=>{
	fetchDepositList()
})
</script>
<template>
	<view class="body">
		<uni-nav-bar title="寄存管理" fixed back status-bar :border="false" backgroundColor="#fdf100" leftIcon="arrow-left" @click-left="navBack"></uni-nav-bar>
		<view class="controller" :style="{top:`calc(${height} + 44px)`}">
			<button @click="handleAddStorage">新增寄存</button>
			<button @click="handleGetGoods">商品取出</button>
		</view>
		<view :style="{minHeight:`calc(100vh - ${height} - 44px - 74px)`,marginTop:`calc(${height} + 44px)`}" class="content-box">
			<view class="h2">
				<view class="p">寄存查询</view>
				<view class="bg"></view>
			</view>
			<view class="search-box">
				<input type="number" class="search" placeholder="请输入手机号" v-model="phone">
				<button class="submit" @click="search">查询</button>
				<button class="reset" @click="phone = null">重置</button>
			</view>
			<template v-if="listData.length > 0">
				<view v-for="item in listData" :key="item.id" @click="handleGetGoods(item.id)">
					<card :isNumberBox="false" :details="item?.details" :nickname="item?.storeName || ''" :expireTime="item?.expireTime || ''"></card>
				</view>
			</template>
			<template v-else>
				<view class="empty" :style="{minHeight:`calc(100vh - ${height} - 44px - 85px)`}">
					<image :src="ImageInfo.ImageShoppingCartEmpty" mode="aspectFit" style="width: 400rpx;height: 400rpx"></image>
					<view>暂无数据</view>
				</view>
			</template>
		</view>
	</view>
</template>
<style lang="scss" scoped>
.body{
	width: 100vw;
	height: 100vh;
	box-sizing: border-box;
	position: relative;
	background-color: #f5f5f5;
	:deep(.uni-nav-bar-text){
		font-size: 17px;
	}
	wx-button {
		all: unset;
	}
	button{
		&::after{
			all: unset;
		}
	}
	.content-box {
		width: 100vw;
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: flex-start;
		align-items: center;
		background: inherit;
		padding-bottom: 20px;
		.h2 {
			width: 100%;
			height: 30px;
			padding: 0 10px;
			box-sizing: border-box;
			position: relative;
			margin-top: 18px;
			margin-bottom: 6px;
			.p{
				font-size: 18px;font-weight: bold;
				position: relative;
				z-index: 1;
			}
			.bg {
				content: "";
				position: absolute;
				left: 2px;
				top: 14px;
				padding: 0 10px;
				box-sizing: border-box;
				width: 71px;
				height: 10px;
				opacity: 1;
				border-radius: 20px;
				background: linear-gradient(270deg, rgba(255, 235, 59, 1) 0%, rgba(255, 235, 59, 0) 100%);
				z-index: 0;
			}
		}
		.search-box {
			width: 100%;
			height: auto;
			display: grid;
			grid-template-columns: 3fr 1fr 1fr;
			align-items: center;
			padding: 0 10px;
			box-sizing: border-box;
			gap: 10px;
			.search {
				height: 30px;
				border-radius: 8px;
				padding-left: 1em;
				font-size: 14px;
				background: #fff;
				&::placeholder{
					font-size: 14px;
				}
			}
			.submit, .reset {
				height: 30px;
				border-radius: 15px;
				font-size: 14px;
				display: flex;
				justify-content: center;
				align-items: center;
				background: #ffeb3b;
				&::after{
					all: unset;
				}
			}
			.reset{
				background: #E5E5E5;
			}
		}
		.empty {
			width: inherit;
			height: inherit;
			display: flex;
			flex-direction: column;
			justify-content: center;
			align-items: center;

		}
	}
	.controller {
		width: 100%;
		height: 74px;
		display: flex;
		justify-content: space-around;
		align-items: center;
		position: fixed;
		z-index: 10;
		background: #fdf100;
		button {
		height: 42px;
			font-size: 18px;
			display: flex;
			justify-content: center;
			align-items: center;
			padding: 8px 13px;
			box-sizing: border-box;
			border-radius: 5px;
			background: #FFFFFF;
		}
	}

}
</style>