<script lang="ts" setup>
import type { LoginFormParams, LoginFormResponse } from '@/api/user'
import { ref } from 'vue'
import { getUserInfo } from '@/api/my'
import { loginByPhoneCode } from '@/api/user'
import MButton from '@/components/button/m-button.vue'
import { MButtonDisplay } from '@/components/button/MButtonDisplay'
import { MColor } from '@/utils/MColor'
import { setManualLogout } from '@/utils'
import {ImageInfo} from "@/utils/ImageInfo";

const agreeLicence = ref(false)

// 登录成功后跳转页面
const tabbarPages = [
  'pages/home/index',
  'pages/my/index'
]
function onLoginSuccess() {
  // 处理跳转到小程序的逻辑，获取启动参数并跳转
  const option = uni.getStorageSync('launchOptions')
  if (option && option.path) {
    const query = Object.keys(option.query).map(key => `${key}=${option.query[key]}`).join('&')
    if (tabbarPages.includes(option.path)) {
      uni.switchTab({
        url: `/${option.path}?${query}`
      })
    } else {
      uni.redirectTo({
        url: `/${option.path}?${query}`
      })
    }
    uni.removeStorageSync('launchOptions')
  } else {
    // 平常逻辑
    uni.switchTab({
      url: '/pages/home/index'
    })
  }
}

// 手机号授权
const loading = ref(false)
function login(e: any) {
  if (!agreeLicence.value) return uni.showToast({ icon: 'none', title: '请先阅读并同意用户协议' })
  const phoneCode = e.detail.code
  uni.login({
    provider: 'weixin',
    success: async ({ code: loginCode }) => {
      loading.value = true
      const loginInfo = (await loginByPhoneCode({ loginCode, phoneCode }))?.data || {}
      uni.setStorageSync('token', loginInfo.accessToken)
      const userInfo = (await getUserInfo(1))?.data || {}
      uni.setStorageSync('loginInfo', { ...loginInfo, ...userInfo })
      setManualLogout(false)
      onLoginSuccess()
    }
  })
}
function clickCancel() {
  uni.switchTab({
    url: '/pages/home/index'
  })
}

const hasLogin = false
</script>

<template>
  <view class="page-wrapper">
    <image class="logo" :src="ImageInfo.icon_logo" />
    <view class="login-container">
      <image class="login-title-image" :src="ImageInfo.icon_logo_title" />
      <button v-if="!agreeLicence" class="custom-button" plain @click="login">一键登录</button>
      <button v-else open-type="getPhoneNumber" plain class="custom-button" @getphonenumber="login">一键登录</button>
      <view v-if="hasLogin" style="display: flex;flex-direction: row;width: 100%;">
        <m-button class="login-container-button" text="切换登录" />
        <m-button class="login-container-button" text="自动登录" text1="138****8888"
          style="margin-left: 24rpx;font-size: 12rpx;" />
      </view>
      <m-button :display="MButtonDisplay.Flex" :height="96" :border-radius-circle="true"
        class="login-container-button-cancel" :background-color="MColor.LightGray"
        style="margin-left: 14rpx;margin-top: 48rpx;width: 100%" @tap.stop="clickCancel">
        取消
      </m-button>
      <view class="login-container-radio">
        <radio :checked="agreeLicence" @click="agreeLicence = !agreeLicence" />
        <view style="margin-left: 6rpx;">已阅读并同意</view>
        <view style="color: blue;">《服务条款》</view>
        <view>和</view>
        <view style="color: blue;">《隐私权政策》</view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.page-wrapper {
  width: 100vw;
  height: calc(100vh - env(safe-area-inset-bottom));
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  background-image: url("https://api.micktv.cn/files/background.png");
  background-size: cover;
  background-position: center;

  .logo {
    margin-top: auto;
    width: 40vw;
    height: 40vw;
  }

  .login-container {
    box-sizing: border-box;
    width: 87vw;
    padding: 48rpx;
    margin-bottom: 60rpx;
    border-radius: 50rpx;
    background-color: white;
    display: flex;
    flex-direction: column;
    align-items: center;

    .login-container-button {
      margin-top: 52rpx;
      background-color: $uni-color-yellow;
      width: 100%;
      height: 96rpx;
      border-radius: 50rpx;

      text {
        white-space: pre-wrap;
      }
    }

    .login-container-button-cancel {
      margin-top: 52rpx;
    }

    .login-container-radio {
      margin-top: 174rpx;
      display: flex;
      flex-direction: row;
      font-size: 24rpx;
      align-items: center;
      color: darkgray;

      .login-container-radio-checkbox {
        width: 20rpx;
        height: 20rpx;
        border-radius: 8rpx;
        border: 1rpx solid $uni-color-dark-gray;
      }

      .login-container-radio-blue {}
    }
  }

  .login-title-image {
    width: 53vw;
    height: 8vw;
  }

  .custom-button {
    width: 100%;
    height: 96rpx;
    margin-top: 52rpx;
    background-color: #fdf100;
    border: none;
    border-radius: 50rpx;
  }
}
</style>