<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import EmptyState from '@/components/emptyState/emptyState.vue'
import Navbar from '@/components/navbar/navbar.vue'
import SectionTitle from '@/components/SectionTitle/SectionTitle.vue'

const userInfo = ref({
	id: 1,
	name: '狂奔的蜗牛',
	phone: '18366628886',
	avatar: 'https://img.js.design/assets/img/647327676bd57be525ac8e80.png'
})

// 全局计时器引用，用于切换时清除
let playTimer: any = null

// 录音列表数据
const recordList = ref([
	{
		id: 1,
		songName: '录制歌曲',
		cover: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg',
		singer: '邓紫棋',
		isMtv: true,
		date: '2025年10月10日',
		time: '12:12',
		durationStr: '03:20', // 总时长字符串
		durationSec: 200, // 总时长秒数 (3*60+20)
		currentSec: 0, // 当前播放秒数
		currentTime: '00:00', // 当前播放时间字符串
		progress: 0, // 进度百分比
		isExpanded: false,
		isPlaying: false
	},
	{
		id: 2,
		songName: '泡沫',
		cover: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg',
		singer: '邓紫棋',
		isMtv: false,
		date: '2025年10月11日',
		time: '14:30',
		durationStr: '04:10',
		durationSec: 250,
		currentSec: 0,
		currentTime: '00:00',
		progress: 0,
		isExpanded: false,
		isPlaying: false
	}
])

