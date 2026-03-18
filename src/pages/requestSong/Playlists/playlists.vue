<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { nextTick, ref } from 'vue'

const statusBarHeight = ref(20)
const scrollTopValue = ref(0) // 控制滚动条位置
const oldScrollTop = ref(0) // 记录当前滚动位置
const showToast = ref(false) // 控制弹窗显示

// 拖拽相关变量
const dragX = ref(0)
const dragY = ref(0)
const windowWidth = ref(0)
const windowHeight = ref(0)
const isDragging = ref(false)
let startTouchX = 0
let startTouchY = 0
let initialButtonX = 0
let initialButtonY = 0

const searchList = ref([
	{ id: 1, name: '摩天动物园', singer: '邓紫棋', album: '', isOrdered: false, isTop: true, isCollected: false },
	{ id: 2, name: '泡沫', singer: '邓紫棋', album: 'Xposed', isOrdered: true, isTop: false, isCollected: true },
	{ id: 3, name: '光年之外', singer: '邓紫棋', album: '光年之外', isOrdered: false, isTop: true, isCollected: false },
	{ id: 4, name: '多远都要在一起', singer: '邓紫棋', album: '', isOrdered: false, isTop: false, isCollected: false },
	{ id: 5, name: '句号', singer: '邓紫棋', album: '摩天动物园', isOrdered: false, isTop: false, isCollected: false },
	{ id: 6, name: '来自天堂的魔鬼', singer: '邓紫棋', album: '', isOrdered: false, isTop: false, isCollected: false },
	// 增加一些模拟数据以便能看到滚动效果
	{ id: 7, name: '画', singer: '邓紫棋', album: '', isOrdered: false, isTop: false, isCollected: false },
	{ id: 8, name: '倒数', singer: '邓紫棋', album: '', isOrdered: false, isTop: false, isCollected: false }
])

function goBack() {
	uni.navigateBack()
}

function toggleOrder(item: any) {
	item.isOrdered = !item.isOrdered
}

// 修改收藏逻辑
function toggleCollect(item: any) {
	// 如果当前是未收藏状态，点击后变成已收藏，则显示弹窗
	if (!item.isCollected) {
		showToast.value = true
		// 5秒后自动隐藏
		setTimeout(() => {
			showToast.value = false
		}, 5000)
	}
	item.isCollected = !item.isCollected
}

// 监听滚动事件，记录位置 (uni-app 滚动条设值需要先改变值)
function onScroll(e: any) {
	oldScrollTop.value = e.detail.scrollTop
}

// 回到顶部方法
function scrollToTop() {
	// 如果正在拖拽中，不执行滚动
	if (isDragging.value) return
	// 先设置为当前值确保视图不跳动，然后nextTick设置为0
	scrollTopValue.value = oldScrollTop.value
	nextTick(() => {
		scrollTopValue.value = 0
	})
}

// 拖拽逻辑
function onTouchStart(e: any) {
	if (e.touches.length !== 1) return
	const touch = e.touches[0]
	startTouchX = touch.clientX
	startTouchY = touch.clientY
	initialButtonX = dragX.value
	initialButtonY = dragY.value
	isDragging.value = false // 初始设为 false
}

function onTouchMove(e: any) {
	if (e.touches.length !== 1) return
	const touch = e.touches[0]
	const deltaX = touch.clientX - startTouchX
	const deltaY = touch.clientY - startTouchY

	// 如果移动距离超过一定阈值，判定为拖拽
	if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
		isDragging.value = true
	}

	let nextX = initialButtonX + deltaX
	let nextY = initialButtonY + deltaY

	// 边界检查
	const btnSize = 60 // 按钮宽高
	if (nextX < 0) nextX = 0
	if (nextX > windowWidth.value - btnSize) nextX = windowWidth.value - btnSize
	if (nextY < 0) nextY = 0
	if (nextY > windowHeight.value - btnSize) nextY = windowHeight.value - btnSize

	dragX.value = nextX
	dragY.value = nextY
}

function onTouchEnd() {
	// 如果是拖拽，延迟重置 isDragging 状态以防触发 click 事件
	if (isDragging.value) {
		setTimeout(() => {
			isDragging.value = false
		}, 100)
	}
}

onLoad((option) => {
	const sysInfo = uni.getSystemInfoSync()
	statusBarHeight.value = sysInfo.statusBarHeight || 20
	windowWidth.value = sysInfo.windowWidth
	windowHeight.value = sysInfo.windowHeight

	// 初始化按钮位置（距离右侧 20px，距离底部 120px）
	dragX.value = sysInfo.windowWidth - 80
	dragY.value = sysInfo.windowHeight - 180

	// 接收路径参数然后打印 url: '/pages/requestSong/Playlists/playlists?name=' + item
	const name = option.name
	console.log('name', name)
})
</script>

