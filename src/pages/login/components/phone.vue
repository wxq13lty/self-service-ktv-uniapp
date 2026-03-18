<script lang="ts" setup>
import type { LoginResponse, PhoneLoginFormInterface } from '@/api/user'
import dayjs from 'dayjs'
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import {
  getAuthCode,
  loginByMessage

} from '@/api/user'

const props = defineProps({
  agreeLicence: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['toggle', 'success'])
// 刷新验证码倒计时
const countdown = ref(0)
const formData = reactive<PhoneLoginFormInterface>({
  phone: '',
  codeMessage: '',
  jsCode: ''
})

function toggleLoginType() {
  emit('toggle')
}

const phoneRegex = /^(13\d|14[014-9]|15[0-35-9]|16[2567]|17[0-8]|18\d|19[0-35-9])\d{8}$/
// 获取手机验证码
function getCode() {
  if (countdown.value) return // 倒计时中，需要等结束才能获取
  if (!phoneRegex.test(formData.phone)) {
    uni.showToast({
      icon: 'none',
      title: '手机号格式不正确'
    })
    return
  }
  getAuthCode(formData.phone).then(() => {
    uni.showToast({
      icon: 'success',
      title: '验证码已发送'
    })
    // 记录1分钟后的时间并刷新验证码倒计时
    const datetime = dayjs().add(1, 'minute').format('YYYY-MM-DD HH:mm:ss')
    uni.setStorageSync('code-datetime', datetime)
    refreshCodeCountdown()
  })
}

const loading = ref(false)
function login() {
  if (loading.value) return
  if (!phoneRegex.test(formData.phone)) {
    uni.showToast({
      icon: 'none',
      title: '手机号格式不正确'
    })
    return
  }
  if (!formData.codeMessage) {
    uni.showToast({
      icon: 'none',
      title: '验证码不正确'
    })
    return
  }
  if (!props.agreeLicence) {
    uni.showToast({
      icon: 'none',
      title: '请先阅读并勾选用户协议',
      duration: 3000
    })
    return
  }
  uni.login({
    provider: 'weixin', // 使用微信登录
    success({ code: jsCode }) {
      formData.jsCode = jsCode
      // 调用登录接口进行登录
      loading.value = true
      loginByMessage(formData).then((res) => {
        const data = res.data
        const loginInfo: LoginResponse = {
          phone: data?.phone || '',
          token: data?.tokenVal || '',
          userId: -1,
          username: data?.username || '',
          nickname: data?.nickname || ''
          // email:
        }
        uni.setStorageSync('token', loginInfo.token)
        uni.setStorageSync('loginInfo', loginInfo)
        emit('success')
      }).finally(() => {
        loading.value = false
      })
    }
  })
}

function refreshCodeCountdown() {
  const end = uni.getStorageSync('code-datetime')
  if (end) {
    const start = new Date()
    const value = dayjs(end).valueOf() - start.valueOf()
    countdown.value = value > 0 ? Math.ceil(value / 1000) : 0
  } else {
    countdown.value = 0
  }
}

let interval: number
onMounted(() => {
  refreshCodeCountdown()
  interval = setInterval(() => refreshCodeCountdown(), 1000)
})

onUnmounted(() => {
  clearInterval(interval)
})
</script>

<template>
  <view class="login-phone">
    <view class="title">输入手机号验证登录</view>
    <view class="input-phone">
      <image src="/src/static/image/icon-user.png" mode="aspectFit" />
      <uni-easyinput v-model="formData.phone" type="number" placeholder="输入手机号" :input-border="false"
        :styles="{ backgroundColor: 'transparent' }" :placeholder-style="{ fontSize: '16px', color: '#BBBBBB' }" />
    </view>
    <view class="input-code">
      <image src="/src/static/image/icon-security.png" mode="aspectFit" />
      <uni-easyinput v-model="formData.codeMessage" type="number" placeholder="输入手验证码" :input-border="false"
        :styles="{ backgroundColor: 'transparent' }" :placeholder-style="{ fontSize: '16px', color: '#BBBBBB' }" />
      <view class="btn-get-code" @click="getCode">{{ countdown ? `(${countdown})` : '获取验证码' }}</view>
    </view>
    <button class="btn-login" :loading="loading" @click="login">登录</button>
    <view class="btn-login-wx" @click="toggleLoginType">一键登录&gt;</view>
  </view>
</template>

<style lang="scss" scoped>
@use 'sass:color';

.login-phone {
  width: 100%;
  padding: 0 38px;
  box-sizing: border-box;
  margin-top: 61px;

  .title {
    color: #333333;
    font-size: 24px;
  }

  .input-phone,
  .input-code {
    width: calc(100vw - 64px);
    height: 45px;
    padding: 0 20px;
    box-sizing: border-box;
    border: 1px solid #DDDDDD;
    border-radius: 23px;
    display: flex;
    flex-direction: row;
    align-items: center;

    image {
      width: 20px;
      height: 20px;
    }

    .uni-easyinput {
      flex: 1;
      margin-left: 12px;

      ::v-deep .uni-input-input {
        font-size: 16px;
      }
    }
  }

  .input-phone {
    margin-top: 30px;
  }

  .input-code {
    margin-top: 15px;

    .btn-get-code {
      color: #1F2C5C;
      font-size: 14px;
      margin-left: 12px;
      margin-right: 8px;
    }
  }

  .btn-login {
    // width: 300px;
    height: 45px;
    margin-top: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #1F2C5C;
    border-radius: 23px;
    color: white;
    font-size: 18px;

    &:active {
      background-color: color.scale($color: $uni-color-primary, $lightness: -20%);
    }
  }

  .btn-login-wx {
    margin-top: 46px;
    color: #666666;
    font-size: 14px;
  }
}
</style>
