<script lang="ts" setup>
	import { ref, onMounted, computed } from 'vue';
	import { onShow } from '@dcloudio/uni-app';
	
	// 检测是否为iframe嵌入模式
	const isEmbedMode = computed(() => {
		// #ifdef H5
		return window.location.search.includes('embed=true') || 
		       window.location.hash.includes('embed=true');
		// #endif
		// #ifndef H5
		return false;
		// #endif
	});
	
	//存储当前激活的路径
	const activePath = ref('/pagesSubSub/merchantPortal/merchantPortal');
	const isMidActive = ref(false);//中间点歌激活状态
	// 获取当前页面路径的函数
	const getActivePath = () => {
		const pages = getCurrentPages();
		if (pages.length) {
			activePath.value = '/' + pages[pages.length - 1].route;
		}
	}

// 在页面挂载和每次显示时，都更新一次状态
onMounted(() => {
	getActivePath()
})
onShow(() => {
	getActivePath()
})
function switchTab(path: string) {
	console.log(path)
	isMidActive.value = false// 关闭中间状态
	uni.redirectTo({ url: path })// 重定向页面
}
</script>

<template>
	<!-- iframe嵌入模式下隐藏底部导航 -->
	<view class="tabbar" v-if="!isEmbedMode">
		<view class="tabbar-item" @click="switchTab('/pagesSub/merchantPortal/merchantPortal')">
			<!-- 激活图标 -->
			<image v-if="activePath === '/pagesSub/merchantPortal/merchantPortal'"
				src="https://img.js.design/assets/img/691ebc05b5e8b987e5c3adfd.png#6444a4145869aaebc278ca083233b28e"
				mode="aspectFit" />
			<!-- 未激活图标 -->
			<image v-else
				src="https://img.js.design/assets/img/691ebc7cbad414f8195c4993.png#dbd2b1a92826c3917f01b8659fc3c85d"
				mode="aspectFit" />
			<view :class="{ active: activePath === '/pagesSub/merchantPortal/merchantPortal' }">首页</view>
		</view>

		<view class="tabbar-item" @click="switchTab('/pagesSub/merchantPortal/merchantOrders/merchantOrders')">
			<image v-if="activePath === '/pagesSub/merchantPortal/merchantOrders/merchantOrders'" style="width: 23px;height: 23px;"
				src="https://img.js.design/assets/img/691ebc83b5e8b987e5c3da84.png#676b4de0c0c6e94fb399fdb56ac4925f"
				mode="aspectFit" />
			<image v-else style="width: 23px;height: 23px;"
				src="https://img.js.design/assets/img/691ebbb050134c201fa3d0cd.png#e089994c98f05dbf52d6bb27236c0baf"
				mode="aspectFill" />
			<view :class="{ active: activePath === '/pagesSub/merchantPortal/merchantOrders/merchantOrders' }">订单</view>
		</view>

		<view class="tabbar-item" @click="switchTab('/pagesSub/merchantPortal/Equipment/equipment')">
			<image v-if="activePath === '/pagesSub/merchantPortal/Equipment/equipment'"
				src="https://img.js.design/assets/img/691ebd1603df0d2c63337b1f.png#5689cc8cb0e4bf4eaa7b6b27f0390196"
				mode="aspectFit" />
			<image v-else
				src="https://img.js.design/assets/img/691ebb6569321945f313c279.png#b14f69f2cdb3722fdd419dc6809a657b"
				mode="aspectFit" />
			<view :class="{ active: activePath === '/pagesSub/merchantPortal/Equipment/equipment' }">设备</view>
		</view>

		<view class="tabbar-item" @click="switchTab('/pagesSub/merchantPortal/My/my')">
			<image v-if="activePath === '/pagesSub/merchantPortal/My/my'"
				src="https://img.js.design/assets/img/691ebd3dd56431f9d6f09002.png#b6d7fad72a7d1a561580aca13d1061bb"
				mode="aspectFit" />
			<image v-else
				src="https://img.js.design/assets/img/68da4e9937bf0cc7b90fea19.png#3538a965635c939a41a3822ed22904a5"
				mode="aspectFit" />
			<view :class="{ active: activePath === '/pagesSub/merchantPortal/My/my' }">我的</view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
	.tabbar {
		width: 100%;
		height: 80px;
		display: flex;
		align-items: center;
		// padding-bottom: env(safe-area-inset-bottom);
		// background-color: red;
		background-image: url("@/static/image/tabbar/tabbarMerchant.png");
		background-repeat: no-repeat;
		background-size: 100%;
		background-position: top center;
		// box-shadow: 0px 2px 13px rgb(159, 159, 159, 0.4);
		position: fixed;
		bottom: 0;
		left: 0;
		box-sizing: border-box;
		// padding: 0 8px 8px 8px;
		display: flex;
		flex-direction: row;
		align-items: center;
		justify-content: space-around;
		z-index: 99;

		.tabbar-item {
			margin-top: 18px;
			// background-color: red;
			width: 65px;
			height: 46px;
			display: flex;
			flex-direction: column;
			align-items: center;
			// padding: 10px 30px;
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
				// background: rgba(253, 241, 0, 1);
				border-radius: 50%;
				display: flex;
				align-items: center;
				justify-content: center;

				image {
					width: 34px;
					height: 34px;
				}
			}

			// background-color: skyblue;

			.mid-text {
				// background-color: red;
				height: 16px;
				line-height: 16px;
				color: rgba(255, 255, 255, 1);
				font-size: 10px;
				// margin-top: 2px;
				font-weight: 400;
				position: absolute;
				bottom: 5px;
				left: 0;
				right: 0;
				text-align: center;
			}

			&.mid-active {
				.circle-button {
					background: rgba(253, 241, 0, 1); // 黄色背景
				}
			}
		}
	}
</style>