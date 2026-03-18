<script setup lang="ts">
import { computed, onMounted, ref, useSlots } from 'vue'
import {ImageInfo} from "@/utils/ImageInfo";

defineProps<{
	visible: boolean
	btnText?: string
}>()

const emit = defineEmits(['close', 'refresh', 'confirm'])
const slots = useSlots()

const hasDefaultSlot = computed(() => !!slots.default)

function close() {
	emit('close')
}

function handleBtnClick() {
	emit('confirm')
}

const user = ref({
	avatarUrl: 'https://img.js.design/assets/img/647327676bd57be525ac8e80.png',
	nickname: '用户昵称'
})

const countdown = ref(180)
onMounted(() => {
	const timer = setInterval(() => {
		if (countdown.value > 0) {
			countdown.value--
		} else {
			clearInterval(timer)
		}
	}, 1000)
})
</script>

<template>
	<view v-if="visible" class="mask" @click="close" @touchmove.stop.prevent="true">
		<view class="modal-container" @click.stop>
			<image class="top-right-decoration" :src="ImageInfo.righttop" mode="aspectFit" />

			<view class="modal-content">
				<view class="ktv-header">
					<image class="ktv-title-image" src="@/static/image/my/ktv.png" mode="aspectFit" />
				</view>

				<view class="modal_main" :class="{ 'has-slot': hasDefaultSlot && btnText }">
					<template v-if="!hasDefaultSlot">
						<view class="user-info">
							<image class="user-avatar" :src="user.avatarUrl" mode="aspectFill" />
							<text class="user-nickname">{{ user.nickname }}</text>
						</view>

						<view class="qr-code-area">
							<view class="qr-code-wrapper">
								<image class="qr-code-image" src="https://example.com/dynamic-qr-code.png" mode="scaleToFill" />
								<image class="mic-ktv-logo"
									src="https://img.js.design/assets/img/68fad1f9ba276a0e8a4ee7c5.png#a81c476ec4ea0773f6d38c889fa73e9c"
									mode="aspectFit" />
							</view>
						</view>

						<view class="refresh-area">
							<view class="refresh-button">
								<text class="refresh-text">刷新</text>
								<text class="countdown-time">({{ countdown }}s)</text>
							</view>
						</view>
					</template>

					<slot v-else />

					<view v-if="btnText" class="floating-yellow-btn" @click="handleBtnClick">
						{{ btnText }}
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
$content-width: 368px;

.mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background-color: rgba(0, 0, 0, 0.6);
	z-index: 999;
	display: flex;
	align-items: center;
	justify-content: center;
}

.modal-container {
	width: $content-width;
	position: relative;
	display: flex;
	justify-content: center;

	.top-right-decoration {
		position: absolute;
		top: -30px;
		right: 0;
		width: 141px;
		height: 90px;
		z-index: 1002;
		pointer-events: none;
	}
}

.modal-content {
	width: 100%;
	height: auto;
	min-height: 200px;

	background: linear-gradient(330deg, rgba(249, 255, 181, 1) 0%, rgba(255, 234, 232, 1) 100%) padding-box,
		linear-gradient(to right, #D8FBFF, #FFE2E0, #F3F9B7) border-box;
	border: 4px solid transparent;
	border-radius: 16px;

	display: flex;
	flex-direction: column;
	align-items: center;
	position: relative;

	padding-bottom: 30px;

	.ktv-header {
		height: 40px;
		width: 100%;
		display: flex;
		justify-content: center;
		align-items: center;
		margin-bottom: 10px;
		margin-top: 10px;

		.ktv-title-image {
			height: 40px;
			width: 80px;
		}
	}

	.modal_main {
		width: 341px;
		height: auto;
		padding: 18px;
		box-sizing: border-box;

		background: rgba(255, 255, 255, 1);
		border-radius: 8px;
		position: relative;

		/* 修改重点2：因为父级加了padding-bottom，这里margin-bottom可以减小或去掉，避免间距过大 */
		margin-bottom: 0px;

		/* 修改重点3：当有插槽内容且有按钮时，增加内部下边距 */
		/* 目的是让插槽内容和底边的按钮保持距离，不被按钮遮挡文字 */
		&.has-slot {
			padding-bottom: 50px;
		}

		.floating-yellow-btn {
			position: absolute;
			bottom: 0;
			left: 50%;
			/* 悬挂在底边线，一半在里，一半在外 */
			transform: translate(-50%, 50%);
			width: 160px;
			height: 30px;
			background: linear-gradient(0deg, rgba(255, 242, 128, 1) 0%, rgba(255, 244, 140, 1) 100%, rgba(253, 241, 0, 1) 100%);
			border-radius: 8px;
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 16px;
			font-weight: 500;
			color: #333;
			box-shadow: 0 4px 10px rgba(253, 241, 0, 0.3);
			z-index: 10;
		}

		.user-info {
			display: flex;
			flex-direction: column;
			align-items: center;

			.user-avatar {
				width: 48px;
				height: 48px;
				border-radius: 50%;
				object-fit: cover;
				box-shadow: 0 0 5px rgba(0, 0, 0, 0.1);
			}

			.user-nickname {
				margin-top: 6px;
				font-size: 16px;
				color: rgba(51, 51, 51, 1);
			}
		}

		.qr-code-area {
			display: flex;
			justify-content: center;
			margin-top: 13px;
			margin-bottom: 13px;

			.qr-code-wrapper {
				width: 200px;
				height: 200px;
				position: relative;
				background-color: #D8FBFF;
				display: flex;
				align-items: center;
				justify-content: center;

				.qr-code-image {
					width: 100%;
					height: 100%;
				}

				.mic-ktv-logo {
					position: absolute;
					width: 42px;
					height: 42px;
					border-radius: 50px;
					background-color: #fff;
					padding: 2px;
				}
			}
		}

		.refresh-area {
			display: flex;
			justify-content: center;

			.refresh-button {
				width: 114px;
				height: 46px;
				border-radius: 16px;
				background: rgba(245, 245, 245, 1);
				display: flex;
				align-items: center;
				justify-content: center;
				flex-direction: column;

				.refresh-text {
					font-size: 20px;
					color: rgba(128, 128, 128, 1);
				}

				.countdown-time {
					font-size: 12px;
					color: rgba(166, 166, 166, 1);
				}
			}
		}
	}
}
</style>