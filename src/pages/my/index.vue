<script setup lang="ts">
import { onLoad, onShow } from '@dcloudio/uni-app'
import { ref } from 'vue'
import { getUserInfo, logout } from '@/api/my'
import ButtomIcon from '@/components/buttomIcon/buttomIcon.vue'
import CommonFunctions from '@/components/my/commonFunctions/commonFunctions.vue'
import MemberCard from '@/components/my/memberCard/memberCard.vue'
import UpgradePopup from '@/components/my/upgradePopup/upgradePopup.vue'
import UserInfoComp from '@/components/my/userInfo/userInfo.vue'
import Navbar from '@/components/navbar/navbar.vue'
import { useAppStore } from '@/stores/app'
import { isLoggedIn, setManualLogout } from '@/utils'
// 用户数据类型
// interface User {
// 	nickname: string
// 	phone: string
// 	avatar: string
// 	balance: number
// 	storeBalance: number
// 	points: number
// 	merchantPortal: boolean// 是否商户
// 	userId: string // 用户ID
// 	level: number | null
// 	growUp: number | null
// }
// 页面展示的用户信息仅在已登录时才使用本地缓存兜底，避免游客态误显示旧数据
const userInfo = ref(isLoggedIn() ? (uni.getStorageSync('loginInfo') || {}) : {})
const showUpgradePopup = ref(false)
const newMemberInfo = ref(null)
const appStore = useAppStore()

function goMerchantPortal() {
	uni.navigateTo({
		url: '/pagesSub/merchantPortal/merchantPortal'
	})
}

// 清理本地登录态，供退出登录成功后统一复用
function clearLoginState() {
	setManualLogout(true)
	uni.removeStorageSync('token')
	uni.removeStorageSync('loginInfo')
	appStore.setStoreId(null)
	appStore.setMerchantStoreId(null)
	appStore.setAdminStore(null)
	userInfo.value = {}
}

function handleLogout() {
	uni.showModal({
		title: '提示',
		content: '确认退出登录吗？',
		success: async ({ confirm }) => {
			if (!confirm) return

			try {
				const res = await logout()
				if (res.code !== 0) {
					uni.showToast({
						title: res.msg || '退出失败，请重试',
						icon: 'none'
					})
					return
				}

				clearLoginState()
				uni.reLaunch({
					url: '/pages/login/index'
				})
			} catch (error) {
				console.log('登出接口调用失败:', error)
				uni.showToast({
					title: '退出失败，请检查网络后重试',
					icon: 'none'
				})
			}
		}
	})
}

function promptLogin() {
	uni.showModal({
		title: '提示',
		content: '该功能需要登录后使用，是否前往登录？',
		success: ({ confirm }) => {
			if (!confirm) return
			uni.navigateTo({
				url: '/pages/login/index'
			})
		}
	})
}

function handleAuthAction() {
	if (isLoggedIn()) {
		handleLogout()
		return
	}

	uni.navigateTo({
		url: '/pages/login/index'
	})
}

function handleCollaboration() {
	if (!isLoggedIn()) {
		promptLogin()
		return
	}

	uni.navigateTo({
		url: '/pages/my/collaboration/collaboration'
	})
}

onLoad(() => {
	uni.hideTabBar()
})

onShow(() => {
	// 游客模式下不请求个人中心接口，直接展示空态
	if (!isLoggedIn()) {
		userInfo.value = {}
		return
	}

	const sid = appStore.storeId
	if (sid === null) return
	getUserInfo(sid).then((res) => {
		userInfo.value = res.data
	}).catch((err) => {
		console.log(err)
	})
})
</script>

