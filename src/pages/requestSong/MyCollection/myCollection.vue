<script setup lang="ts">
import { ref } from 'vue'
import Navbar from '@/components/navbar/navbar.vue'
import UpWindow from '@/components/upWindow/upWindow.vue'

const searchKeyword = ref('')
const currentTab = ref(0) // 0: 歌曲, 1: 歌星

// 弹窗控制
const showModal = ref(false)
const targetIndex = ref(-1)

// 模拟用户信息对象
const mockUser = {
	nickname: '微信昵称',
	avatar: 'https://img.js.design/assets/img/621dd35e12817d624101831b.jpg',
	vipLevel: 1
}

// 模拟收藏歌曲数据 (结构与 OrderedPopup 保持一致)
const collectedSongs = ref([
	{ id: 1, name: '手心的蔷薇', singer: '邓紫棋/林俊杰', album: '新地球', isOrdered: false, user: mockUser },
	{ id: 2, name: '手心的蔷薇', singer: '邓紫棋/林俊杰', album: '新地球', isOrdered: false, user: mockUser },
	{ id: 3, name: '手心的蔷薇', singer: '邓紫棋/林俊杰', album: '新地球', isOrdered: false, user: mockUser },
	{ id: 4, name: '手心的蔷薇', singer: '邓紫棋/林俊杰', album: '新地球', isOrdered: false, user: mockUser }
])

// 模拟收藏歌星数据
const collectedSingers = ref([
	{ name: '彝族歌手', avatar: 'https://img.js.design/assets/img/620094463b352d0e290465a5.png' },
	{ name: '彝族歌手', avatar: 'https://img.js.design/assets/img/620094463b352d0e290465a5.png' },
	{ name: '彝族歌手', avatar: 'https://img.js.design/assets/img/620094463b352d0e290465a5.png' }
])

function onSearch() {
	console.log('搜索:', searchKeyword.value)
}

// 打开取消收藏弹窗
function openCancelModal(index: number) {
	targetIndex.value = index
	showModal.value = true
}

// 确认取消
function confirmCancel() {
	if (targetIndex.value !== -1) {
		collectedSongs.value.splice(targetIndex.value, 1)
		uni.showToast({ title: '已取消收藏', icon: 'none' })
	}
	showModal.value = false
}

// 点歌逻辑
function handleOrder(item: any) {
	item.isOrdered = !item.isOrdered
	uni.showToast({
		title: item.isOrdered ? '点歌成功' : '已取消点歌',
		icon: 'none'
	})
}
</script>

<template>
	<view class="container">
		<Navbar title="我的收藏" :back="true" />
		<view class="yellowBg" />

		<view class="page-wrapper">
			<view class="fixed-top-box">
				<view class="searchItem">
					<image class="searchIcon" src="@/static/image/merchantPortal/commencement/search.png" mode="" />
					<input v-model="searchKeyword" class="search-input" type="text" placeholder="搜索"
						placeholder-class="input-placeholder" @confirm="onSearch">
					<view class="search-button" @click="onSearch">
						<text>搜索</text>
					</view>
				</view>

				<view class="tab-bar">
					<view class="tab-item" @click="currentTab = 0">
						<text class="tab-text" :class="[currentTab === 0 ? 'active' : '']">歌曲</text>
						<view v-if="currentTab === 0" class="active-line" />
					</view>
					<view class="tab-item" @click="currentTab = 1">
						<text class="tab-text" :class="[currentTab === 1 ? 'active' : '']">歌星</text>
						<view v-if="currentTab === 1" class="active-line" />
					</view>
				</view>
			</view>

			<scroll-view class="content-scroll" scroll-y show-scrollbar="false">
				<view class="list-container">
<template v-if="currentTab === 0">
						<view class="song-list-group">
							<view v-for="(item, index) in collectedSongs" :key="item.id" class="popup-song-item">
								<view class="song-left">
									<view class="name-row">
										<text class="song-name">{{ item.name }}</text>
										<view v-if="item.user" class="user-info-pill">
											<view class="avatar-box">
												<view class="avatar"
													:style="{ backgroundImage: `url(${item.user.avatar})` }" />
												<view class="vip-badge">
													<image
														src="https://img.js.design/assets/img/621dd35e12817d624101831b.jpg"
														mode="aspectFill" />
												</view>
											</view>
											<view class="nickname">{{ item.user.nickname }}</view>
										</view>
									</view>
									<view class="sub-info">
										<view class="score-tag">评分</view>
										<text class="text">{{ item.singer }} · {{ item.album }}</text>
									</view>
								</view>

								<view class="action-right">
									<view class="action-btn" @click="openCancelModal(index)">
										<image
											src="https://img.js.design/assets/img/68ea288737bf0cc7b9e6dfc5.png#36db1a232e5e32d462053d50f3a1bf22"
											class="btn-icon" />
										<text class="btn-text">取消收藏</text>
									</view>
									<view class="action-btn" @click="handleOrder(item)">
										<image
											:src="item.isOrdered ? '/static/image/requestSong/already.png' : '/static/image/requestSong/Notyet.png'"
											class="btn-icon" />
										<text class="btn-text">{{ item.isOrdered ? '已点' : '点歌' }}</text>
									</view>
								</view>
							</view>
						</view>
						<view class="bottom-tip">已经到底了</view>
					</template>

					<template v-if="currentTab === 1">
						<view v-for="(singer, index) in collectedSingers" :key="index" class="singer-card">
							<view class="left-part">
								<view class="avatar" :style="{ backgroundImage: `url(${singer.avatar})` }" />
								<text class="singer-name">{{ singer.name }}</text>
							</view>
							<image src="/static/image/requestSong/Right2.png" class="arrow-icon" />
						</view>
						<view class="bottom-tip">已经到底了</view>
					</template>