<template>
	<view class="container">
		<!-- 歌曲列表 -->
		<view class="fixed-header">
			<view class="custom-navbar" :style="{ paddingTop: `${statusBarHeight}px` }">
				<view class="navbar-inner">
					<view class="back-btn" @click="goBack">
						<image src="@/static/image/requestSong/ArrowLeft3.png" class="back-icon" mode="aspectFit" />
					</view>

					<view class="center-title">
						<text class="shop-name">唛氪KTV</text>
						<image src="@/static/image/my/AI.png" class="slogan-img" mode="heightFix" />
					</view>

					<view class="right-placeholder" />
				</view>
			</view>

			<view class="search-section">
				<view class="search-wrapper">
					<view class="input-part">
						<image class="search-icon" src="@/static/image/merchantPortal/commencement/search.png" mode="" />
						<input type="text" class="input-field" placeholder="搜索" placeholder-class="input-placeholder">
					</view>
					<view class="search-btn">搜索</view>
				</view>
			</view>
		</view>

		<scroll-view class="scroll-content" scroll-y show-scrollbar="false" :scroll-top="scrollTopValue"
			scroll-with-animation="true" @scroll="onScroll">
			<view class="list-box">
				<view v-for="(item, index) in searchList" :key="index" class="song-card">
<view class="left-info">
						<view class="song-name">{{ item.name }}</view>
						<view class="sub-row">
							<view class="score-tag">评分</view>
							<view class="singer-name">
								{{ item.singer }} <text v-if="item.album">· {{ item.album }}</text>
							</view>
						</view>
					</view>

					<view class="right-actions">
						<view v-if="item.isTop" class="action-item">
							<image src="/static/image/requestSong/pintotop.png" class="icon" />
							<text class="text">已置顶</text>
						</view>

						<view class="action-item" @click="toggleCollect(item)">
							<image
								:src="item.isCollected ? '/static/image/requestSong/Bookmarked.png' : '/static/image/requestSong/Favourite.png'"
								class="icon" />
							<text class="text">{{ item.isCollected ? '已收藏' : '收藏' }}</text>
						</view>

						<view class="action-item" @click="toggleOrder(item)">
							<image
								:src="item.isOrdered ? '/static/image/requestSong/already.png' : '/static/image/requestSong/Notyet.png'"
								class="icon" />
							<text class="text">{{ item.isOrdered ? '已点' : '点歌' }}</text>
						</view>
					</view>
</view>

				<view style="height: 80px;" />
			</view>

			<view class="back-to-top" @click="scrollToTop" @touchstart="onTouchStart"
				@touchmove.stop.prevent="onTouchMove" @touchend="onTouchEnd"
				:style="{ left: dragX + 'px', top: dragY + 'px' }">
				<text>回到</text>
				<text>顶部</text>
			</view>
		</scroll-view>

		<view v-if="showToast" class="toast-popup">
			<view class="toast-left">
				<view class="check-icon" />
				<text class="toast-text">已添加到我的收藏</text>
			</view>
			<view class="toast-right">
				<text class="link-text">点击查看</text>
				<image src="@/static/image/my/right.png" class="arrow-icon" />
			</view>
		</view>
</view>
</template>

<style lang="scss">
page {
	// 保持与首页一致的背景，或者使用浅灰色背景
	background: linear-gradient(180deg, rgba(255, 230, 0, 1) 0%, rgba(255, 248, 186, 1) 27.72%, rgba(245, 245, 245, 1) 36.93%, rgba(245, 245, 245, 1) 99.7%) no-repeat;
	height: 100vh;
	overflow: hidden;
}
</style>

<style lang="scss" scoped>
.container {
	height: 100vh;
	display: flex;
	flex-direction: column;
	overflow: hidden;
}

// --- 1. 顶部固定区域 ---
.fixed-header {
	width: 100%;
	flex-shrink: 0;
	z-index: 99;

	// 导航栏
	.custom-navbar {
		width: 100%;

		.navbar-inner {
			height: 44px;
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 0 12px;
			position: relative;

			.back-btn {
				width: 30px; // 扩大点击区域
				height: 30px;
				display: flex;
				align-items: center;

				.back-icon {
					width: 22.54px;
					height: 15.2px;
				}
			}

			.center-title {
				height: 35px;
				position: absolute;
				left: 50%;
				top: 50%;
				transform: translate(-50%, -50%);
				display: flex;
				flex-direction: column;
				align-items: center;
				justify-content: center;

				.shop-name {
					// font-family: 'AlimamaShuHeiTi'; 
					font-size: 20px;
					font-weight: 400;
					color: $uni-color-text-black;
				}

				.slogan-img {
					height: 12px;
					width: 75px;
				}
			}

			.right-placeholder {
				width: 30px;
			}
		}
	}

	// 搜索框区域
	.search-section {
		padding: 0 12px;
		margin-top: 14px; // 上边距 14px

		.search-wrapper {
			height: 40px;
			background: $uni-color-bg-write;
			border-radius: 50px;
			box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
			padding: 4px 6px; // 内边距
			box-sizing: border-box;
			display: flex;
			align-items: center;
			justify-content: space-between;

			.input-part {
				flex: 1;
				display: flex;
				align-items: center;
				padding-left: 8px;

				.search-icon {
					width: 15px;
					height: 15px;
					margin-right: 6px;
				}

				.input-field {
					flex: 1;
					font-size: 14px;
					color: $uni-color-text-black;
				}

				::v-deep .input-placeholder {
					color: rgba(116, 116, 116, 1);
				}
			}

			.search-btn {
				width: 58px;
				height: 29px;
				background: $uni-color-yellow;
				border-radius: 154px;
				display: flex;
				align-items: center;
				justify-content: center;
				font-size: 16px;
				font-weight: 500;
				color: $uni-color-text-black;
			}
		}
	}
}

