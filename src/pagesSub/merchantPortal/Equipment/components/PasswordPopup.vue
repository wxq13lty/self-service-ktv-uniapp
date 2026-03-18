<script setup lang="ts">
import { ref } from 'vue'

defineProps({ visible: Boolean })
const emits = defineEmits(['update:visible', 'confirm'])
const password = ref('')

function close() {
    emits('update:visible', false)
    password.value = ''
}

function confirm() {
    if (!password.value || password.value.length < 6) {
        uni.showToast({ title: '请输入6-8位密码', icon: 'none' })
        return
    }
    emits('confirm', password.value)
    close()
}
</script>

<template>
    <view v-if="visible" class="mask" @touchmove.stop.prevent>
        <view class="box">
            <view class="header">
                <text class="title">设置密码</text>
                <view class="close" @click="close">×</view>
            </view>
            <view class="body">
                <view class="label">管理员密码</view>
                <input v-model="password" class="input" type="number" maxlength="8" placeholder="请输入6-8位">
            </view>
            <view class="footer">
                <view class="confirm-btn" @click="confirm">确定</view>
            </view>
        </view>
    </view>
</template>

<style lang="scss" scoped>
.mask {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
}

.box {
    width: 300px;
    background: #fff;
    border-radius: 12px;
    overflow: hidden;

    .header {
        height: 50px;
        background: linear-gradient(90deg, #FFFDE7, #FFF59D);
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;

        .title {
            font-size: 16px;
            font-weight: 700;
            color: #333;
        }

        .close {
            position: absolute;
            right: 15px;
            font-size: 24px;
            color: #666;
        }
    }

    .body {
        padding: 20px;

        .label {
            font-size: 14px;
            font-weight: 700;
            margin-bottom: 10px;
            color: #333;
        }

        .input {
            height: 40px;
            background: #F5F5F5;
            border-radius: 6px;
            padding: 0 10px;
            font-size: 14px;
            width: 100%;
            box-sizing: border-box;
        }
    }

    .footer {
        padding: 0 20px 20px;

        .confirm-btn {
            height: 40px;
            line-height: 40px;
            text-align: center;
            background: #FFF100;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 700;
            color: #333;
        }
    }
}
</style>