<template>
	<view class="app-container">
		<Navbar title="个人中心" :back="false" />
		<view class="page-wrapper">
			<UserInfoComp :user-data="userInfo" />
			<MemberCard v-if="isLoggedIn()" :grow-up="userInfo?.level" :store-name="userInfo.storeName" />
			<view class="collaboration" @click="handleCollaboration">
				<view class="leftcontent">
					<text class="shop">全国门店超100+ 已覆盖10座城市</text>
					<text class="hotline">品牌热线：400-100-1001</text>
				</view>
				<view class="rightContent">
					我要合作
				</view>
			</view>
			<CommonFunctions />
			<view v-if="isLoggedIn()" class="merchantPortal" @click="goMerchantPortal">
				<image class="left-icon" src="@/static/image/my/merchantPortalicon.png" mode="aspectFit" />
				<text>商户管理入口</text>
				<image class="right-icon" src="@/static/image/my/right.png" mode="aspectFill" />
			</view>
			<view class="logout" @click="handleAuthAction">{{ isLoggedIn() ? '退出登录' : '登录' }}</view>
			<ButtomIcon />
		</view>
		<UpgradePopup v-if="newMemberInfo" :visible="showUpgradePopup" :member-info="newMemberInfo"
			@close="showUpgradePopup = false" />
		<tabbar />
	</view>
</template>

<style lang="scss" scoped>
.logout {
	width: 690rpx;
	max-width: 100%;
	height: 96rpx;
	border-radius: 24rpx;
	background-color: #E6E6E6;
	display: flex;
	justify-content: center;
	align-items: center;
	margin: 40rpx auto;
	font-size: 32rpx;
	font-weight: 400;
}

.app-container {
	display: flex;
	flex-direction: column;
	height: 100vh;
	background: rgba(245, 245, 245);
	box-sizing: border-box;
}

.page-wrapper {
	background-color: transparent;
	box-sizing: border-box;
	position: relative;
	z-index: 10;
	flex-direction: column;
	justify-items: center;
	flex: 1;
	overflow-y: scroll;
	padding: 0 20rpx 240rpx;
	box-sizing: border-box;

	// 合作
	.collaboration {
		height: 164rpx;
		border-radius: 20rpx;
		background-image: url('https://img.js.design/assets/img/6916690f69321945f329d1d3.jpg#06a1f778073ab8e8f1576859b9f25427');
		background-size: cover;
		background-position: center center;
		display: flex;
		flex-wrap: nowrap;
		justify-content: space-between;
		align-items: center;
		box-sizing: border-box;
		padding: 26rpx 22rpx 20rpx 26rpx;
		color: rgba(255, 255, 255, 1);
		margin-top: 30rpx;

		.leftcontent {
			display: flex;
			flex-direction: column;
			justify-content: space-around;

			.shop {
				font-size: 32rpx;
				font-weight: 700;
				line-height: 44rpx;
			}

			.hotline {
				margin-top: 6rpx;
				font-size: 28rpx;
				font-weight: 400;
				line-height: 40rpx;
			}
		}

		.rightContent {
			width: 158rpx;
			height: 54rpx;
			background: rgba(255, 255, 255, 1);
			border-radius: 132rpx;
			font-size: 28rpx;
			font-weight: 400;
			line-height: 54rpx;
			color: rgba(51, 51, 51, 1);
			text-align: center;
			box-shadow: 0 4rpx 0 rgba(242, 203, 105, 0.6);
		}
	}

	// 商户入口
	.merchantPortal {
		margin-top: 30rpx;
		width: 100%;
		min-height: 98rpx;
		background: $uni-color-yellow;
		border-radius: 20rpx;
		display: flex;
		align-items: center;
		box-sizing: border-box;
		padding: 24rpx 16rpx 24rpx 26rpx;

		.left-icon {
			width: 48rpx;
			height: 48rpx;
		}

		>text {
			margin-left: 12rpx;
			font-size: 32rpx;
			font-weight: 400;
			line-height: 38rpx;
			color: $uni-color-text-black;
		}

		.right-icon {
			margin-left: auto;
			width: 18rpx;
			height: 32rpx;
		}
	}
}
</style>