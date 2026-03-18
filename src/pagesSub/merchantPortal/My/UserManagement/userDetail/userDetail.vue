<script setup lang="ts">
import type { BalanceType, UserBalanceUpdateParams, UserListResponse } from '@/api/admin/userManagement'
import { onLoad } from '@dcloudio/uni-app'
import { computed, reactive, ref } from 'vue'
import {
  getUserStoreBalance,
  updateUserBalance

} from '@/api/admin/userManagement'
import ActionPopup from '@/components/merchantPortalWindow/ActionPopup.vue'
import Navbar from '@/components/navbar/navbar.vue'
import UpWindow from '@/components/upWindow/upWindow.vue'
import iconJ from '@/static/image/merchantPortal/venues/j.png'
// 图标引入
import iconM from '@/static/image/merchantPortal/venues/m.png'
import iconS from '@/static/image/merchantPortal/venues/s.png'
import BalanceFlowItem from '../components/BalanceFlowItem.vue'
import GeneralFlowItem from '../components/GeneralFlowItem.vue'
import UserCouponItem from '../components/UserCouponItem.vue'

const userInfo = ref(uni.getStorageSync('loginInfo') || {})

// 动态计算按钮列表
const computedActionButtons = computed(() => {
  const blacklistText = userInfo.value.status ? '移除黑名单' : '加黑名单'
  const isGrey = userInfo.value.status // 移除黑名单按钮用灰色背景

  return [
    { text: '调整余额', type: 'balance' },
    { text: '调整积分', type: 'points' },
    { text: '调成长值', type: 'growth' },
    { text: '送卡券', type: 'coupon' },
    { text: blacklistText, type: 'blacklist', isGrey },
    { text: '查看订单', type: 'order' }
  ]
})

const tabs = ['优惠券', '充值明细', '积分明细', '余额明细']
const currentTab = ref(0)

// --- 弹窗状态管理 ---

// 1. 数值调整弹窗
const adjustModal = reactive({
  visible: false,
  title: '',
  label: '',
  currentValue: '',
  targetValue: '',
  remark: '',
  type: '' // 'balance' | 'points' | 'growth'
})

// 2. 送卡券弹窗
const couponTabs = ['满减券', '加时券', '商品券']
const giftCouponModal = reactive({
  visible: false,
  currentTab: 0
})
// 模拟待赠送卡券列表
const giftCouponList = ref([
  { id: 1, type: 1, name: '满减券', value: 88.88, limit: 0, validTime: '领取30天后' },
  { id: 2, type: 1, name: '新人满减', value: 10, limit: 100, validTime: '领取7天后' }
])

// 3. 黑名单确认
const showBlacklistConfirm = ref(false)
const blacklistConfirmContent = ref('')

// --- 列表数据 (模拟) ---
const couponData = ref([])
const rechargeData = ref([])
const pointsData = ref([])
const balanceData = ref([])

// --- 核心方法 ---
function handleAction(type: string) {
  switch (type) {
    case 'balance':
      openAdjustModal('调整余额', '余额', userInfo.value?.storeBalance || 0, 'balance')
      break
    case 'points':
      // 积分
      openAdjustModal('调整积分', '积分', userInfo.value?.points || 0, 'points')
      break
    case 'growth':
      // 成长值
      openAdjustModal('调成长值', '成长值', userInfo.value?.growth || 0, 'growth')
      break
    case 'coupon':
      giftCouponModal.visible = true
      break
    case 'blacklist':
      if (userInfo.value.status) {
        blacklistConfirmContent.value = `确定将用户 ${userInfo.value.nickname} 移除黑名单吗？`
      } else {
        blacklistConfirmContent.value = `确定将用户 ${userInfo.value.nickname} 加入黑名单吗？`
      }
      showBlacklistConfirm.value = true
      break
    case 'order':
      uni.showToast({ title: '暂无订单', icon: 'none' })
      break
  }
}

// 打开数值调整弹窗
function openAdjustModal(title: string, label: string, val: any, type: string) {
  adjustModal.title = title
  adjustModal.label = label
  adjustModal.currentValue = String(val)
  adjustModal.targetValue = ''
  adjustModal.remark = ''
  adjustModal.type = type
  adjustModal.visible = true
}

