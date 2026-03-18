<script setup lang="ts">
import {onLoad} from "@dcloudio/uni-app";
import {addDeposit, getDepositDetails, getDepositList} from "@/api/deposit";
import {ref} from "vue";
import type {DepositDetailItem, DepositItem, DepositRecordList} from "@/api/types/deposit";
import Card from "@/pagesSub/merchantPortal/My/StorageManagement/card.vue";
import {useAppStore} from "@/stores/app";
import {getUserList} from "@/api/admin/userManagement";
import {ImageInfo} from "@/utils/ImageInfo";
const height =  uni.getSystemInfoSync().statusBarHeight + 'px'
function navBack() {
	uni.navigateBack({
		delta: 1, // 返回层级
	})
}

// 响应式变量：过期时间
const expireTime = ref<string>('');
// 响应式变量：用户昵称
const nickname = ref<string>('')
// 响应式变量：押金详情列表
const details = ref<DepositDetailItem[]>([])
// 响应式变量：父级ID（用于关联多条记录）
const parentId = ref<number>(0)
// 响应式变量：选择的商品总数量
const total= ref(0)
// 响应式变量：选择的商品种类数
const totalGoods = ref(0)
// 使用 Map 存储选中的商品ID及其数量
const map = new Map()
// 响应式变量：押金记录列表
const listData = ref<DepositRecordList[]>([])

/**
 * 处理商品数量变化
 * @param e - 变化后的数量
 * @param id - 商品详情ID
 * @param pid - 父级记录ID
 */
function handNumber(e: number, id: number | undefined, pid: number | undefined) {
	if (id !== undefined && pid !== undefined) {
		// 如果切换了不同的父级记录
		if (parentId.value !== pid) {
			map.clear()
			parentId.value = pid

			// 初始化当前记录的所有商品数量
			if (listData.value.length > 0) {
				const goods = listData.value.find(item => item.id === pid)
				if (goods) {
					goods.details.forEach(item => {
						// 存储数量，而不是整个对象
						map.set(item.id, item.totalNum)
					})
				}
			}
		}

		// 更新选中商品的数量
		if (e === 0) {
			map.delete(id)
		} else {
			map.set(id, e)  // 直接存储数量值
		}

		// 重新计算总数量和商品种类数
		total.value = 0
		map.forEach((quantity) => {
			total.value += quantity  // 直接累加数量
		})
		totalGoods.value = map.size
	}
}


/**
 * 获取存取详情
 * @param id - 存取记录ID
 */
async function fetchDepositDetails(id:number) {
	const res = await getDepositDetails(id)
	if (res && res.data) {
		details.value = res.data.details // 设置详情列表
		expireTime.value = res.data.expireTime || '' // 设置过期时间
		nickname.value = res.data.storeName || '' // 设置用户昵称
		parentId.value = res.data.id || 0 // 设置父级ID
		// 初始化每个商品的数量
		details.value.forEach((item) => {
			handNumber(item.totalNum,item.id, res?.data?.id)
		})
	}
}

/**
 * 提交取出操作
 */
