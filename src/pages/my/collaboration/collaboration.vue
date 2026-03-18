<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { ref } from 'vue'
import Navbar from '@/components/navbar/navbar.vue'

// 表单数据
const formData = ref({
	contactName: '',
	phone: '',
	cooperationType: '我要开电',
	remark: ''
})

// 合作方向选项
const cooperationOptions = ['我要开电', '成为代理', '购买整套方案']

// 是否提交中
const submitting = ref(false)

// 是否显示成功状态
const showSuccess = ref(false)

onLoad(() => {
	uni.setNavigationBarColor({
		frontColor: '#000000',
		backgroundColor: '#fdf100'
	})
})

function selectCooperationType(type: string) {
	formData.value.cooperationType = type
}

async function handleSubmit() {
	if (!formData.value.contactName.trim()) {
		uni.showToast({ title: '请输入联系人姓名', icon: 'none' })
		return
	}
	if (!formData.value.phone.trim()) {
		uni.showToast({ title: '请输入手机号码', icon: 'none' })
		return
	}
	if (!/^1[3-9]\d{9}$/.test(formData.value.phone)) {
		uni.showToast({ title: '请输入正确的手机号码', icon: 'none' })
		return
	}

	submitting.value = true
	try {
		await new Promise(resolve => setTimeout(resolve, 1000))
		showSuccess.value = true
	} catch {
		uni.showToast({ title: '提交失败，请重试', icon: 'none' })
	} finally {
		submitting.value = false
	}
}

function makePhoneCall() {
	uni.makePhoneCall({
		phoneNumber: '123-123-1234'
	})
}
</script>

<template>
	<view class="page-container">
		<Navbar :back="true" title="我要合作" />

		<!-- 黄色背景区域 -->
		<view class="yellow-header" />

		<view class="page-content">
			<!-- 白色卡片容器 -->
			<view class="card-container">
				<!-- 品牌信息区 - 始终显示 -->
				<view class="brand-section">
					<text class="brand-name">唛氪KTV</text>
					<view class="brand-tag">
						AI点歌 · 巨好唱
					</view>
					<view class="brand-title">
						<text>欢迎咨询</text>
						<text class="highlight">合作</text>
						<text>事宜</text>
					</view>
				</view>

				<!-- 表单内容 -->
				<view v-if="!showSuccess">
					<!-- 表单区域 -->
					<view class="form-section">
						<!-- 联系人 -->
						<view class="form-item form-item-row">
							<view class="form-label">
								<text class="required">*</text>
								<text>联系人</text>
							</view>
							<input v-model="formData.contactName" class="form-input" placeholder="请输入真实姓名"
								placeholder-class="placeholder-style">
						</view>

						<!-- 手机号 -->
						<view class="form-item form-item-row">
							<view class="form-label">
								<text class="required">*</text>
								<text>手机号码</text>
							</view>
							<input v-model="formData.phone" class="form-input" placeholder="请输入手机号码"
								placeholder-class="placeholder-style" :maxlength="11" type="number">
						</view>

						<!-- 合作方向 -->
						<view class="form-item">
							<view class="form-label">
								<text class="required">*</text>
								<text>合作方向</text>
							</view>
							<view class="cooperation-options">
								<view v-for="option in cooperationOptions" :key="option" class="option-item"
									:class="{ active: formData.cooperationType === option }"
									@click="selectCooperationType(option)">
									<text>{{ option }}</text>
								</view>
							</view>
						</view>

						<!-- 备注说明 -->
						<view class="form-item">
							<view class="form-label">
								<text>备注说明</text>
							</view>
							<textarea v-model="formData.remark" class="form-textarea" placeholder="请输入您的备注"
								placeholder-class="placeholder-style" :maxlength="200" />
						</view>
					</view>

					<!-- 提交按钮 -->
					<view class="submit-section">
						<button class="submit-btn" :loading="submitting" :disabled="submitting" @click="handleSubmit">
							{{ submitting ? '提交中...' : '提交' }}
						</button>
						<view class="hotline" @click="makePhoneCall">
							<text>— 咨询热线:123-123-1234 —</text>
						</view>
					</view>
				</view>

				<!-- 成功状态 -->
				<view v-else class="success-section">
					<view class="success-icon">
						<text class="check-mark">✓</text>
					</view>
					<text class="success-text">我们已收到了您的合作申请~</text>
					<view class="hotline" @click="makePhoneCall">
						<text>— 咨询热线:123-123-1234 —</text>
					</view>
				</view>
			</view>

			<!-- 说明文字容器 -->
			<view class="card-container">
				<view class="tips-section">
					<view class="tip-item">
						<text class="tip-num">1</text>
						<text class="tip-text">、提交合作申请，工作人员将在3个工作日内与您电话联系。</text>
					</view>
					<view class="tip-item">
						<text class="tip-num">2</text>
						<text class="tip-text">、提交合作申请，工作人员将在3个工作日内与您电话联系。</text>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
