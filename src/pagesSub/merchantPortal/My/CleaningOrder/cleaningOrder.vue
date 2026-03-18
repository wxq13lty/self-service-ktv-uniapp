<script setup lang="ts">
import { ref } from 'vue'
import Navbar from '@/components/navbar/navbar.vue'

// --- 日期数据 ---
const startDate = ref('')
const endDate = ref('')
function bindStartDateChange(e: any) {
  startDate.value = e.detail.value
}
function bindEndDateChange(e: any) {
  endDate.value = e.detail.value
}

// --- 订单数据模拟 ---
const orderList = ref([
  {
    statusText: '待完成',
    statusKey: 'pending',
    createTime: '2025-12-11 12:30',
    placeName: '场地名称场地名称场地',
    operatorName: '管理员小张',
    operatorAvatar: 'https://img.js.design/assets/img/647327676bd57be525ac8e80.png',
    operateTime: '2025-12-11 12:30'
  },
  {
    statusText: '已取消',
    statusKey: 'cancelled',
    createTime: '2025-12-11 12:30',
    placeName: '场地名称场地名称场地',
    operatorName: '管理员小张',
    operatorAvatar: 'https://img.js.design/assets/img/647327676bd57be525ac8e80.png',
    operateTime: '2025-12-11 12:30'
  }
])
</script>

<template>
  <view class="container">
    <Navbar title="保洁订单" :back="true" />

    <view class="yellowBg" />

    <view class="page-wrapper">
      <view class="filter-section">
        <view class="dropdown-row">
          <view class="dropdown-item">
            <text>全部状态</text>
            <image src="@/static/image/merchantPortal/Merchant/toRight.png" class="arrow-icon" />
          </view>
          <view class="dropdown-item">
            <text>全部场地</text>
            <image src="@/static/image/merchantPortal/Merchant/toRight.png" class="arrow-icon" />
          </view>
          <view class="dropdown-item">
            <text>全部员工</text>
            <image src="@/static/image/merchantPortal/Merchant/toRight.png" class="arrow-icon" />
          </view>
        </view>

        <view class="time-stat-row">
          <view class="date-picker-row">
            <picker class="pickerBox" mode="date" :value="startDate" @change="bindStartDateChange">
              <view class="date-display">
                <text>{{ startDate || '开始日期' }}</text>

                <image class="calendar-icon-css" src="@/static/image/merchantPortal/commencement/date.png" />
              </view>
            </picker>
            <text class="separator">—</text>
            <picker class="pickerBox" mode="date" :value="endDate" @change="bindEndDateChange">
              <view class="date-display">
                <text>{{ endDate || '结束日期' }}</text>

                <image class="calendar-icon-css" src="@/static/image/merchantPortal/commencement/date.png" />
              </view>
            </picker>
          </view>
          <view class="stat-badge">
            共计：10单
          </view>
        </view>
      </view>

      <scroll-view scroll-y class="scroll-content">
        <view v-for="(item, index) in orderList" :key="index" class="order-card">
          <view class="status-tag" :class="item.statusKey">
            {{ item.statusText }}
          </view>

          <view class="base-info">
            <view class="time-row">{{ item.createTime }}</view>
            <view class="place-name">{{ item.placeName }}</view>
          </view>

          <view class="action-btns">
            <view class="btn active">取消保洁</view>
            <view class="btn">开门开电</view>
            <view class="btn">开门</view>
            <view class="btn">完成保洁</view>
          </view>

          <view class="detail-box">
            <view class="user-card">
              <view class="left">
                <view class="avatar" :style="{ backgroundImage: `url(${item.operatorAvatar})` }" />
                <text class="username">{{ item.operatorName }}</text>
              </view>
              <view class="cancel-tag">系统自动取消</view>
            </view>

            <view class="op-time-row">
              <text>操作时间</text>
              <text>{{ item.operateTime }}</text>
            </view>
          </view>
        </view>
        <view style="height: 20px;" />
      </scroll-view>
    </view>
  </view>
</template>

<style lang="scss">
page {
  background: rgba(245, 245, 245, 1);
  height: 100%;
  overflow: hidden; // 禁止整个页面滚动，只让 scroll-view 滚
}
</style>

<style lang="scss" scoped>
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.yellowBg {
  height: 60px; // 背景黄条高度
  background: #FDF100;
  width: 100%;
  position: absolute;
  top: 88px; // navbar高度占位，根据实际情况调整
  z-index: 1;
}

.page-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 2;
  padding: 12px;
  padding-bottom: 0; // scroll-view处理底部
  box-sizing: border-box;
  overflow: hidden; // 限制内部溢出
}