function handleSubmit() {
	uni.showModal({
		title: '提示',
		content: '确定要取出吗？',
		confirmText: '确定',
		cancelText: '取消',
		success: function (res) {
			if (res.confirm) {
				const uid = uni.getStorageSync('loginInfo').userId
				const sid = useAppStore().storeId

				// 从 map 中构建要取出的商品列表
				const selectedDetails: DepositDetailItem[] = []

				// 调试信息
				console.log('当前map内容:', Array.from(map.entries()))
				console.log('当前details.value:', details.value)
				console.log('当前listData:', listData.value)

				map.forEach((quantity, detailId) => {
					// 根据当前显示的数据源查找商品详情
					let originalDetail: DepositDetailItem | undefined

					if (listData.value.length > 0) {
						// 如果是从listData显示的数据，遍历所有记录查找
						for (const record of listData.value) {
							const found = record.details.find(d => d.id === detailId)
							if (found) {
								originalDetail = found
								break
							}
						}
					} else if (details.value.length > 0) {
						// 如果是从details显示的数据
						originalDetail = details.value.find(d => d.id === detailId)
					}

					if (originalDetail) {
						selectedDetails.push({
							...originalDetail,
							id: undefined,
							totalNum: quantity  // quantity 就是选中的数量
						})
					} else {
						console.warn(`未找到ID为 ${detailId} 的商品详情`)
					}
				})

				console.log('selectedDetails:', selectedDetails)

				if (selectedDetails.length === 0) {
					uni.showToast({
						title: '请选择要取出的商品',
						icon: 'none',
						duration: 2000
					})
					return
				}

				const obj: DepositItem = {
					userId: uid,
					storeId: sid,
					state: 1,
					type: 2,
					depositDetailList: selectedDetails,
					id: undefined,
					parentId: parentId.value,
				}

				console.log('提交数据:', obj)

				addDeposit(obj).then(re => {
					if (re.code === 0) {
						uni.showToast({
							title: '取出成功',
							icon: 'success',
							duration: 2000
						})
						navBack()
					}
				}).catch(err => {
					console.error('提交失败:', err)
					uni.showToast({
						title: '取出失败',
						icon: 'none',
						duration: 2000
					})
				})
			}
		}
	})
}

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
function fetchDepositList(id: number){
	getDepositList({
		depositDetailList: [], // 空详情列表
		userId: id, // 用户ID
		storeId: useAppStore().storeId!, // 店铺ID
		page: 1, // 页码
		size: 10 // 每页数量
	}).then(res =>{
		if (res && res.data && res.data.records.length > 0){
			listData.value = res.data.records.filter(item=>item.details.length > 0)// 设置押金记录列表
			console.log('获取到的押金记录:', listData.value)

			// 如果只有一条记录，自动选中它
			if (listData.value.length === 1) {
				const record = listData.value[0]
				parentId.value = record.id!
				map.clear()
				record.details.forEach(item => {
					if (item.id) {
						map.set(item.id, item.totalNum)
					}
				})

				// 更新总数
				total.value = 0
				map.forEach((quantity) => {
					total.value += quantity
				})
				totalGoods.value = map.size
			}
		}
	})
}
onLoad(function (options){
	if (options?.id && options.id !== 'undefined' || options?.id && options.id !== '[object Object]'){
		if (!isNaN(Number(options.id)))
		{
			fetchDepositDetails(Number(options.id)) // 如果传入了id，获取对应的押金详情
		}
	}
})
</script>
<template>
	<view class="body">
		<uni-nav-bar title="商品取出" back status-bar :border="false" backgroundColor="#fdf100" leftIcon="arrow-left" @click-left="navBack"></uni-nav-bar>
		<view :style="{minHeight:`calc(100vh - ${height} - 44px - 85px)`}" class="content-box">
			<view class="h2">
				<view class="p">寄存查询</view>
				<view class="bg"></view>
			</view>
			<view class="search-box">
				<input type="number" class="search" placeholder="请输入手机号" v-model="phone">
				<button class="submit" @click="search">查询</button>
				<button class="reset" @click="phone = null">重置</button>
			</view>
			<view v-if="listData.length < 1 && details.length > 0">
				<card :details="details" :nickname="nickname" :expireTime="expireTime" @change="handNumber"></card>
			</view>
			<view v-else-if="listData.length > 0">
				<view v-for="item in listData" :key="item.id">
					<card :details="item?.details" :nickname="item?.storeName || ''" :expireTime="item?.expireTime || ''" @change="(e:number,id:number|undefined)=>handNumber(e,id,item.id)"></card>
				</view>
			</view>
			<view v-else>
				<view class="empty" style="display: flex;flex-direction: column;align-items: center;justify-content: center;height: 50vh;">
					<image :src="ImageInfo.ImageShoppingCartEmpty" mode="aspectFit" style="width: 400rpx;height: 400rpx"></image>
					<view style="color: #999999">暂无数据</view>
				</view>
			</view>
		</view>
		<view class="footer">
			<view class="selecte-number">
				<text style="font-size: 12px;color: #a6a6a6">已选择{{totalGoods}}种商品</text>
				<view style="font-size: 14px;color: #ff5733">共{{total}}件</view>
			</view>
			<button @click="handleSubmit">确认取出</button>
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
		padding-bottom: 90px;
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: flex-start;
		align-items: center;
		background: inherit;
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
	}
	.footer {
		width: 100%;
		height: 85px;
		display: flex;
		padding: 0 10px;
		box-sizing: border-box;
		justify-content: space-between;
		align-items: center;
		background: white;
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		z-index: 999;
		.selecte-number {
			height: 43px;
			display: flex;
			flex-direction: column;
			align-items: start;
			justify-content: space-around;
		}
		button {
			width: 100px;
			height: 43px;
			opacity: 1;
			border-radius: 8px;
			background: linear-gradient(90deg, #FFF280 0%, #FFF48C 100%, #FFE600 100%);
			display: flex;
			justify-content: center;
			align-items: center;
		}
	}
}
</style>