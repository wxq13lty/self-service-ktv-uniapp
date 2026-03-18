<script lang="ts" setup>
import { onShow } from '@dcloudio/uni-app'
import { onMounted, ref } from 'vue'

withDefaults(defineProps<IProps>(), {
	checkedIndex: -1,
	isFixed: true
})

// 存储当前激活的路径
const activePath = ref('/pages/home/index')

// 获取当前页面路径的函数
function getActivePath() {
	const pages = getCurrentPages()
	if (pages.length) {
		// 注意：pages[].route 通常不带前面的 /，所以这里手动加上
		activePath.value = `/${pages[pages.length - 1].route}`
	}
}

interface IProps {
	checkedIndex?: number
	isFixed?: boolean
}

// 在页面挂载和每次显示时，都更新一次状态
onMounted(() => {
	getActivePath()
})
onShow(() => {
	getActivePath()
})

function switchTab(path: string) {
	uni.switchTab({ url: path })
}

function navToCode() {
	// 手动设置一下 activePath，虽然跳转后 onShow 也会触发获取，但这样响应更快
	activePath.value = '/pages/requestSong/index'
	uni.switchTab({ url: '/pages/requestSong/index' })
}

const mStyle = {
	// position:props.isFixed? 'fixed' : 'absolute',
}
</script>

<template>
	<view class="tabbar" :style="mStyle">
		<view class="tabbar-item" @click="switchTab('/pages/home/index')">
			<image v-if="activePath === '/pages/home/index' || checkedIndex === 0"
				src="https://img.js.design/assets/img/691ebc05b5e8b987e5c3adfd.png#6444a4145869aaebc278ca083233b28e"
				mode="aspectFit" />
			<image v-else src="https://img.js.design/assets/img/691ebc7cbad414f8195c4993.png#dbd2b1a92826c3917f01b8659fc3c85d"
				mode="aspectFit" />
			<view :class="{ active: activePath === '/pages/home/index' || checkedIndex === 0 }">首页</view>
		</view>

		<view class="tabbar-item" @click="switchTab('/pages/promotion/PagePromotion')">
			<image v-if="activePath === '/pages/promotion/PagePromotion' || checkedIndex === 1"
				style="width: 23px;height: 23px;"
				src="https://img.js.design/assets/img/691ec987d56431f9d6f4634b.png#3f3284df272e711a8247062f3f6c4afc"
				mode="aspectFit" />
			<image v-else style="width: 23px;height: 23px;"
				src="https://img.js.design/assets/img/691ec987d56431f9d6f4634b.png#3f3284df272e711a8247062f3f6c4afc"
				mode="aspectFit" />
			<view :class="{ active: activePath === '/pages/promotion/PagePromotion' || checkedIndex === 1 }">优惠</view>
		</view>

		<view class="mid-button" :class="{ 'mid-active': activePath === '/pages/requestSong/index' || checkedIndex === 2 }"
			@click="navToCode">
			<view class="circle-button">
				<image src="https://img.js.design/assets/img/68e8c85dcbf9ed22719f8f0b.png#a863e0e08930f4404bca91a32f4b2e06"
					mode="aspectFit" />
			</view>
			<view class="mid-text">点歌</view>
		</view>

		<view class="tabbar-item" @click="switchTab('/pages/order/PageOrderList')">
			<image v-if="activePath === '/pages/order/PageOrderList' || checkedIndex === 3"
				src="https://img.js.design/assets/img/691ebc83b5e8b987e5c3da84.png#676b4de0c0c6e94fb399fdb56ac4925f"
				mode="aspectFit" />
			<image v-else src="https://img.js.design/assets/img/691ebbb050134c201fa3d0cd.png#e089994c98f05dbf52d6bb27236c0baf"
				mode="aspectFit" />
			<view :class="{ active: activePath === '/pages/order/PageOrderList' || checkedIndex === 3 }">订单</view>
		</view>

		<view class="tabbar-item" @click="switchTab('/pages/my/index')">
			<image v-if="activePath === '/pages/my/index' || checkedIndex === 4"
				src="https://img.js.design/assets/img/691ebd3dd56431f9d6f09002.png#b6d7fad72a7d1a561580aca13d1061bb"
				mode="aspectFit" />
			<image v-else src="https://img.js.design/assets/img/68da4e9937bf0cc7b90fea19.png#3538a965635c939a41a3822ed22904a5"
				mode="aspectFit" />
			<view :class="{ active: activePath === '/pages/my/index' || checkedIndex === 4 }">我的</view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
.tabbar {
	width: 100%;
	height: 106px;
	display: flex;
	align-items: center;
	background-image: url("@/static/image/tabbar/tabbarBG.png");
	background-repeat: no-repeat;
	background-size: 100%;
	background-position: top center;
	position: fixed;
	bottom: 0;
	left: 0;
	box-sizing: border-box;
	flex-direction: row;
	justify-content: space-around;
	z-index: 999;

	.tabbar-item {
		margin-top: 18px;
		width: 65px;
		height: 46px;
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;

		image {
			width: 21px;
			height: 21px;
		}

		view {
			height: 16px;
			line-height: 16px;
			color: rgba(255, 255, 255, 1);
			font-size: 10px;
			margin-top: 2px;
			font-weight: 400;

			&.active {
				color: rgba(253, 241, 0, 1);
			}
		}
	}

	.mid-button {
		width: 65px;
		height: 46px;
		margin-top: 18px;
		position: relative;

		.circle-button {
			position: absolute;
			left: 50%;
			transform: translateX(-50%);
			top: -30px;
			width: 52px;
			height: 52px;
			opacity: 1;
			background: rgba(255, 255, 255, 1.0);
			border-radius: 50%;
			display: flex;
			align-items: center;
			justify-content: center;
			transition: background 0.3s; // 加上过渡效果更顺滑

			image {
				width: 34px;
				height: 34px;
			}
		}

		.mid-text {
			height: 16px;
			line-height: 16px;
			color: rgba(255, 255, 255, 1);
			font-size: 10px;
			font-weight: 400;
			position: absolute;
			bottom: 5px;
			left: 0;
			right: 0;
			text-align: center;
		}

		// 激活状态样式
		&.mid-active {
			.circle-button {
				background: rgba(253, 241, 0, 1) !important; // 强制使用黄色背景
			}

			.mid-text {
				// 如果激活时文字也要变色，可以在这里加
				// color: rgba(253, 241, 0, 1);
			}
		}
	}
}
</style>