// 1. 顶部筛选部分
.filter-section {
  flex-shrink: 0; // 不被挤压
  margin-bottom: 12px;

  .dropdown-row {
    display: flex;
    justify-content: space-between; // 均分
    margin-bottom: 15px;

    .dropdown-item {
      padding: 5px 8px;
      height: 33px;
      border: 1px solid rgba(166, 166, 166, 1);
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      box-sizing: border-box;
      min-width: 30%;

      text {
        font-size: 14px;
        color: rgba(56, 56, 56, 1);
      }

      .arrow-icon {
        width: 7px;
        height: 13px;
        margin-left: 5px;
        transform: rotate(90deg); // 向右箭头转向下
      }
    }
  }

  .time-stat-row {
    box-sizing: border-box;
    padding: 0 15px;
    margin-top: 30px;
    display: flex;
    justify-content: space-between;
    align-items: center;

    // 日期选择样式 (复用)
    .date-picker-row {
      display: flex;
      align-items: center;
      flex: 1;
      // background: $uni-color-bg-write;
      border-radius: 15px;

      .pickerBox {
        // height: 30px;
        // width: 110px;
        flex: 1;
        // margin: 0 5px;
        opacity: 1;
        border-radius: 8px;
        background: rgba(255, 255, 255, 1);
      }

      .date-display {
        width: 100%; // 关键：强制撑满父元素宽度
        height: 100%; // 关键：撑满高度
        box-sizing: border-box; // 防止 padding 撑破宽度
        padding: 10px; // 原来的 padding 移到这里，左右稍微给大一点点好看
        display: flex;
        align-items: center;
        justify-content: space-between; // 确保文字居中/靠左，图标靠右

        font-size: 14px;
        font-weight: 400;
        color: rgba(0, 0, 0, 0.7);

        >text {
          flex: 1;
        }

        .calendar-icon-css {
          width: 18px;
          height: 18px;
        }
      }

      .separator {
        margin: 0 4px;
        color: #999;
        font-size: 12px;
      }
    }

    // 统计胶囊
    .stat-badge {
      width: 83px;
      height: 30px;
      background: rgba(56, 56, 56, 1);
      border: 1px solid rgba(166, 166, 166, 1);
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      color: rgba(253, 241, 0, 1);
      margin-left: 10px;
    }
  }
}

// 2. 滚动内容区
.scroll-content {
  flex: 1;
  height: 0; // 配合 flex:1 撑满剩余空间
}

// 3. 订单卡片
.order-card {
  height: 228px;
  background: #fff;
  border-radius: 8px;
  padding: 6px 12px;
  margin-bottom: 12px;
  position: relative; // 为右上角标签定位
  box-sizing: border-box;

  // 右上角状态
  .status-tag {
    position: absolute;
    top: 0;
    right: 0;
    width: 70px;
    height: 24px;
    background: rgba(255, 235, 59, 1); // 默认黄
    border-radius: 0px 8px 0px 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    color: #000;

    // 状态颜色逻辑 (参考团购核销)
    &.cancelled {
      background: rgba(166, 166, 166, 1);
      color: #fff;
    }

    &.completed {
      background: rgba(175, 224, 92, 1);
    }
  }

  .base-info {
    margin-top: 10px; // 避开右上角标签，或者根据设计调整

    .time-row {
      font-size: 12px;
      color: rgba(0, 0, 0, 0.7);
      line-height: 1.5;
    }

    .place-name {
      margin-top: 4px;
      font-size: 14px;
      font-weight: 500;
      color: #000;
    }
  }

  .action-btns {
    margin-top: 15px;
    display: flex;
    justify-content: space-between; // 按钮两端对齐均分
    padding: 0 10px; // 稍微内缩一点以控制间距

    .btn {
      width: 60px;
      height: 28px;
      background: rgba(230, 230, 230, 1); // 默认未激活
      border-radius: 4px; // 假设有圆角，UI未提但一般会有
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      color: rgba(56, 56, 56, 1);

      &.active {
        background: rgba(255, 235, 59, 1); // 激活黄
      }
    }
  }

  // 底部详情黑盒
  .detail-box {
    margin-top: 18px;
    height: 105px;
    background: rgba(245, 245, 245, 1);
    border-radius: 8px;
    padding: 12px 8px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    justify-content: space-between;

    .user-card {
      height: 53px;
      background: #fff;
      border-radius: 8px;
      padding: 5px 10px 8px 10px;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .left {
        display: flex;
        align-items: center;

        .avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 2px solid rgba(255, 255, 255, 0.2); // UI要求
          background-size: cover;
          background-position: center;
        }

        .username {
          margin-left: 17px;
          font-size: 16px;
          font-weight: 500;
          color: #000;
        }
      }

      .cancel-tag {
        width: 86px;
        height: 21px;
        background: rgba(230, 230, 230, 1);
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        color: #333;
      }
    }

    .op-time-row {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: rgba(0, 0, 0, 0.7);
      padding: 0 4px;
    }
  }
}
</style>