// 格式化时间 (秒 -> mm:ss)
function formatTime(seconds: number) {
	const m = Math.floor(seconds / 60)
	const s = Math.floor(seconds % 60)
	return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

// 展开/收起卡片
function toggleExpand(index: number) {
	const item = recordList.value[index]

	// 如果点击的是当前已展开的，则收起
	if (item.isExpanded) {
		item.isExpanded = false
		// 收起时停止播放
		stopAllPlay()
	} else {
		// 否则收起其他所有，展开当前
		recordList.value.forEach((r) => {
			r.isExpanded = false
			r.isPlaying = false
		})
		stopAllPlay() // 停止之前的计时器
		item.isExpanded = true
	}
}

// 停止所有播放逻辑
function stopAllPlay() {
	if (playTimer) {
		clearInterval(playTimer)
		playTimer = null
	}
	recordList.value.forEach((item) => {
		item.isPlaying = false
	})
}

// 切换播放/暂停
function togglePlay(item: any) {
	// 如果当前正在播放，则暂停
	if (item.isPlaying) {
		item.isPlaying = false
		clearInterval(playTimer)
		return
	}

	// 如果要开始播放，先停止其他所有的
	stopAllPlay()

	// 开始播放当前
	item.isPlaying = true

	// 启动计时器
	playTimer = setInterval(() => {
		if (item.currentSec >= item.durationSec) {
			// 播放结束
			item.isPlaying = false
			item.currentSec = 0
			item.progress = 0
			item.currentTime = '00:00'
			clearInterval(playTimer)
		} else {
			// 播放中
			item.currentSec++
			item.progress = (item.currentSec / item.durationSec) * 100
			item.currentTime = formatTime(item.currentSec)
		}
	}, 1000)
}

// 模拟下载
function handleDownload() {
	uni.showLoading({
		title: '下载中...'
	})

	setTimeout(() => {
		uni.hideLoading()
		uni.showToast({
			title: '下载成功',
			icon: 'success'
		})
	}, 1500)
}

// 跳转点歌
function goRequestSong() {
	uni.navigateBack()
}

// 页面销毁时清除定时器
onUnmounted(() => {
	if (playTimer) clearInterval(playTimer)
})
</script>

<template>
	<view class="container">
		<Navbar title="录音" :back="true" />
		<view class="yellowBg" />

		<view class="page-wrapper">
			<view class="content">
				<view class="uc-header">
					<view class="avatar-wrap" :style="{ backgroundImage: `url(${userInfo.avatar})` }" />
					<view class="user-detail">
						<view class="name-row">
							<text class="user-name">{{ userInfo.name }}</text>
						</view>
						<view class="title-row">
							提示：录音仅保存72小时
						</view>
					</view>
				</view>

				<template v-if="recordList.length > 0">
					<view class="section-title-box">
						<SectionTitle title="所有录音" :size="18" weight="700" />
					</view>

					<view class="record-list">
						<view v-for="(item, index) in recordList" :key="index" class="record-card" @click="toggleExpand(index)">
							<view class="card-header">
								<view class="song-cover" :style="{ backgroundImage: `url(${item.cover})` }" />
								<view class="info-col">
									<view class="top-row">
										<text class="song-name">{{ item.songName }}</text>
										<view class="tags">
											<view class="tag score">评分</view>
											<view v-if="item.isMtv" class="tag mtv">MTV</view>
										</view>
										<text class="singer">{{ item.singer }}</text>
									</view>
									<view class="bottom-row">
										<text>{{ item.date }}</text>
										<text class="time">{{ item.time }}</text>
										<text class="duration-right">{{ item.durationStr }}</text>
									</view>
								</view>
							</view>

							<view v-if="item.isExpanded" class="player-panel" @click.stop>
								<view class="progress-box">
									<text class="time-text">{{ item.currentTime }}</text>
									<view class="progress-bar">
										<view class="progress-inner" :style="{ width: `${item.progress}%` }" />
									</view>
									<text class="time-text">{{ item.durationStr }}</text>
								</view>

								<view class="controls-box">
									<view class="placeholder" />

									<image
										:src="item.isPlaying ? '/static/image/requestSong/zt2.png' : '/static/image/requestSong/bf.png'"
										class="play-btn" @click="togglePlay(item)" />

									<image src="/static/image/requestSong/download.png" class="download-btn"
										@click="handleDownload(item)" />
								</view>
							</view>
						</view>
					</view>
				</template>

				<template v-else>
					<view class="empty-wrapper">
						<EmptyState image-url="https://img.js.design/assets/img/663ae8477f3e09966580f48e.png" text="为什么没有录音?" />

						<view class="custom-empty-footer">
							<view class="empty-desc">1.仅显示72小时内的录音</view>
							<view class="empty-desc">2.部分门店点歌机不支持</view>
							<view class="go-sing-btn" @click="goRequestSong">
								去点歌
							</view>
						</view>
					</view>
				</template>
			</view>
		</view>
	</view>
</template>

<style lang="scss">
page {
	background: rgba(245, 245, 245, 1);
}
</style>

<style lang="scss" scoped>
.container {
	height: 100vh;
	display: flex;
	flex-direction: column;
}

.yellowBg {
	height: 44px;
	opacity: 1;
	background: #FDF100;
}

.page-wrapper {
	background-color: transparent;
	box-sizing: border-box;
	padding: 12px;
	padding-bottom: calc(env(safe-area-inset-bottom) + 15px);
	position: relative;
	z-index: 2;
	display: flex;
	margin-top: -38px;
	flex-direction: column;
	flex: 1;

	.content {

		// 用户部分
		.uc-header {
			height: 69px;
			border-radius: 12px;
			background-color: $uni-color-bg-write;
			box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
			box-sizing: border-box;
			padding: 12px 20px;
			display: flex;
			align-items: center;

			.avatar-wrap {
				width: 50px;
				height: 50px;
				border-radius: 50%;
				background-size: cover;
				background-position: center;
				margin-right: 10px;
				border: 1px solid #f0f0f0;
				flex-shrink: 0;
			}

			.user-detail {
				flex: 1;

				.name-row {
					margin-bottom: 4px;

					.user-name {
						font-size: 16px;
						font-weight: 700;
						color: $uni-color-black;
					}
				}

				.title-row {
					font-size: 12px;
					color: $uni-color-dark-gray;
				}
			}
		}

		// 列表标题
		.section-title-box {
			height: 22px;
			margin-top: 19px;
			margin-bottom: 10px;
		}

		// 录音卡片列表
		.record-list {
			.record-card {
				background: #fff;
				border-radius: 12px;
				box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
				padding: 12px 20px;
				margin-bottom: 12px;
				display: flex;
				flex-direction: column;
				transition: all 0.3s;

				.card-header {
					display: flex;
					align-items: center;

					.song-cover {
						width: 50px;
						height: 50px;
						border-radius: 50%;
						background-size: cover;
						background-position: center;
						margin-right: 10px;
						flex-shrink: 0;
					}

					.info-col {
						flex: 1;
						display: flex;
						flex-direction: column;
						justify-content: center;

						.top-row {
							display: flex;
							align-items: center;
							margin-bottom: 6px;

							.song-name {
								font-size: 16px;
								font-weight: 700;
								color: $uni-color-black;
							}

							.tags {
								display: flex;
								align-items: center;
								margin-left: 12px;
								margin-right: 4px;

								.tag {
									height: 12px;
									line-height: 10px;
									border-radius: 2px;
									font-size: 10px;
									padding: 0 4px;
									box-sizing: border-box;
									margin-right: 4px;

									&.score {
										border: 0.5px solid rgba(240, 117, 48, 1);
										color: rgba(240, 117, 48, 1);
									}

									&.mtv {
										border: 0.5px solid rgba(240, 117, 48, 1);
										color: rgba(240, 117, 48, 1);
									}
								}
							}

							.singer {
								font-size: 10px;
								color: rgba(118, 119, 122, 1);
							}
						}

						.bottom-row {
							display: flex;
							align-items: center;
							font-size: 14px;
							color: rgba(128, 128, 128, 1);
							letter-spacing: 0px;
							line-height: 20px;

							.time {
								margin-left: 10px;
							}

							.duration-right {
								flex: 1;
								text-align: right;
							}
						}
					}
				}

				// 播放器面板
				.player-panel {
					margin-top: 16px;
					border-top: 1px solid #f5f5f5;
					padding-top: 10px;

					.progress-box {
						display: flex;
						align-items: center;
						justify-content: space-between;
						margin-bottom: 10px;

						.time-text {
							font-size: 10px;
							color: rgba(128, 128, 128, 1);
							width: 35px;
							text-align: center;
						}

						.progress-bar {
							flex: 1;
							height: 8px;
							background: rgba(232, 232, 232, 1);
							border-radius: 100px;
							margin: 0 10px;
							position: relative;
							overflow: hidden;

							.progress-inner {
								height: 100%;
								background: rgba(122, 122, 122, 1);
								border-radius: 100px;
								transition: width 0.3s linear; // 平滑过渡
							}
						}
					}

					.controls-box {
						display: flex;
						align-items: center;
						justify-content: space-between;
						padding: 0 10px;

						.placeholder {
							width: 21px;
						}

						.play-btn {
							width: 20px;
							height: 20px;
						}

						.download-btn {
							width: 21px;
							height: 24px;
						}
					}
				}
			}
		}

		// 空状态组合样式
		.empty-wrapper {
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			padding-top: 40px;

			.custom-empty-footer {
				display: flex;
				flex-direction: column;
				align-items: center;
				// 上移一点，紧贴 EmptyState
				margin-top: -10px;

				.empty-desc {
					font-size: 12px;
					color: rgba(166, 166, 166, 1);
					line-height: 1.5;
				}

				.go-sing-btn {
					margin-top: 30px;
					width: 198px;
					height: 43px;
					border-radius: 8px;
					background: linear-gradient(90deg, rgba(255, 242, 128, 1) 0%, rgba(255, 244, 140, 1) 100%, rgba(253, 241, 0, 1) 100%);
					display: flex;
					align-items: center;
					justify-content: center;
					font-size: 20px;
					font-weight: 400;
					color: rgba(56, 56, 56, 1);
				}
			}
		}
	}
}
</style>