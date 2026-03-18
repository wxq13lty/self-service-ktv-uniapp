<script setup lang="ts">
import { ref } from 'vue'
import EmptyState from '@/components/emptyState/emptyState.vue'
import {ImageInfo} from "@/utils/ImageInfo";

// 接收父组件传递的数据
defineProps({
	orderedList: { type: Array, default: () => [] },
	sungList: { type: Array, default: () => [] },
	currentSinging: { type: Object, default: null }
})

const emit = defineEmits(['close', 'top', 'delete', 'resing'])

const popupTab = ref('ordered')
const playMode = ref('sequence')

function close() {
	emit('close')
}

function togglePlayMode() {
	playMode.value = playMode.value === 'sequence' ? 'random' : 'sequence'
}
</script>

<template>
	<view class="ordered-popup-mask" @click="close" @touchmove.stop.prevent>
		<view class="ordered-popup-content" @click.stop>
			<view class="popup-header">
				<view class="tabs">
					<view class="tab-item" @click="popupTab = 'ordered'">
						<text class="tab-text" :class="[popupTab === 'ordered' ? 'active' : 'inactive']">
							已点 {{ orderedList.length }}
						</text>
						<view v-if="popupTab === 'ordered'" class="active-line" />
					</view>
					<!-- <view class="tab-item" @click="popupTab = 'sung'">
						<text class="tab-text" :class="[popupTab === 'sung' ? 'active' : 'inactive']">
							已唱 {{ sungList.length }}
						</text>
						<view v-if="popupTab === 'sung'" class="active-line" />
					</view> -->
				</view>
				<image :src="ImageInfo.icon_cha" class="close-btn" @click="close" />
			</view>

			<scroll-view class="popup-scroll" scroll-y :show-scrollbar="false">
				<view class="scroll-inner">
					<template v-if="popupTab === 'ordered'">
						<view v-if="currentSinging && currentSinging.id" class="singing-card">
							<view class="song-left">
								<view class="name-row">
									<view class="song-name">{{ currentSinging.name }}</view>
									<view v-if="currentSinging.user" class="user-info-pill">
										<view class="avatar-box">
											<view class="avatar" :style="{ backgroundImage: `url(${currentSinging.user.avatar})` }" />
											<view class="vip-badge">
												<image src="https://img.js.design/assets/img/621dd35e12817d624101831b.jpg" mode="aspectFill" />
											</view>
										</view>
										<view class="nickname">{{ currentSinging.user.nickname }}</view>
									</view>
								</view>
								<view class="sub-info">
									<view class="score-tag">评分</view>
									<text class="text">{{ currentSinging.singer }} · {{ currentSinging.album }}</text>
								</view>
							</view>
							<view class="status-right">
								<image src="/static/image/requestSong/singing.png" class="status-icon" mode="heightFix" />
								<text class="status-text">演唱中</text>
							</view>
						</view>

						<view v-if="orderedList.length > 0" class="list-control-bar">
							<view class="title-area">
								<view class="highlighter" />
								<text class="title-text">已点歌曲</text>
							</view>
							<view class="mode-switch" @click="togglePlayMode">
								<image src="/static/image/requestSong/Random.png" class="mode-icon" />
								<text class="mode-text">{{ playMode === 'sequence' ? '顺序播放' : '随机播放' }}</text>
							</view>
						</view>

						<view v-if="orderedList.length > 0" class="song-list-group">
							<view v-for="(item, index) in orderedList as any[]" :key="item.id" class="popup-song-item">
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
									<view class="action-btn" @click="$emit('top', index)">
										<image src="/static/image/requestSong/pintotop1.png" class="btn-icon" />
										<text class="btn-text">置顶</text>
									</view>
									<view class="action-btn" @click="$emit('delete', index)">
										<image
											src="https://img.js.design/assets/img/68ea2748c3a1ea0264725e8d.png#3d5393651c1828cbe3713b462d3da930"
											class="btn-icon" />
										<text class="btn-text">删除</text>
									</view>
								</view>
							</view>
						</view>
						<EmptyState v-else text="您还没有已点歌曲哦" />
					</template>

					<template v-if="popupTab === 'sung'">
						<view v-if="sungList.length > 0" class="list-control-bar">
							<view class="title-area">
								<view class="highlighter" />
								<text class="title-text">已唱歌曲</text>
							</view>
						</view>
						<view v-if="sungList.length > 0" class="song-list-group">
							<view v-for="(item) in sungList as any[]" :key="item.id" class="popup-song-item">
								<view class="song-left">
									<view class="name-row">
										<text class="song-name">{{ item.name }}</text>
									</view>
									<view class="sub-info">
										<view class="score-tag">评分</view>
										<text class="text">{{ item.singer }} · {{ item.album }}</text>
									</view>
								</view>
								<view class="action-right">
									<view class="action-btn" @click="$emit('resing', item)">
										<image src="/static/image/requestSong/heavy.png" class="btn-icon" />
										<text class="btn-text">重唱</text>
									</view>
								</view>
							</view>
						</view>
						<EmptyState v-else text="您还没有已唱歌曲哦" />
					</template>

					<view style="height: 40px;" />
				</view>
			</scroll-view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