// 确认调整数值
async function confirmAdjust() {
  if (!adjustModal.targetValue) return uni.showToast({ title: '请输入目标值', icon: 'none' })
  // 类型映射：将本地弹窗类型映射为后端 API 枚举
  let apiBalanceType: BalanceType = 'GENERAL'
  switch (adjustModal.type) {
    case 'balance':
      apiBalanceType = 'STORE'
      break
    case 'points':
      apiBalanceType = 'POINTS'
      break
    case 'growth':
      apiBalanceType = 'GROW_UP'
      break
    default:
      return uni.showToast({ title: '未知的调整类型', icon: 'none' })
  }

  // 3. 构建参数
  const params: UserBalanceUpdateParams = {
    userId: userInfo.value.id, // 确保 user 对象中有 id
    storeId: 1, // 暂时写死门店id
    targetBalance: Number(adjustModal.targetValue),
    remark: adjustModal.remark || '', // 备注
    balanceType: apiBalanceType
  }
  try {
    uni.showLoading({ title: '保存中...' })
    // 4. 发起请求
    const res = await updateUserBalance(params)
    uni.hideLoading()
    if (res && res.code === 0) {
      uni.showToast({ title: '调整成功', icon: 'success' })
      adjustModal.visible = false
      // 5. 乐观更新：直接修改本地数据，避免刷新页面
      // 因为详情页目前没有 fetch 接口，直接改本地显示即可
      const targetVal = Number(adjustModal.targetValue)
      if (adjustModal.type === 'balance') userInfo.value.balance = Number(adjustModal.targetValue) // 余额通常是字符串或数字
      if (adjustModal.type === 'points') userInfo.value.points = targetVal
      if (adjustModal.type === 'growth') userInfo.value.growth = targetVal
    } else {
      uni.showToast({ title: res?.msg || '调整失败', icon: 'none' })
    }
  } catch (error) {
    uni.hideLoading()
    console.error(error)
    uni.showToast({ title: '网络异常', icon: 'none' })
  }
}

// 确认黑名单操作
function confirmBlacklistAction() {
  userInfo.value.status = userInfo.value.status ? 0 : 1
  showBlacklistConfirm.value = false
  uni.showToast({
    title: userInfo.value.status ? '已加入黑名单' : '已移除黑名单',
    icon: 'none'
  })
}

// 辅助方法
function handleCopy() { /* ... */
}

function getIconBg(type: number) {
  if (type === 1) return 'rgba(195, 161, 247, 1)' // 紫
  if (type === 2) return 'rgba(61, 202, 220, 1)' // 青
  return 'rgba(255, 140, 26, 1)' // 橙
}
function getIcon(type: number) {
  if (type === 1) return iconM
  if (type === 2) return iconJ
  return iconS
}

// 确认赠送卡券
function confirmGiftCoupon(coupon: any) {
  uni.showToast({
    title: `赠送${coupon.name}成功`,
    icon: 'success'
  })
  giftCouponModal.visible = false
}

onLoad(async (options) => {
  // 1. 先接收上个页面传递的基础信息
  if (options && options.userData) {
    try {
      const decodedStr = decodeURIComponent(options.userData)
      const user = JSON.parse(decodedStr)
      userInfo.value = user
    } catch (e) {
      console.error('参数解析失败:', e)
    }
  }

  // 2. [核心修改] 调用接口获取最新的门店余额、积分、成长值
  if (userInfo.value.id) {
    try {
      const res = await getUserStoreBalance(userInfo.value.id)
      console.log('门店资产数据:', res)

      if (res.code === 0 && res.data && res.data.length > 0) {
        const assetData = res.data[0] // 取数组第一项

        // 将接口数据合并到 userInfo
        userInfo.value.storeName = assetData.storeName

        // 注意字段映射：
        // 接口的 balance -> 本地的 storeBalance (因为模板中“余额”对应 storeBalance)
        userInfo.value.storeBalance = assetData.balance

        userInfo.value.points = assetData.points
        userInfo.value.growth = assetData.growUp // 接口叫 growUp，前端叫 growth

        console.log('资产已更新:', userInfo.value)
      }
    } catch (error) {
      console.error('获取资产失败', error)
    }
  }
})
</script>

