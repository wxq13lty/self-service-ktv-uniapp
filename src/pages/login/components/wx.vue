<script lang="ts" setup>
	import type { LoginResponse } from '@/api/user'
	import { ref } from 'vue'
import { wxMiniProgramPhone } from '@/api/user'
	import {ImageInfo} from "@/utils/ImageInfo";

	defineProps({
		agreeLicence: {
			type: Boolean,
			default: true
		}
	})
	const emit = defineEmits(['toggle', 'success'])
	function toggleLoginType() {
		emit('toggle')
	}

	// 微信授权手机号登录
	const loading = ref(false)
	function login(ev: { detail: { code: string } }) {
		const code = ev.detail.code
		uni.login({
			provider: 'weixin', // 使用微信登录
			success({ code: jsCode }) {
				loading.value = true
				wxMiniProgramPhone(code, jsCode).then((res) => {
					const loginInfo = res.data || {} as LoginResponse
					uni.setStorageSync('token', loginInfo.token)
					uni.setStorageSync('loginInfo', loginInfo)
					emit('success')
				}).finally(() => {
					loading.value = false
				})
			}
		})
	}

	// h5模式下写死token方便调试
	function showTips() {
		// #ifdef MP-WEIXIN
		uni.showToast({
			icon: 'none',
			title: '请先阅读并勾选用户协议',
			duration: 3000
		})
		// #endif
		// #ifdef H5
		const res = { code: 200, data: { nickname: '卓君', phone: '13250030592', token: 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJsb2dpblR5cGUiOiJsb2dpbiIsImxvZ2luSWQiOjIsInJuU3RyIjoidmN1OTFGaG41T3BPQnVBQ1FnelRDTWhDeWRQam9MNW4iLCJhY2NvdW50Ijp7InVzZXJuYW1lIjoib0xkU3Q3V1YzcUZEUVFNbmxSb0M4MlJfeFlPNCIsIm5pY2tuYW1lIjoi5Y2T5ZCbIiwicGhvbmUiOiIxMzI1MDAzMDU5MiIsInR5cGUiOjIsInd4T3BlbklkIjoib0xkU3Q3V1YzcUZEUVFNbmxSb0M4MlJfeFlPNCIsInN0YXRlIjoxLCJkZXBhcnRtZW50SWQiOjAsImlkIjoyLCJjcmVhdGVkQXQiOjE3NDgzNDA0NDgsInVwZGF0ZWRBdCI6MTc0OTEwNTQyNywiY3JlYXRlZEJ5IjowLCJ1cGRhdGVkQnkiOjIsImRlcHRJZCI6MSwiZGVsZXRlZCI6MH19.OgNFOKnK-sGh6NNZ0YtVqzrhDq1ZXOF6r5oNBFtwAME', userId: 2, username: 'oLdSt7WV3qFDQQMnlRoC82R_xYO4' }, msg: 'success', success: true }
		const loginInfo = res.data || {} as LoginResponse
		uni.setStorageSync('token', loginInfo.token)
		uni.setStorageSync('loginInfo', loginInfo)
		emit('success')
		// #endif
	}
</script>

<template>
	<view class="login-wx">
		<view class="logo">
			<image :src="ImageInfo.icon_logo" mode="aspectFill" />
		</view>
		<button v-if="agreeLicence" class="btn-login-wx" open-type="getPhoneNumber" :loading="loading"
			@getphonenumber="login">
			<!-- <image src="/src/static/image/icon-weixin.png" /> -->
			<text>一键登录</text>
		</button>
		<button v-else class="btn-login-wx" @click="showTips">
			<!-- <image src="/src/static/image/icon-weixin.png" /> -->
			<text>一键登录</text>
		</button>
		<view class="btn-login-phone" @click="toggleLoginType">
			使用手机号登录
		</view>
	</view>
</template>

<style lang="scss" scoped>
	@use 'sass:color';

	.login-wx {
		width: 100vw;
		height: 100vh;
		text-align: center;

		.logo {
			margin-top: auto;

			image {
				width: 40vw;
				height: 40vw;
				// border-radius: 50%;
			}

			view {
				color: #333333;
				font-size: 18px;
				margin-top: 15px;
			}
		}

		.btn-login-wx {
			width: 260px;
			height: 45px;
			border-radius: 25px;
			background-color: #1F2C5C;
			display: flex;
			flex-direction: row;
			align-items: center;
			justify-content: center;

			&:active {
				background-color: color.scale($color: $uni-color-primary, $lightness: -20%);
			}

			image {
				width: 20px;
				height: 16px;
			}

			text {
				color: white;
				font-size: 16px;
				margin-left: 7px;
			}
		}

		.btn-login-phone {
			color: #1F2C5C;
			font-size: 14px;
		}
	}
</style>