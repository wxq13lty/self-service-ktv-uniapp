<!-- 常用功能 -->
<script setup lang="ts">
	import { ref } from 'vue'
	import icon1 from '@/static/image/my/functionsItem/1.png'
	import icon2 from '@/static/image/my/functionsItem/2.png'
	import icon3 from '@/static/image/my/functionsItem/3.png'
	import icon4 from '@/static/image/my/functionsItem/4.png'
	import icon5 from '@/static/image/my/functionsItem/5.png'
	import icon6 from '@/static/image/my/functionsItem/6.png'
	import { isLoggedIn } from '@/utils'

	interface FunctionItem {
		icon: string
		text: string
		url?: string
	}

	const functionListData = ref<FunctionItem[]>([
		{ icon: icon1, text: '品牌故事', url: '/pages/my/aboutBrand/aboutBrand' },
		{ icon: icon2, text: '常见问题', url: '/pages/my/frequentlyQuestions/frequentlyQuestions' },
		{ icon: icon3, text: '扫一扫', url: '' },
		{ icon: icon4, text: '商品存取', url: '/pages/my/goodsAccess/goodsAccess' },
		{ icon: icon5, text: '积分商城', url: '/pages/my/pointsShop/pointsShop' },
		{ icon: icon6, text: '发票助手', url: '/pages/my/myOrder/myOrder' }
	])

	const needLoginTexts = ['扫一扫', '商品存取', '积分商城', '发票助手']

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

	function switchPages(item: FunctionItem) {
		if (!isLoggedIn() && needLoginTexts.includes(item.text)) {
			promptLogin()
			return
		}

		if (item.url === '') {
      if (item.text === '扫一扫') {
        uni.scanCode({
          success: (res) => {
            let url: string = ''
            if (res.errMsg === 'scanCode:ok') {
              url = res.result
              console.log('扫一网址：', url)
            }
          }
        })
      }
      return
    }
		uni.navigateTo({
      url: item.url as string
		})
	}
</script>

<template>
	<view class="main">
		<view class="content">
			<text>常用功能</text>
			<view class="functionList">
				<view v-for="(item, index) in functionListData" :key="index" class="list-item" @click="switchPages(item)">
					<image :src="item.icon" class="item-icon" mode="aspectFit" />
					<view class="item-text">
						{{ item.text }}
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
	.main {
		.content {
			height: 225px; // 去掉固定高度，让内容自然撑开
			background-color: $uni-color-bg-write;
			margin-top: 30rpx;
			box-sizing: border-box;
			padding: 14px;
			border-radius: 10px;

			>text {
				height: 28px;
				opacity: 1;
				font-size: 20px;
				font-weight: 700;
				letter-spacing: 0px;
				line-height: 28px;
				color: $uni-color-text-black;
				display: block; 
				margin-bottom: 15px;
			}

			.functionList {
				box-sizing: border-box;
				display: grid;
				// 定义4列，每列等宽
				grid-template-columns: repeat(4, 1fr);
				// 定义行间距，根据图示大致估算为 20px
				row-gap: 15px;
				// 让每个网格项在自己的格子内水平居中
				justify-items: center;

				.list-item {
					width: 56px;
					height: 68px;
					display: flex;
					flex-direction: column;
					justify-content: space-around;
					align-items: center;

					.item-icon {
						width: 31px;
						height: 27px;
					}

					.item-text {
						// width: 56px;
						margin-top: 10px;
						height: 20px;
						opacity: 1;
						font-size: 14px;
						font-weight: 400;
						letter-spacing: 0px;
						line-height: 20px;
						color: $uni-color-text-black;
						white-space: nowrap; 
					}
				}
			}
		}
	}
</style>