<template>
  <view>
    <Navbar title="用户详情" :back="true" />
    <view class="yellowBg" />

    <view class="page-wrapper">
      <view class="content">
        <view class="user-info-card">
          <view class="store-row">
            <image class="store-icon" src="@/static/image/store.png" mode="aspectFit" />
            <text class="store-name">{{ userInfo?.storeName || '暂无' }}</text>
          </view>

          <view class="uc-header">
            <view class="avatar-wrap"
              :style="{ backgroundImage: `url(${userInfo?.avatar || 'https://img.js.design/assets/img/647327676bd57be525ac8e80.png'})` }">
              <view class="vip-badge" />
            </view>

            <view class="user-detail">
              <view class="name-row">
                <text class="user-name">{{ userInfo.nickname }}</text>
              </view>
              <view class="phone-row">
                <text class="phone">{{ userInfo.mobile }}</text>
                <image class="copy-icon"
                  src="https://img.js.design/assets/img/68f9f5c203df0d2c632e756b.png#93db5d7a060e2a0a176e19e1388513f2"
                  @click="handleCopy" />
              </view>
            </view>

            <view v-if="userInfo?.status || false" class="blacklist-badge">
              黑名单
            </view>
          </view>

          <view class="divider" />

          <view class="stats-row">
            <view class="stat-item">
              <image class="icon"
                src="https://img.js.design/assets/img/690d5f4737bf0cc7b9d122c1.png#fcccc62941077eec3a590ed118a3a7cc"
                mode="aspectFit" />
              <text class="label">通用余额</text>
              <text class="val">¥{{ userInfo?.balance || 0 }}</text>
            </view>
            <view class="stat-item">
              <image class="icon"
                src="https://img.js.design/assets/img/690d5f4737bf0cc7b9d122c1.png#fcccc62941077eec3a590ed118a3a7cc"
                mode="aspectFit" />
              <text class="label">余额</text>
              <text class="val">¥{{ userInfo?.storeBalance || 0 }}</text>
            </view>
            <view class="stat-item">
              <image class="icon"
                src="https://img.js.design/assets/img/690d5fa1b5e8b987e5e39ec1.png#1dd3b1548e1ec08b2248d5f61367826b"
                mode="aspectFit" />
              <text class="label">卡券</text>
              <text class="val">{{ userInfo?.coupon || 0 }}张</text>
            </view>
          </view>

          <view class="last-order-time">
            最近下单：{{ userInfo?.lastOrderTime || '暂无' }}
          </view>
        </view>

        <view class="quick-actions">
          <view v-for="(btn, index) in computedActionButtons" :key="index" class="action-btn"
            :class="{ 'grey-btn': btn.isGrey }" @click="handleAction(btn.type)">
            {{ btn.text }}
          </view>
        </view>

        <view class="tab-container">
          <view v-for="(tab, index) in tabs" :key="index" class="tab-item" :class="{ active: currentTab === index }"
            @click="currentTab = index">
            <text class="tab-text">{{ tab }}</text>
            <view v-if="currentTab === index" class="active-line" />
          </view>
        </view>

        <view class="list-container">
          <view v-if="currentTab === 0">
            <template v-for="(item, index) in couponData" :key="index">
              <UserCouponItem :info="item" />
            </template>
            <view v-if="couponData.length === 0" class="empty">暂无优惠券</view>
          </view>

          <view v-if="currentTab === 1">
            <template v-for="(item, index) in rechargeData" :key="index">
              <GeneralFlowItem :info="item" unit="元" />
            </template>
          </view>

          <view v-if="currentTab === 2">
            <template v-for="(item, index) in pointsData" :key="index">
              <GeneralFlowItem :info="item" unit="分" />
            </template>
          </view>

          <view v-if="currentTab === 3">
            <template v-for="(item, index) in balanceData" :key="index">
              <BalanceFlowItem :info="item" />
            </template>
          </view>
        </view>
      </view>
    </view>

    <!--    积分调整部分 -->
    <ActionPopup v-model:visible="adjustModal.visible" :title="adjustModal.title" confirm-text="保存"
      @confirm="confirmAdjust">
      <view class="adjust-form">
        <view class="form-group">
          <view class="label-row">当前{{ adjustModal.label }}</view>
          <view class="input-box disabled">
            <input type="text" :value="adjustModal.currentValue" disabled>
          </view>
        </view>
        <view class="form-group">
          <view class="label-row">目标{{ adjustModal.label }}</view>
          <view class="input-box">
            <input v-model="adjustModal.targetValue" type="digit" placeholder="请输入">
          </view>
        </view>
        <view class="form-group">
          <view class="label-row">备注说明</view>
          <view class="input-box textarea-box">
            <textarea v-model="adjustModal.remark" placeholder="备注说明" />
          </view>
        </view>
      </view>
    </ActionPopup>

    <ActionPopup v-model:visible="giftCouponModal.visible" title="送卡券" :show-footer="false">
      <template #header>
        <view class="custom-tab-header">
          <view v-for="(t, i) in couponTabs" :key="i" class="tab-btn"
            :class="{ active: giftCouponModal.currentTab === i }" @click="giftCouponModal.currentTab = i">
            {{ t }}
            <view v-if="giftCouponModal.currentTab === i" class="line" />
          </view>
          <view class="close-icon" @click="giftCouponModal.visible = false" />
        </view>
      </template>

      <view class="coupon-select-list">
        <view v-for="(coupon, idx) in giftCouponList" :key="idx" class="coupon-item-card">
          <view class="c-left">
            <view class="icon-wrap" :style="{ background: getIconBg(coupon.type) }">
              <image :src="getIcon(coupon.type)" mode="aspectFit" />
            </view>
            <view class="info">
              <text class="name">{{ coupon.name }}</text>
              <view class="status-row">
                <view class="badge">未使用</view>
                <text class="time">有效期：{{ coupon.validTime }}</text>
              </view>
            </view>
          </view>

          <view class="c-right">
            <view class="price-box">
              <text class="symbol">¥</text>
              <text class="val">{{ coupon.value }}</text>
              <text class="cond">满{{ coupon.limit }}元可用</text>
            </view>
            <view class="gift-btn" @click="confirmGiftCoupon(coupon)">赠送</view>
          </view>
        </view>
      </view>
    </ActionPopup>

    <UpWindow v-model:show="showBlacklistConfirm" title="温馨提示" :content="blacklistConfirmContent" confirm-text="确定"
      @confirm="confirmBlacklistAction" />
  </view>
