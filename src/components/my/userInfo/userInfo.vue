<script setup lang="ts">
import { computed, ref } from 'vue'
import MemberCodeModal from '@/components/my/MemberCodeModal/MemberCodeModal.vue'
import { DEFAULT_AVATAR } from '@/utils/constrant'

const props = withDefaults(defineProps<{ userData?: any }>(), { userData: () => ({}) })

const hasUserData = computed(() => Object.keys(props.userData || {}).length > 0)
const showModal = ref(false)
function openMemberCode() {
	if (!hasUserData.value) {
		uni.showToast({ title: '请先登录', icon: 'none' })
		return
	}
	showModal.value = true
}

// 余额账单
function openBlance() {
	uni.navigateTo({
		url: '/pages/my/balanceStatement/balanceStatement'
	})
}
// 跳转我的卡券
function openVoucher() {
	uni.navigateTo({
		url: '/pages/my/myVoucher/myVoucher'
	})
}
// 点击登录逻辑
function handleLogin() {
	if (!hasUserData.value) {
		uni.navigateTo({
			url: '/pages/login/index'
		})
	}
}
</script>

<template>
	<view class="content" :class="{ 'content-guest': !hasUserData }">
		<view class="heade" @click="handleLogin">
			<view class="userInfo">
				<view class="userInfoLeft">
					<view class="avatar-box">
						<image v-if="hasUserData" :src="userData.avatar || userData.avatarUri || DEFAULT_AVATAR" mode="aspectFill" class="main-avatar" />
						<view v-else class="guest-avatar" />
						<view v-if="hasUserData" class="vip-badge">
							<image class="vip-badge-image" src="/static/image/vip.png" mode="aspectFit" />
						</view>
					</view>
					<view class="user">
						<view class="userName" @click="handleLogin">
							{{ hasUserData ? userData.nickname : '点击登录' }}
						</view>
						<view v-if="hasUserData" class="userPthone">
							{{ userData.phone }}
						</view>
					</view>
				</view>

				<view v-if="hasUserData" class="vip" @click="openMemberCode">
					<image src="https://img.js.design/assets/img/647327676bd57be525ac8e80.png" mode="aspectFit" />
					<text>会员码</text>
				</view>
				<image v-else src="@/static/image/my/right.png" style="width: 8px; height: 14px; margin-right: 8px;" />
			</view>
		</view>

		<view v-if="hasUserData" class="balance-container">
			<view class="balance-row">
				<view class="balance-item">
					<text class="amount">¥{{ userData.balance || 0 }}</text>
					<text class="label">通用余额</text>
				</view>
				<view class="balance-item" @click="openBlance">
					<text class="amount">¥{{ userData.storeBalance || 0 }}</text>
					<text class="label">单店余额</text>
				</view>
				<view class="balance-item" @click="openVoucher">
					<text class="amount">{{ userData.points || 0 }}</text>
					<text class="label text-purple">优惠卡券</text>
				</view>
			</view>
		</view>

		<MemberCodeModal :visible="showModal" @close="showModal = false" />
	</view>
</template>

<style lang="scss" scoped>
.content {
	box-sizing: border-box;
	padding: 12px 16px 16px 16px;
	min-height: 152px;
	border-radius: 8px;
	background: $uni-color-bg-write;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	margin-top: 20rpx;

	&.content-guest {
		min-height: 72px;
		justify-content: center;
		margin: 20px 0
	}

	.heade {
		flex: 1;

		.userInfo {
			display: flex;
			flex-direction: row;
			justify-content: space-between;
			align-items: center;

			.userInfoLeft {
				display: flex;
				flex: 1;
				min-width: 0;
				flex-direction: row;
				align-items: center;

				/* 头像区域封装 */
				.avatar-box {
					position: relative;
					width: 60px;
					height: 60px;

					.main-avatar,
					.guest-avatar {
						width: 100%;
						height: 100%;
						border-radius: 50%;
						border: 2px solid rgba(255, 255, 255, 0.2);
					}

					.main-avatar {
						background-color: #f5f5f5;
					}

					.guest-avatar {
						background: #d9d9d9;
					}

					/* 核心：会员标识绝对定位 */
					.vip-badge {
						position: absolute;
						right: 0;
						bottom: 0;
						border: 4rpx solid #fff;
						border-radius: 50%;
						width: 40rpx;
						height: 40rpx;
						box-sizing: border-box;
						display: flex;
						justify-content: center;
						align-items: center;
						background-color: #fff;

						.vip-badge-image {
							width: 100%;
							height: 100%;
						}
					}
				}

				.user {
					display: flex;
					flex: 1;
					min-width: 0;
					flex-direction: column;
					justify-content: center;
					margin-left: 10px;
					height: 59px;

					.userName {
						font-size: 18px;
						font-weight: 500;
						color: rgba(0, 0, 0, 1);
						margin-bottom: 4px;
						white-space: nowrap;
						overflow: hidden;
						text-overflow: ellipsis;
					}

					.userPthone {
						font-size: 12px;
						font-weight: 400;
						color: rgba(0, 0, 0, 0.65);
					}
				}
			}

.vip {
			min-width: 80px;
			min-height: 32px;
			border-radius: 66px;
			background: rgba(51, 51, 51, 1);
			display: flex;
			flex-direction: row;
			justify-content: center;
			align-items: center;
			padding: 0 10px;

				>image {
					width: 13px;
					height: 13px;
				}

				>text {
					margin-left: 3px;
					font-size: 10px;
					color: rgba(253, 241, 0, 1);
				}
			}
		}
	}

	/* 余额部分样式 */
	.balance-container {
		flex: 1;
		width: 100%;
		border-radius: 8px;
		background: rgba(245, 245, 245, 1);
		display: flex;
		align-items: center;
		margin-top: 30rpx;

		.balance-row {
			width: 100%;
			display: grid;
			grid-template-columns: repeat(3, 1fr);
			gap: 8px;
			padding: 0 8px;

			&.empty-state {
				justify-content: center;
				color: #999;
				font-size: 14px;
			}

			.balance-item {
				display: flex;
				flex-direction: column;
				align-items: center;
				justify-content: center;
				min-height: 60px;
				padding: 8px 0;

				.amount {
					font-size: 22px;
					font-weight: 500;
					line-height: 1.5;
					color: rgba(212, 48, 48, 1);
					margin-bottom: 4px;
				}

				/* 不设 color，用 UnoCSS 类控制：text-black/70 默认，text-purple 等 */
				.label {
					font-size: 14px;
					font-weight: 400;
					line-height: 1.4;
					margin-top: 4px;
				}
			}
		}
	}
}
</style>