<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps({
	visible: { type: Boolean, default: false }
})

const emits = defineEmits(['update:visible', 'confirm'])

const passcode = ref('')
const errorMsg = ref('')

// 监听 visible 变化，打开时清空输入
watch(() => props.visible, (val) => {
	if (val) {
		passcode.value = ''
		errorMsg.value = ''
	}
})

function close() {
	emits('update:visible', false)
	passcode.value = ''
	errorMsg.value = ''
}

function confirm() {
	const code = passcode.value.trim()

	// 校验密码格式
	if (!code) {
		errorMsg.value = '请输入密码'
		return
	}
	if (!/^\d+$/.test(code)) {
		errorMsg.value = '密码必须是数字'
		return
	}
	if (code.length < 4 || code.length > 9) {
		errorMsg.value = '密码长度应为4-9位'
		return
	}

	emits('confirm', code)
	close()
}

function onInput(e: Event) {
	const value = (e.target as HTMLInputElement).value
	// 只允许输入数字
	passcode.value = value.replace(/\D/g, '').slice(0, 9)
	errorMsg.value = ''
}
</script>

<template>
	<view v-if="visible" class="popup-mask" @click="close" @touchmove.stop.prevent>
		<view class="popup-content" @click.stop>
			<view class="popup-header">
				<view class="title-box">
					<text class="title">设置密码</text>
				</view>
				<view class="close-btn" @click="close">×</view>
			</view>

			<view class="popup-body">
				<view class="form-item">
					<text class="label">管理员密码</text>
					<input
						class="input"
						type="number"
						:maxlength="9"
						placeholder="请输入4-9位数字密码"
						:value="passcode"
						@input="onInput"
					/>
					<text v-if="errorMsg" class="error">{{ errorMsg }}</text>
				</view>
			</view>

			<view class="footer-btns">
				<view class="btn confirm-btn" @click="confirm">确定</view>
			</view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
.popup-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.5);
	z-index: 999;
	display: flex;
	align-items: flex-end;
	justify-content: center;
}

.popup-content {
	width: 100%;
	background: linear-gradient(0deg, rgba(245, 245, 245, 1) 50%, rgba(253, 241, 0, 1) 100%);
	border-radius: 16px 16px 0 0;
	padding: 0 12px 16px 12px;
	padding-bottom: calc(16px + constant(safe-area-inset-bottom));
	padding-bottom: calc(16px + env(safe-area-inset-bottom));
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
}

.popup-header {
	position: relative;
	flex-shrink: 0;
	height: 56px;
	display: flex;
	align-items: center;
	margin-top: 30px;

	.title-box {
		flex: 1;
		display: flex;
		align-items: center;
		height: 100%;
		justify-content: flex-start;
		padding-left: 4px;

		.title {
			font-size: 24px;
			font-weight: 700;
			color: rgba(56, 56, 56, 1);
		}
	}

	.close-btn {
		position: absolute;
		right: 0;
		top: 50%;
		transform: translateY(-50%);
		font-size: 24px;
		color: #666;
		padding: 10px;
		line-height: 1;
		z-index: 10;
	}
}

.popup-body {
	max-height: 60vh;
	min-height: 150px;
	margin-bottom: 12px;

	.form-item {
		background: #fff;
		border-radius: 8px;
		padding: 16px;
		margin: 12px 0;

		.label {
			font-size: 14px;
			color: #333;
			margin-bottom: 12px;
			display: block;
		}

		.input {
			width: 100%;
			height: 44px;
			background: #f5f5f5;
			border-radius: 8px;
			padding: 0 12px;
			font-size: 16px;
			color: #333;
			box-sizing: border-box;
		}

		.error {
			font-size: 12px;
			color: #ff4d4f;
			margin-top: 8px;
			display: block;
		}

	}
}

.footer-btns {
	display: flex;
	justify-content: center;
	margin-top: 10px;

	.btn {
		width: 46%;
		height: 44px;
		line-height: 44px;
		text-align: center;
		border-radius: 8px;
		font-size: 15px;
		color: #383838;

		&.cancel-btn {
			background: linear-gradient(90deg, rgba(232, 232, 232, 1) 0%, rgba(212, 212, 212, 1) 100%);
		}

		&.confirm-btn {
			background: linear-gradient(90deg, rgba(255, 242, 128, 1) 0%, rgba(255, 230, 0, 1) 100%);
			font-weight: 700;

			&.full-width {
				width: 100%;
			}
		}
	}
}
</style>
