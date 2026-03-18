<script setup lang="ts">
import { ref } from 'vue'
import Navbar from '@/components/navbar/navbar.vue'

const list = ref([
  { question: '问题1', answer: '回答' },
  { question: '问题2', answer: '回答' },
  { question: '问题3', answer: '回答' },
  { question: '问题4', answer: '回答' }
])
</script>

<template>
  <view class="main">
    <Navbar :back="true" :transparent="true" title="常见问题" />
    
    <scroll-view scroll-y class="scroll-container">
      <view class="content">
        <view class="ktv-title">
          <view class="ktv-name">
            唛氪KTV
          </view>
          <view class="ktv-logo" />
        </view>
        <view class="userGuide">
          常见问题 & 使用指南
        </view>

        <view class="card-list">
          <view v-for="(item, index) in list" :key="index" class="questionCard">
            <view class="card-header">
              <text>Q：{{ item.question }}</text>
            </view>
            <view class="card-body">
              <text>A：{{ item.answer }}</text>
            </view>
          </view>
        </view>
        
        <view style="height: 40px;" />
      </view>
    </scroll-view>
  </view>
</template>

<style lang="scss" scoped>
.main {
  background-image: url('https://img.js.design/assets/img/690d9dfd40d5d2a02e2729dd.jpg#466a9371f5e63a4077a7f0de97fec52a');
  background-repeat: repeat-y;
  background-size: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .scroll-container {
    flex: 1;
    height: 0;
  }

  .content {
    box-sizing: border-box;
    padding: 0 12px;
    display: flex;
    flex-direction: column;
    align-items: center;

    .ktv-title {
      width: 147px;
      height: 71px;
      margin-top: 14px;
      display: flex;
      flex-direction: column;
      align-items: center;

      .ktv-name {
        height: 44px;
        font-size: 36px;
        font-weight: 400;
        letter-spacing: 0px;
        line-height: 43.2px;
        color: rgba(0, 0, 0, 1);
        font-family: '阿里巴巴普惠体';
      }

      .ktv-logo {
        width: 147px;
        height: 24px;
        background-image: url("https://api.micktv.cn/login/icon_logo_title.png");
        background-size: 100%;
        background-repeat: no-repeat;
        background-position: center center;
      }
    }

    .userGuide {
      margin-top: 17px;
      height: 28px;
      font-size: 20px;
      font-weight: 700;
      line-height: 28px;
      color: rgba(42, 130, 228, 1);
      font-family: '阿里巴巴普惠体';
    }

    .card-list {
      width: 100%;
      margin-top: 10px;
    }

    .questionCard {
      width: 100%;
      height: 184px;
      margin-top: 12px;
      display: flex;
      flex-direction: column;
      border-radius: 8px;
      overflow: hidden;   
      box-shadow: 0px 2px 4px  rgba(0, 0, 0, 0.25);

      .card-header {
        height: 41px;
        background: rgba(0, 0, 0, 1);
        display: flex;
        align-items: center;
        padding: 0 12px; /* 左右内边距 */
        
        text {
          font-family: '阿里巴巴普惠体';
          font-size: 20px;
          font-weight: 700;
          color: rgba(255, 255, 255, 1);
        }
      }

      .card-body {
        flex: 1; /* 自动撑满剩余空间 */
        background: rgba(255, 255, 255, 1);
        padding: 16px 12px;
        
        text {
          font-family: '阿里巴巴普惠体';
          font-size: 16px;
          font-weight: 400;
          color: rgba(56, 56, 56, 1);
          line-height: 22px;
        }
      }
    }
  }
}
</style>