</view>
			</scroll-view>
		</view>

		<UpWindow v-model:show="showModal" title="提示" content="确定要取消收藏吗?" confirm-text="确定" cancel-text="再想想"
			@confirm="confirmCancel" />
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
	flex: 1;
	display: flex;
	flex-direction: column;
	position: relative;
	z-index: 2;
	margin-top: -30px;
	height: 0;

	// 顶部固定区域
	.fixed-top-box {
		padding: 0 12px;
		flex-shrink: 0;

		.searchItem {
			height: 40px;
			background: #FFFFFF;
			border-radius: 50px;
			box-sizing: border-box;
			padding: 6px 12px;
			display: flex;
			align-items: center;
			box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
			margin-bottom: 12px;

			.searchIcon {
				width: 15px;
				height: 15px;
			}

			.search-input {
				flex: 1;
				margin-left: 6px;
				font-size: 16px;
				color: $uni-color-black;
			}

			.search-button {
				width: 58px;
				height: 29px;
				border-radius: 154px;
				background: $uni-color-yellow;
				display: flex;
				justify-content: center;
				align-items: center;

				text {
					font-size: 16px;
					font-weight: 500;
					color: $uni-color-black;
				}
			}
		}

		.tab-bar {
			display: flex;
			justify-content: center;
			padding-bottom: 10px;

			.tab-item {
				margin: 0 30px;
				display: flex;
				flex-direction: column;
				align-items: center;
				position: relative;

				.tab-text {
					font-size: 16px;
					font-weight: 400;
					color: rgba(166, 166, 166, 1);

					&.active {
						font-size: 18px;
						font-weight: 700;
						color: rgba(56, 56, 56, 1);
					}
				}

				.active-line {
					margin-top: 4px;
					width: 24px;
					height: 3px;
					background: rgba(56, 56, 56, 1);
					border-radius: 2px;
				}
			}
		}
	}

	// 内容滚动区
	.content-scroll {
		flex: 1;
		height: 0;

		.list-container {
			padding: 0 12px 20px 12px;

			.song-list-group {
				.popup-song-item {
					background: #fff;
					border-radius: 12px;
					padding: 12px 12px 12px 16px;
					display: flex;
					justify-content: space-between;
					align-items: center;
					margin-bottom: 10px;
					box-shadow: 0px 1px 3px rgba(0, 0, 0, 0.05);

					.song-left {
						flex: 1;
						display: flex;
						flex-direction: column;

						.name-row {
							display: flex;
							align-items: center;
							margin-bottom: 4px;

							.song-name {
								font-size: 16px;
								color: $uni-color-black;
								max-width: 120px;
								overflow: hidden;
								text-overflow: ellipsis;
								white-space: nowrap;
							}

							// 用户胶囊样式
							.user-info-pill {
								margin-left: 6px;
								height: 16px;
								border-radius: 30px;
								padding-right: 8px;
								display: flex;
								align-items: center;

								.avatar-box {
									position: relative;
									width: 22.5px;
									height: 22.5px;
									margin-right: 4px;

									.avatar {
										width: 100%;
										height: 100%;
										border-radius: 50%;
										background-size: cover;
										background-position: center;
										border: 1px solid #fff;
									}

									.vip-badge {
										position: absolute;
										bottom: 0;
										right: -2px;
										width: 9px;
										height: 9px;
										background: $uni-color-black;
										border-radius: 50%;
										display: flex;
										align-items: center;
										justify-content: center;

										image {
											width: 5px;
											height: 5px;
										}
									}
								}

								.nickname {
									font-size: 10px;
									color: $uni-color-black;
									background: $uni-color-yellow;
									line-height: 1;
									margin-left: 4px;
								}
							}
						}

						.sub-info {
							display: flex;
							align-items: center;

							.score-tag {
								border: 0.5px solid rgba(255, 87, 34, 1);
								color: rgba(255, 87, 34, 1);
								font-size: 9px;
								padding: 0 4px;
								border-radius: 2px;
								margin-right: 6px;
								height: 14px;
								line-height: 12px;
								display: flex;
								align-items: center;
							}

							.text {
								font-size: 12px;
								color: $uni-color-dark-gray;
							}
						}
					}

					.action-right {
						display: flex;
						align-items: center;

						.action-btn {
							display: flex;
							flex-direction: column;
							align-items: center;
							margin-left: 20px;

							.btn-icon {
								width: 20px;
								height: 20px;
								margin-bottom: 2px;
							}

							.btn-text {
								font-size: 8px;
								color: rgba(102, 102, 102, 1);
							}
						}
					}
				}
			}

			// --- 歌星列表项样式 (定制) ---
			.singer-card {
				height: 58px;
				background: #FFFFFF;
				border-radius: 12px;
				padding: 6px 10px;
				box-sizing: border-box;
				display: flex;
				align-items: center;
				justify-content: space-between;
				margin-bottom: 12px; // 间距 12px
				box-shadow: 0px 1px 3px rgba(0, 0, 0, 0.05);

				.left-part {
					display: flex;
					align-items: center;

					.avatar {
						width: 45px;
						height: 45px;
						border-radius: 35px;
						background-size: cover;
						background-position: center;
						background-repeat: no-repeat;
					}

					.singer-name {
						margin-left: 12px;
						font-size: 14px;
						font-weight: 400;
						color: $uni-color-dark-gray;
					}
				}

				.arrow-icon {
					width: 8px;
					height: 12px;
				}
			}

			.bottom-tip {
				text-align: center;
				font-size: 12px;
				color: $uni-color-dark-gray;
				margin-top: 20px;
				padding-bottom: 20px;
			}
		}
	}
}
</style>