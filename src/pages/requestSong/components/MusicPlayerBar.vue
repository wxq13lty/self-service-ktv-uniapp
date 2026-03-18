<script setup lang="ts">
import { playControl } from '@/api/requestSong/index'
import { userRommId } from '@/stores/app'
const roomId = userRommId()
defineProps({
	state: {
		type: Object,
		default: () => ({ isPlaying: false, name: '', singer: '', cover: '' })
	}
})
defineEmits(['open-popup', 'open-control'])
function toggleCut() {
	playControl({ type: '3', roomId: roomId.roomId })
}
</script>

<template>
	<view class="music-player-bar">
		<view class="left-content">
			<view class="logo-box">
				<view class="logo-circle" :class="{ rotate: state.isPlaying }"
					:style="{ backgroundImage: state.isPlaying ? `url(${state.cover})` : 'url(https://img.js.design/assets/img/68fad1f9ba276a0e8a4ee7c5.png#a81c476ec4ea0773f6d38c889fa73e9c)' }" />
			</view>
			<view class="info-text">
				<view class="p-song-name">{{ state.isPlaying ? state.name : '暂无歌曲播放~' }}</view>
				<view class="p-singer-name">{{ state.isPlaying ? (`歌手：${state.singer}`) : '快去点一首吧' }}</view>
			</view>
		</view>
		<view class="right-controls">
			<!-- <view class="control-item" @click="$emit('open-popup')">
				<image src="@/static/image/requestSong/already1.png" class="c-icon" />
				<text class="c-text">已点</text>
			</view> -->
			<view class="control-item" @click="$emit('open-control')">
				<image src="https://img.js.design/assets/img/68e9b58840d5d2a02efa5bc9.png#28479a9261a388218db79cf7a508f828" class="c-icon" />
				<text class="c-text">调控</text>
			</view>
			<view class="control-item" @click="toggleCut">
				<image src="https://img.js.design/assets/img/68e9b608c3a1ea026458af75.png#8b0ca5ae10e0b27066738563e135feba" class="c-icon" />
				<text class="c-text">切歌</text>
			</view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
// 底部播放器 
.music-player-bar {
	position: fixed;
	bottom: 90px;
	left: 12px;
	right: 12px;
	height: 51px;
	background: $uni-color-yellow;
	border-radius: 50px;
	padding: 5px;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: space-between;
	z-index: 90;

	.left-content {
		display: flex;
		align-items: center;

		.logo-box {
			width: 42px;
			height: 42px;
			display: flex;
			align-items: center;
			justify-content: center;
			border: 2px solid $uni-color-text-black;
			border-radius: 50%;

			.logo-circle {
				width: 38px;
				height: 38px;
				border-radius: 50%;
				background-size: cover;
				background-position: center;

				&.rotate {
					animation: spin 10s linear infinite;
				}
			}
		}

		.info-text {
			margin-left: 11px;
			display: flex;
			flex-direction: column;
			justify-content: center;

			.p-song-name {
				font-size: 16px;
				font-weight: 400;
				color: $uni-color-black;
				line-height: 1.2;
				max-width: 120px;
				overflow: hidden;
				text-overflow: ellipsis;
				white-space: nowrap;
			}

			.p-singer-name {
				font-size: 10px;
				font-weight: 400;
				color: $uni-color-black;
				line-height: 1.2;
				margin-top: 2px;
			}
		}
	}

	.right-controls {
		display: flex;
		align-items: center;
		padding-right: 15px;

		.control-item {
			display: flex;
			flex-direction: column;
			align-items: center;
			margin-left: 18px;

			.c-icon {
				width: 12px;
				height: 12px;
			}

			.c-text {
				font-size: 8px;
				font-weight: 400;
				color: $uni-color-dark-gray;
				margin-top: 4px;
			}
		}
	}
}

@keyframes spin {
	from { transform: rotate(0deg); }
	to { transform: rotate(360deg); }
}
</style>