// --- 2. 列表滚动区域 ---
.scroll-content {
	flex: 1;
	height: 0;
	margin-top: 12px; // 搜索列表区域上边距 12px

	.list-box {
		padding: 0 12px;

		.song-card {
			height: 58px;
			background: $uni-color-bg-write;
			border-radius: 4px;
			box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
			margin-bottom: 10px; // 卡片间距
			padding: 8px 18px; // 内边距
			box-sizing: border-box;
			display: flex;
			justify-content: space-between;
			align-items: center;

			.left-info {
				flex: 1;
				display: flex;
				flex-direction: column;
				justify-content: center;
				overflow: hidden;

				.song-name {
					height: 24px;
					line-height: 24px;
					font-size: 16px;
					font-weight: 400;
					color: $uni-color-text-black;
					white-space: nowrap;
					overflow: hidden;
					text-overflow: ellipsis;
				}

				.sub-row {
					box-sizing: border-box;
					margin-top: 5px;
					display: flex;
					align-items: center;
					height: 14px;
					padding-bottom: 1px;

					.score-tag {
						box-sizing: border-box;
						line-height: 10px;
						padding: 2px;
						border: 0.5px solid $uni-color-red;
						border-radius: 2px;
						font-size: 10px;
						font-weight: 400;
						color: $uni-color-red;
						display: flex;
						align-items: center;
						justify-content: center;
					}

					.singer-name {
						margin-left: 4px; // 左边距 4px
						font-size: 12px;
						font-weight: 400;
						color: $uni-color-dark-gray;
						line-height: 16px;
						display: flex;
						align-items: center;
					}
				}
			}

			.right-actions {
				display: flex;
				align-items: center;
				margin-left: 10px;

				.action-item {
					display: flex;
					flex-direction: column;
					align-items: center;
					margin-left: 20px;

					// 第一个元素不需要左边距
					&:first-child {
						margin-left: 0;
					}

					.icon {
						width: 24px;
						height: 24px;
					}

					.text {
						margin-top: 4;
						font-size: 8px;
						font-weight: 400;
						line-height: 12px;
						color: $uni-color-text-black;
						opacity: 1;
					}
				}
			}
		}
	}

	// 回到顶部按钮
	.back-to-top {
		position: fixed; // 使用fixed固定在窗口
		width: 60px;
		height: 60px;
		background: rgba(51, 51, 51, 0.65);
		border-radius: 50%; // 圆形
		display: flex;
		flex-direction: column; // 文字上下排列
		align-items: center;
		justify-content: center;
		z-index: 100;
		box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
		touch-action: none; // 禁用浏览器默认手势

		text {
			font-size: 14px;
			font-weight: 700;
			color: rgba(255, 255, 255, 1);
			line-height: 1.2;
		}
	}
}

// 收藏弹窗样式
.toast-popup {
	position: fixed;
	top: 90%;
	left: 50%;
	transform: translate(-50%, -50%);
	height: 54px;
	background: rgba(143, 143, 143, 0.9);
	background: rgba(143, 143, 143, 0.5);
	border-radius: 20px;
	padding: 12px 18px;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: space-between;
	z-index: 999;
	// min-width: 280px;
	width: 100%;

	.toast-left {
		display: flex;
		align-items: center;

		.check-icon {
			width: 17px;
			height: 17px;
			background-image: url('https://img.js.design/assets/img/68ea2c0c37bf0cc7b9e79dcd.png#9952070feb84164e3ac61914ef038b43');
			background-size: cover;
			background-repeat: no-repeat;
		}

		.toast-text {
			margin-left: 6px;
			font-size: 16px;
			font-weight: 400;
			color: rgba(255, 255, 255, 1);
		}
	}

	.toast-right {
		display: flex;
		align-items: center;
		margin-left: 10px;

		.link-text {
			font-size: 16px;
			font-weight: 400;
			color: rgba(255, 255, 255, 1);
		}

		.arrow-icon {
			width: 6px;
			height: 10px; // 根据实际图片比例调整，通常 right.png 是竖长的
			margin-left: 4px;
		}
	}
}
</style>