</template>

<style lang="scss">
page {
  background: rgba(245, 245, 245, 1);
}
</style>

<style lang="scss" scoped>
$yellow: #FDF100;
$text-main: rgba(56, 56, 56, 1);
$text-gray: rgba(128, 128, 128, 1);

.yellowBg {
  height: 80px;
  background: $yellow;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 1;
}

.page-wrapper {
  position: relative;
  z-index: 2;
  padding: 12px;
  background: $uni-color-bg-write;

  .content {
    width: 100%;
    box-sizing: border-box;

    .user-info-card {
      width: 100%; // 强制撑满
      background: #FFFFFF;
      border-radius: 8px;
      padding: 12px 14px;
      box-sizing: border-box; // 包含内边距
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);

      // 门店名称行
      .store-row {
        display: flex;
        align-items: center;
        margin-bottom: 12px;

        .store-icon {
          width: 18px;
          height: 18px;
          margin-right: 6px;
        }

        .store-name {
          font-size: 16px;
          font-weight: 700;
          color: #333;
        }
      }

      // 用户头部
      .uc-header {
        display: flex;
        align-items: center;

        .avatar-wrap {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background-size: cover;
          margin-right: 10px;
          position: relative;
          border: 1px solid #f0f0f0;
          flex-shrink: 0;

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
              color: $uni-color-black;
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

        .blacklist-badge {
          width: 70px;
          height: 30px;
          line-height: 30px;
          text-align: center;
          background: rgba(255, 232, 227, 1);
          border-radius: 13px;
          font-size: 13px;
          color: rgba(212, 48, 48, 1);
          flex-shrink: 0;

        }

        &.grey-btn {
          background: rgb(69, 61, 61);
        }
      }

      .divider {
        width: 100%;
        height: 1px;
        background: #E5E5E5;
        margin: 12px 0 8px 0;
      }

      // 统计
      .stats-row {
        display: flex;
        justify-content: space-between; // 两端对齐，中间自动间隔
        align-items: center;

        .stat-item {
          display: flex;
          align-items: center;

          .icon {
            width: 24px;
            height: 24px;
            margin-right: 4px;
          }

          .label {
            font-size: 12px;
            font-weight: 700;
            color: $text-main;
            margin-right: 4px;
          }

          .val {
            font-size: 14px;
            font-weight: 700;
            color: #FC4848;
          }
        }
      }

      .last-order-time {
        margin-top: 8px;
        font-size: 10px;
        color: $text-gray;
      }
    }

    /* 2. 快捷操作区 */
    .quick-actions {
      margin-top: 7px;
      background: rgba(245, 245, 245, 1);
      border-radius: 8px;
      padding: 16px 8px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 12px;

      .action-btn {
        width: 30%;
        height: 35px;
        line-height: 35px;
        text-align: center;
        background: rgba(255, 235, 59, 1);
        border-radius: 5px;
        font-size: 14px;
        font-weight: 400;
        color: $text-main;
      }
    }

    /* 3. Tab 栏 */
    .tab-container {

      margin: 0 auto;
      margin-top: 20px;

      width: 84%;
      padding: 0 10px;
      box-sizing: border-box;
      display: flex;
      justify-content: space-between;

      .tab-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        position: relative;
        padding-bottom: 6px;

        .tab-text {
          font-size: 14px;
          color: $text-gray;
          transition: all 0.2s;
        }

        .active-line {
          position: absolute;
          bottom: 0;
          width: 100%;
          height: 2px;
          background: $text-main;
          border-radius: 2px;
        }

        &.active {
          .tab-text {
            font-size: 16px;
            font-weight: 500;
            color: $uni-color-black;
          }
        }
      }
    }

    /* 4. 列表容器 */
    .list-container {
      box-sizing: border-box;
      border-radius: 8px;
      margin-top: 18px;
      min-height: 200px;

      .empty {
        text-align: center;
        color: #999;
        padding: 20px;
        font-size: 14px;
      }
    }
  }
}

