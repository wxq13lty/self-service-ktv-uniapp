<script setup lang="ts">
type TierLevel = 0 | 1 | 2 | 3 | 4
interface MembershipStyle {
	cardBg: string
	textColor: string
	iconBgGradient: string
	progressBgGradient: string
}
interface MembershipInfo {
	id: number
	storeName: string
	tierName: string
	tierLevel: TierLevel
	currentPoints: number
	maxPoints: number
	style: MembershipStyle
}

defineProps<{
	visible: boolean
	memberInfo: MembershipInfo
}>()

const emit = defineEmits(['close'])

function closePopup() {
	emit('close')
}

// 辅助函数 (与 MemberCard 中相同)
function getTierBgImage(level: TierLevel): string {
	return `/static/image/my/${level}.png`
}
</script>

<template>
	<view v-if="visible" class="upgrade-popup-mask">
		<view class="popup-content">
			<view class="popup-title">升级成功！</view>
			<view class="card-wrapper member-card" :style="{ background: memberInfo.style.cardBg }">
				<image class="bg-tier-icon" :src="getTierBgImage(memberInfo.tierLevel)" mode="aspectFit" />
				<view class="card-content">
					<view class="store-name" :style="{ color: memberInfo.style.textColor }">
						{{ memberInfo.storeName }}
					</view>
					<view class="tier-header">
						<view class="tier-icon-svg" :style="{ background: memberInfo.style.iconBgGradient }" />
						<text class="tier-text" :style="{ color: memberInfo.style.textColor }">
							{{ memberInfo.tierName
							}}
						</text>
					</view>

					<view class="card-footer">
						<view class="progress-section">
							<view class="points-text-group" :style="{ color: memberInfo.style.textColor }">
								<text class="current-point">{{ memberInfo.currentPoints }}</text>
								<text class="max-point">/{{ memberInfo.maxPoints }} 经验值</text>
							</view>
							<view class="rights-group" :style="{ color: memberInfo.style.textColor }">
								<text>会员权益</text>
								<view class="right-icon-svg" :style="{ background: memberInfo.style.textColor }" />
							</view>
						</view>
						<view class="progress-bar-track">
							<view class="progress-bar-fill"
								:style="{ width: `${memberInfo.currentPoints / memberInfo.maxPoints * 100}%`, background: memberInfo.style.progressBgGradient }" />
						</view>
					</view>
				</view>
			</view>
			<view class="close-btn" @click="closePopup">
				<text style="font-size: 24px; color: white;">×</text>
			</view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
.upgrade-popup-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background-color: rgba(0, 0, 0, 0.6); // 半透明遮罩
	z-index: 999; // 确保在最上层
	display: flex;
	justify-content: center;
	align-items: center;
}

.popup-content {
	width: 80%;
	// background-color: transparent;
	border-radius: 16px;
	display: flex;
	flex-direction: column;
	align-items: center;
	position: relative;
}

.popup-title {
	font-size: 20px;
	font-weight: bold;
	color: white;
	margin-bottom: 20px;
}

.close-btn {
	margin-top: 30px;
	width: 40px;
	height: 40px;
	border: 2px solid white;
	border-radius: 50%;
	display: flex;
	justify-content: center;
	align-items: center;
	cursor: pointer;
}

// --- 以下样式直接复用自 MemberCard.vue ---
/* --- 卡片通用基础样式 --- */
.card-wrapper {
	width: 100%; // 弹窗内宽度占满
	height: 163px;
	border-radius: 12px;
	padding: 24px 24px 20px 24px;
	box-sizing: border-box;
	position: relative;
	box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2); // 加重阴影
	flex-shrink: 0;

	.bg-tier-icon {
		position: absolute;
		top: -6px;
		right: 0;
		width: 156px;
		height: 85px;
		z-index: 0;
	}

	.card-content {
		position: relative;
		z-index: 1;
		height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
	}
}

.tier-icon-svg,
.right-icon-svg {
	display: inline-block;
	-webkit-mask-repeat: no-repeat;
	mask-repeat: no-repeat;
	-webkit-mask-size: contain;
	mask-size: contain;
}

/* --- 会员卡特定样式 --- */
.member-card {
	border: 1px solid rgba(255, 255, 255, 0.2);

	.store-name {
		font-size: 18px;
		font-weight: 700;
		line-height: 18px;
	}

	.tier-header {
		display: flex;
		align-items: center;
		margin-top: 15px;

		.tier-icon-svg {
			width: 19px;
			height: 19px;
			margin-right: 5px;
			-webkit-mask-image: url('@/static/image/my/start.svg');
			mask-image: url('@/static/image/my/start.svg');
		}

		.tier-text {
			font-size: 20px;
			font-weight: 700;
			line-height: 26px;
		}
	}
}

/* 卡片底部区域 */
.card-footer {
	width: 100%;

	.progress-section {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		margin-bottom: 6px;

		.points-text-group {
			.current-point {
				font-size: 16px;
				font-weight: 700;
				line-height: 16px;
				margin-right: 2px;
			}

			.max-point {
				font-size: 12px;
				font-weight: 300;
				line-height: 16px;
			}
		}

		.rights-group {
			display: flex;
			align-items: center;
			font-size: 12px;
			font-weight: 700;
			line-height: 16px;

			.right-icon-svg {
				width: 4px;
				height: 7px;
				margin-left: 4px;
				-webkit-mask-image: url('@/static/image/my/right.svg');
				mask-image: url('@/static/image/my/right.svg');
			}
		}
	}

	.progress-bar-track {
		width: 100%;
		height: 4px;
		background: rgba(255, 255, 255, 0.3);
		border-radius: 5px;
		overflow: hidden;

		.progress-bar-fill {
			height: 100%;
			border-radius: 5px;
			transition: width 0.3s ease;
		}
	}
}
</style>