// --- 已点歌曲弹窗样式 ---
.ordered-popup-mask {
	position: fixed;
	top: 0;
	left: 0;
	width: 100%;
	height: 100vh;
	background: rgba(0, 0, 0, 0.6); // 遮罩层
	z-index: 999;
	display: flex;
	flex-direction: column;
	justify-content: flex-end; // 底部对齐

	.ordered-popup-content {
		width: 100%;
		height: 85vh; // 占据屏幕 85% 高度
		background: linear-gradient(180deg, $uni-color-yellow 0%, rgba(245, 245, 245, 1) 15%);
		border-radius: 20px 20px 0 0;
		display: flex;
		flex-direction: column;
		padding: 12px;
		box-sizing: border-box;

		// 顶部 Header
		.popup-header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 0 10px 10px 10px;

			.tabs {
				display: flex;
				align-items: center;

				.tab-item {
					margin-right: 25px;
					position: relative;
					display: flex;
					flex-direction: column;
					align-items: center;

					.tab-text {
						font-size: 16px;
						line-height: 22px;
						transition: all 0.2s;

						&.active {
							font-weight: 700; // 稍微加粗
							color: $uni-color-black;
						}

						&.inactive {
							font-weight: 400;
							color: $uni-color-dark-gray;
						}
					}

					.active-line {
						margin-top: 4px;
						width: 24px;
						height: 0;
						border-bottom: 5px solid rgba(255, 195, 0, 1);
						border-radius: 4px;
					}
				}
			}

			.close-btn {
				width: 10px;
				height: 10px;
				padding: 5px; // 增加点击区域
			}
		}

		// 滚动内容区
		.popup-scroll {
			flex: 1;
			height: 0;

			.scroll-inner {
				padding-bottom: 20px;
			}
		}

		// 演唱中卡片 (白色卡片)
		.singing-card {
			background: #fff;
			border-radius: 12px;
			padding: 12px;
			display: flex;
			justify-content: space-between;
			align-items: center;
			margin-bottom: 18px;

			.song-left {
				flex: 1;
				display: flex;
				flex-direction: column;

				// --- 新增：在这里补充 name-row 的布局样式 ---
				.name-row {
					display: flex;
					align-items: center;
					margin-bottom: 4px;

					.song-name {
						font-size: 16px;
						color: $uni-color-text-black;
						max-width: 140px; // 稍微给宽一点
						overflow: hidden;
						text-overflow: ellipsis;
						white-space: nowrap;
					}

					// 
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
							margin-left: 4px;
							line-height: 1;
						}
					}
				}

				.sub-info {
					display: flex;
					align-items: center;

					.score-tag {
						border: 0.5px solid $uni-color-red;
						color: $uni-color-red;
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
						color: #999;
					}
				}
			}

			.status-right {
				display: flex;
				flex-direction: column;
				align-items: center;

				.status-icon {
					height: 20px;
					width: 20px;
					margin-bottom: 4px;
				}

				.status-text {
					font-size: 10px;
					color: rgba(255, 195, 0, 1); // 演唱中颜色
					font-weight: 700;
				}
			}
		}

		// 列表控制栏 (标题 + 模式切换)
		.list-control-bar {
			display: flex;
			align-items: center;
			justify-content: space-between;
			margin-bottom: 16px;

			.title-area {
				position: relative;
				display: flex;
				align-items: center;

				.title-text {
					position: relative;
					z-index: 2;
					font-size: 16px;
					font-weight: 400;
					color: $uni-color-text-black;
				}

				.highlighter {
					position: absolute;
					bottom: 0;
					left: 0;
					width: 100%;
					height: 8px;
					background: linear-gradient(270deg, $uni-color-yellow 0%, rgba(245, 245, 245, 0) 100%);
					border-radius: 4px;
					z-index: 1;
				}
			}

			.mode-switch {
				width: 84px;
				height: 30px;
				border: 0.5px solid rgba(51, 51, 51, 0.5); // 0.5 opacity border
				border-radius: 55px;
				display: flex;
				align-items: center;
				justify-content: center;

				.mode-icon {
					width: 14px;
					height: 14px;
					margin-right: 4px;
				}

				.mode-text {
					font-size: 12px;
					color: $uni-color-black;
				}
			}
		}

		// 通用歌曲项样式 (包含 Ordered 和 Sung)
		.song-list-group {
			.popup-song-item {
				background: #fff;
				border-radius: 12px;
				padding: 12px 12px 12px 16px;
				display: flex;
				justify-content: space-between;
				align-items: center;
				margin-bottom: 10px;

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
							color: $uni-color-text-black;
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
								width: 22px;
								height: 22px;
								margin-right: 4px;

								.avatar {
									width: 100%;
									height: 100%;
									border-radius: 50%;
									background-size: cover;
									background-position: center;
									border: 1px solid #fff; // 防止背景干扰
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
								margin-left: 4px;
								font-size: 10px;
								background: $uni-color-yellow;
								color: $uni-color-black;
								line-height: 1;
							}
						}
					}

					.sub-info {
						display: flex;
						align-items: center;

						.score-tag {
							border: 0.5px solid $uni-color-red;
							color: $uni-color-red;
							font-size: 9px;
							padding: 0 4px;
							border-radius: 2px;
							margin-right: 6px;
							height: 14px;
							line-height: 12px;
						}

						.text {
							font-size: 12px;
							color: #999;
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
							color: #666;
						}
					}
				}
			}
		}
	}
}
</style>