/* 1. 数值调整表单 */
.adjust-form {
  background: #fff;
  border-radius: 8px;
  padding: 15px;
  margin-top: 10px;

  .form-group {
    margin-bottom: 15px;

    .label-row {
      font-size: 14px;
      font-weight: 700;
      color: #333;
      margin-bottom: 8px;
    }

    .input-box {
      width: 100%;
      height: 40px;
      background: $uni-color-light-gray;
      border-radius: 8px;
      padding: 0 10px;
      display: flex;
      align-items: center;
      box-sizing: border-box;

      &.disabled {
        background: #eee;
        color: #999;
      }

      input {
        font-size: 14px;
        color: #333;
        width: 100%;
      }

      &.textarea-box {
        height: 80px;
        padding: 8px 10px;
        align-items: flex-start;

        textarea {
          width: 100%;
          height: 100%;
          font-size: 14px;
        }
      }
    }
  }
}

/* 2. 送卡券弹窗头部 (自定义Tab) */
.custom-tab-header {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  height: 100%;
  width: 100%;

  .tab-btn {
    font-size: 16px;
    color: #666;
    margin: 0 15px;
    position: relative;
    padding: 10px 0;

    &.active {
      color: #333;
      font-weight: 700;
    }

    .line {
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 20px;
      height: 3px;
      background: #333;
      border-radius: 2px;
    }
  }

  .close-icon {
    position: absolute;
    right: 0;
    top: 12px;
    font-size: 24px;
    padding: 5px;
    color: #666;
  }
}

/* 3. 卡券列表 */
.coupon-select-list {
  padding-top: 10px;

  .coupon-item-card {
    background: #fff;
    border-radius: 8px;
    padding: 12px;
    margin-bottom: 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.03);

    .c-left {
      display: flex;
      align-items: center;

      .icon-wrap {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: flex;
        justify-content: center;
        align-items: center;
        margin-right: 10px;

        image {
          width: 20px;
          height: 20px;
        }
      }

      .info {
        .name {
          font-size: 16px;
          font-weight: 700;
          color: #333;
        }

        .status-row {
          display: flex;
          align-items: center;
          margin-top: 4px;

          .badge {
            border: 1px solid #67C23A;
            color: #67C23A;
            font-size: 10px;
            padding: 0 4px;
            border-radius: 2px;
            margin-right: 6px;
          }

          .time {
            font-size: 10px;
            color: #999;
          }
        }
      }
    }

    .c-right {
      text-align: right;

      .price-box {
        color: #FC4848;
        font-weight: 700;

        .symbol {
          font-size: 12px;
        }

        .val {
          font-size: 20px;
        }

        .cond {
          display: block;
          font-size: 10px;
          color: #FC4848;
          font-weight: 400;
        }
      }

      .gift-btn {
        margin-top: 6px;
        display: inline-block;
        background: $yellow;
        padding: 4px 12px;
        border-radius: 4px;
        font-size: 12px;
        color: #333;
      }
    }
  }
}
</style>