.page-container {
	min-height: 100vh;
	background-color: #F5F5F5;
	position: relative;
}

// 黄色背景头部
.yellow-header {
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	height: 300rpx;
	background-color: #FDF100;
	z-index: 1;
}

.page-content {
	padding: 20rpx;
	position: relative;
	z-index: 2;
	margin-top: 10rpx;
}

// 白色卡片容器
.card-container {
	background-color: #FFFFFF;
	border-radius: 20rpx;
	padding: 40rpx 30rpx;
	margin-bottom: 20rpx;
	box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

// 品牌信息区
.brand-section {
	display: flex;
	flex-direction: column;
	align-items: center;
	margin-bottom: 20rpx;

	.brand-name {
		font-size: 42rpx;
		font-weight: 900;
		color: #000000;
		margin-right: 20rpx;
	}

	.brand-tag {
		display: inline-flex;
		align-items: center;
		font-size: 32rpx;
		font-weight: 900;
		background: linear-gradient(180deg, rgba(255, 235, 59, 1) 0%, rgba(75, 196, 33, 1) 100%);
		-webkit-background-clip: text;
		background-clip: text;
		-webkit-text-fill-color: transparent;
		margin-bottom: 20rpx;
	}

	.brand-title {
		font-size: 52rpx;
		font-weight: 600;
		color: #333333;

		.highlight {
			color: rgba(255, 195, 0, 1);
			font-weight: 700;
			font-size: 60rpx;
		}
	}
}

// 表单区域
.form-section {
	margin-bottom: 40rpx;

	.form-item {
		margin-bottom: 0;
		padding: 20rpx 0;
		border-bottom: 1px solid #F0F0F0;

		&:last-child {
			border-bottom: none;
		}

		&.form-item-row {
			display: flex;
			align-items: center;
			gap: 20rpx;

			.form-label {
				margin-bottom: 0;
				white-space: nowrap;
				min-width: 140rpx;
			}

			.form-input {
				flex: 1;
			}
		}

		.form-label {
			display: flex;
			align-items: center;
			margin-bottom: 16rpx;
			font-size: 28rpx;
			color: #333333;
			font-weight: 500;

			.required {
				color: #FF4D4F;
				margin-right: 8rpx;
			}
		}

		.form-input {
			height: 88rpx;
			border: none;
			border-radius: 0;
			padding: 0 24rpx;
			font-size: 28rpx;
			color: #333333;
			background-color: transparent;
		}

		.placeholder-style {
			color: #999999;
			font-size: 28rpx;
		}

		.form-textarea {
			width: 100%;
			height: 200rpx;
			background-color: #F5F5F5;
			border-radius: 16rpx;
			padding: 24rpx;
			font-size: 28rpx;
			color: #333333;
			box-sizing: border-box;
		}
	}
}

// 合作方向选项
.cooperation-options {
	display: flex;
	gap: 20rpx;

	.option-item {
		flex: 1;
		height: 72rpx;
		background-color: #F5F5F5;
		border-radius: 36rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 26rpx;
		color: #666666;
		transition: all 0.3s;

		&.active {
			background-color: #FDF100;
			color: #333333;
			font-weight: 600;
		}
	}
}

// 提交区域
.submit-section {
	.submit-btn {
		width: 100%;
		height: 96rpx;
		background: linear-gradient(90deg, #FFF280 0%, #FFE600 100%);
		border-radius: 20rpx;
		font-size: 32rpx;
		color: #333333;
		font-weight: 600;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 24rpx;

		&::after {
			border: none;
		}

		&:active {
			opacity: 0.8;
		}
	}

	.hotline {
		text-align: center;
		font-size: 24rpx;
		color: #999999;
	}
}

// 成功状态
.success-section {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 60rpx 0;

	.success-icon {
		width: 300rpx;
		height: 300rpx;
		background-color: #FDF100;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 40rpx;

		.check-mark {
			font-size: 100rpx;
			color: #333333;
			font-weight: 700;
		}
	}

	.success-text {
		font-size: 43rpx;
		font-weight: 600;
		color: #333333;
		margin-bottom: 40rpx;
	}

	.hotline {
		text-align: center;
		font-size: 24rpx;
		color: #999999;
	}
}

// 底部说明
.tips-section {
	padding: 0 10rpx;

	.tip-item {
		display: flex;
		align-items: flex-start;
		margin-bottom: 20rpx;
		font-size: 22rpx;
		color: #666666;
		line-height: 1.6;

		&:last-child {
			margin-bottom: 0;
		}

		.tip-num {
			color: #999999;
			min-width: 30rpx;
		}

		.tip-text {
			flex: 1;
		}
	}
}
</style>
