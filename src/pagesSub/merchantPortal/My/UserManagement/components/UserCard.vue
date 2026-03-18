<script setup lang="ts">
const props = defineProps({
  info: {
    type: Object,
    default: () => ({})
  }
})

const emits = defineEmits(['toggleBlacklist', 'detail', 'copy'])

function toggleBlacklist() {
  emits('toggleBlacklist', props.info)
}

function handleDetail() {
  emits('detail', props.info)
}

function handleCopy() {
  uni.setClipboardData({
    data: props.info.mobile,
    success: () => uni.showToast({ title: '复制成功', icon: 'none' })
  })
}
</script>

<template>
  <view class="user-card" @click="handleDetail">
    <view class="uc-header">
      <view class="avatar-wrap"
            :style="{ backgroundImage: `url('${info?.avatar || 'https://img.js.design/assets/img/647327676bd57be525ac8e80.png'}')` }">
        <view class="vip-badge" />
      </view>
      <view class="user-detail">
        <view class="name-row">
          <text class="user-name">{{ info?.nickname || '暂无昵称' }}</text>
        </view>
        <view class="phone-row">
          <text class="phone">{{ info?.mobile || '暂无手机号' }}</text>
          <image class="copy-icon"
                 src="https://img.js.design/assets/img/68f9f5c203df0d2c632e756b.png#93db5d7a060e2a0a176e19e1388513f2"
                 @click.stop="handleCopy" />
        </view>
      </view>

      <view v-if="info.status" class="blacklist-badge">
        黑名单
      </view>
    </view>

    <view class="divider" />

    <view class="stats-row">
      <view class="stat-item">
        <view class="icon">
          <image
              src="https://img.js.design/assets/img/690d5f4737bf0cc7b9d122c1.png#fcccc62941077eec3a590ed118a3a7cc" />
        </view>
        <text class="label">通用余额</text>
        <text class="val">¥{{ info?.balance || 0 }}</text>
      </view>

      <view class="stat-item">
        <view class="icon">
          <image
              src="https://img.js.design/assets/img/690d5f4737bf0cc7b9d122c1.png#fcccc62941077eec3a590ed118a3a7cc" />
        </view>

        <text class="label">余额</text>
        <text class="val">¥{{ info?.storeBalance || 0 }}</text>
      </view>

      <view class="stat-item">
        <view class="icon">
          <image
              src="https://img.js.design/assets/img/690d660903df0d2c6355da51.png#4261440dafba8521017ec75306ee75e1" />
        </view>
        <text class="label">卡券</text>
        <text class="val">{{ info?.coupon || 0 }}张</text>
      </view>
    </view>

    <view class="uc-footer">
      <text class="last-time">最近下单：{{ info?.lastOrderTime || '暂无' }}</text>

      <view class="btns">
        <view class="btn action-btn" :class="info.status ? 'remove' : 'add'"
              @click.stop="toggleBlacklist">
          {{ info.status ? '移除黑名单' : '加入黑名单' }}
        </view>
        <view class="btn detail-btn" @click.stop="handleDetail">
          详情
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.user-card {
  // height: 140px; // 内容较多时建议用 min-height 或自适应，这里设为 min-height
  min-height: 140px;
  background: #FFFFFF;
  border-radius: 8px;
  padding: 12px 8px;
  box-sizing: border-box;
  margin-bottom: 12px;
  display: flex;
  flex-direction: column;

  /* 1. 头部样式 (参考 OrderListCard user-box) */
  .uc-header {
    display: flex;
    align-items: center;
    position: relative;

    .avatar-wrap {
      width: 50px;
      height: 50px;
      border-radius: 50%;
      background-size: cover;
      background-position: center;
      margin-right: 10px;
      position: relative;
      border: 1px solid #f0f0f0;

      .vip-badge {
        position: absolute;
        bottom: 0;
        right: -2px;
        width: 14px;
        height: 14px;
        background: #000;
        border: 1px solid #fff;
        border-radius: 50%;
      }
    }

    .user-detail {
      flex: 1;

      .name-row {
        margin-bottom: 4px;

        .user-name {
          font-size: 16px;
          font-weight: 700;
          color: #333;
        }
      }

      .phone-row {
        display: flex;
        align-items: center;

        .phone {
          font-size: 12px;
          color: #666;
        }

        .copy-icon {
          width: 12px;
          height: 12px;
          margin-left: 6px;
        }
      }
    }

    // 黑名单标签
    .blacklist-badge {
      width: 70px;
      height: 30px;
      line-height: 30px;
      text-align: center;
      background: rgba(255, 232, 227, 1);
      border-radius: 13px;
      font-size: 13px;
      font-weight: 400;
      color: rgba(212, 48, 48, 1);
    }
  }

  /* 2. 分割线 */
  .divider {
    width: 100%;
    height: 1px;
    border-top: 1px solid rgba(229, 229, 229, 1);
    margin-top: 8px;
  }

  /* 3. 数据统计 */
  .stats-row {
    margin-top: 8px;
    display: flex;
    align-items: center;
    justify-content: space-around;
    gap: 12px;

    .stat-item {
      display: flex;
      align-items: center;
      justify-content: center;

      font-size: 14px;

      .icon {
        width: 18px;
        height: 18px;
        margin-right: 8px;
        display: flex;
        align-items: center;
        justify-content: center;

        > image {
          width: 18px;
          height: 18px;
        }
      }

      .label {

        font-weight: 700;
        color: #383838;
        margin-right: 8px;
      }

      .val {

        font-weight: 700;
        color: #FC4848; // 红色
      }
    }
  }

  /* 4. 底部 */
  .uc-footer {
    margin-top: 12px; // 稍微拉开距离
    display: flex;
    justify-content: space-between;
    align-items: center;

    .last-time {
      font-size: 10px;
      font-weight: 400;
      color: rgba(128, 128, 128, 1);
    }

    .btns {
      display: flex;
      align-items: center;
      gap: 8px;

      .btn {
        height: 21px;
        line-height: 21px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 400;
        color: rgba(56, 56, 56, 1);
        text-align: center;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .action-btn {
        width: 70px;

        &.add {
          background: rgba(255, 161, 140, 1); // 加入黑名单底色
        }

        &.remove {
          background: rgba(255, 235, 59, 1); // 移除黑名单底色
        }
      }

      .detail-btn {
        width: 36px;
        background: rgba(229, 229, 229, 1);
      }
    }
  }
}
</style>