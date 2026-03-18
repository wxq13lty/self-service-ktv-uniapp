<script setup lang="ts">
import { ref } from 'vue'
import Navbar from '@/components/navbar/navbar.vue'

const searchKeyword = ref('')

const mockUser = {
	nickname: '微信昵称',
	avatar: 'https://img.js.design/assets/img/621dd35e12817d624101831b.jpg',
	vipLevel: 1
}

const songList = ref([
	{ id: 1, name: '手心的蔷薇', singer: '邓紫棋/林俊杰', album: '新地球', isOrdered: false, user: mockUser },
	{ id: 2, name: '泡沫', singer: '邓紫棋', album: 'Xposed', isOrdered: true, user: mockUser },
	{ id: 3, name: '光年之外', singer: '邓紫棋', album: '光年之外', isOrdered: false, user: mockUser },
	{ id: 4, name: '倒数', singer: '邓紫棋', album: '童话的休止符', isOrdered: false, user: mockUser },
	{ id: 5, name: '来自天堂的魔鬼', singer: '邓紫棋', album: '新的心跳', isOrdered: false, user: mockUser }
])

function onSearch() {
	console.log('Search:', searchKeyword.value)
}

function handleTop(index: number) {
	const item = songList.value.splice(index, 1)[0]
	songList.value.unshift(item)
	uni.showToast({ title: '已置顶', icon: 'none' })
}

function handleOrder(item: any) {
	item.isOrdered = !item.isOrdered
}
</script>

<template>
	<view class="container">
		<Navbar title="我的常唱" :back="true" />
		<view class="yellowBg" />

		<view class="page-wrapper">
			<view class="fixed-top-box">
				<view class="searchItem">
					<image class="searchIcon" src="@/static/image/merchantPortal/commencement/search.png" mode="" />
					<input v-model="searchKeyword" class="search-input" type="text" placeholder="搜索歌曲"
						placeholder-class="input-placeholder" @confirm="onSearch">
					<view class="search-button" @click="onSearch">
						<text>搜索</text>
					</view>
				</view>
			</view>

			<scroll-view class="content-scroll" scroll-y show-scrollbar="false">
				<view class="list-container">
					<view class="song-list-group">
						<view v-for="(item, index) in songList" :key="item.id" class="popup-song-item">
							<view class="song-left">
								<view class="name-row">
									<text class="song-name">{{ item.name }}</text>
									<view v-if="item.user" class="user-info-pill">
										<view class="avatar-box">
											<view class="avatar" :style="{ backgroundImage: `url(${item.user.avatar})` }" />
											<view class="vip-badge">
												<image src="https://img.js.design/assets/img/621dd35e12817d624101831b.jpg"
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
								<view class="action-btn" @click="handleTop(index)">
									<image src="/static/image/requestSong/pintotop1.png" class="btn-icon" />
									<text class="btn-text">置顶</text>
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
				</view>
			</scroll-view>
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
	height: 30px;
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

	.fixed-top-box {
		padding: 0 12px;
		flex-shrink: 0;
		margin-bottom: 10px;

		.searchItem {
			height: 40px;
			background: #FFFFFF;
			border-radius: 50px;
			box-sizing: border-box;
			padding: 6px 12px;
			display: flex;
			align-items: center;
			box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);

			.searchIcon { width: 15px; height: 15px; }
			.search-input { flex: 1; margin-left: 6px; font-size: 16px; color: #333; }
			.search-button {
				width: 58px; height: 29px; border-radius: 154px;
				background: #FDF100; display: flex;
				justify-content: center; align-items: center;
				text { font-size: 16px; font-weight: 500; color: #333; }
			}
		}
	}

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
								font-size: 16px; color: #333;
								max-width: 130px; overflow: hidden;
								text-overflow: ellipsis; white-space: nowrap;
							}

							.user-info-pill {
								margin-left: 6px; height: 16px;
								background: #FDF100; border-radius: 30px;
								padding-right: 8px; display: flex; align-items: center;

								.avatar-box {
									position: relative; width: 22.5px; height: 22.5px; margin-right: 4px;
									.avatar { width: 100%; height: 100%; border-radius: 50%; background-size: cover; border: 1px solid #fff; }
									.vip-badge {
										position: absolute; bottom: 0; right: -2px; width: 9px; height: 9px;
										background: #333; border-radius: 50%; display: flex; align-items: center; justify-content: center;
										image { width: 5px; height: 5px; }
									}
								}
								.nickname { font-size: 10px; color: #333; line-height: 1; }
							}
						}

						.sub-info {
							display: flex; align-items: center;
							.score-tag {
								border: 0.5px solid #ff5722; color: #ff5722; font-size: 9px;
								padding: 0 4px; border-radius: 2px; margin-right: 6px;
								height: 14px; line-height: 12px; display: flex; align-items: center;
							}
							.text { font-size: 12px; color: #999; }
						}
					}

					.action-right {
						display: flex; align-items: center;
						.action-btn {
							display: flex; flex-direction: column; align-items: center; margin-left: 20px;
							.btn-icon { width: 20px; height: 20px; margin-bottom: 2px; }
							.btn-text { font-size: 8px; color: #666; }
						}
					}
				}
			}

			.bottom-tip {
				text-align: center; font-size: 12px; color: #999; margin-top: 20px; padding-bottom: 20px;
			}
		}
	}
}
</style>