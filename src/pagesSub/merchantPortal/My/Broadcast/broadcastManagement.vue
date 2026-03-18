<script setup lang="ts">
import type {
  BroadcastItem,
  BroadcastType,
  SaveStoreBroadcastParams
} from '@/api/types/store'
import { onLoad } from '@dcloudio/uni-app'
import { reactive, ref } from 'vue'
import { getStoreBroadcastList, setStoreBroadcastList } from '@/api/store'
import Navbar from '@/components/navbar/navbar.vue'

// --- 核心状态 ---
const currentStoreId = ref<number>(0)
const rawDataList = ref<BroadcastItem[]>([]) // 保存接口返回的原始数据，用于更新时保留ID

// 表单数据 (开关状态: true/false)
const formData = reactive<Record<string, boolean>>({
  vipWelcome: false,
  isBooking: false, // 对应 ORDER_START
  renewalSuccess: false, // 对应 RENEW
  end30min: false,
  end15min: false,
  end5min: false,
  orderEnd: false
})

// --- 配置：前端字段映射到后端枚举 ---
const typeMap: Record<string, BroadcastType> = {
  vipWelcome: 'WELCOME',
  isBooking: 'ORDER_START',
  renewalSuccess: 'RENEW',
  end30min: 'BEFORE_END_30',
  end15min: 'BEFORE_END_15',
  end5min: 'BEFORE_END_5',
  orderEnd: 'ORDER_END'
}

// --- 配置：UI 静态文本配置 ---
// 注意：不包含 VIP 欢迎语，因为它在模板顶部单独处理了
const uiConfigList = [
  {
    title: '是否可预定',
    prop: 'isBooking',
    type: 'ORDER_START',
    content: '欢迎光临本店，需要帮助请您联系客服，祝您玩的愉快！',
    tip: '关闭后用户下单时只能从当前时间开始，不能修改开始时间。'
  },
  {
    title: '续时成功播报',
    prop: 'renewalSuccess',
    type: 'RENEW',
    content: '您的订单已成功续时！',
    tip: '会在订单续时成功播报，限50个字以内'
  },
  {
    title: '结束前30分钟',
    prop: 'end30min',
    type: 'BEFORE_END_30',
    content: '您的订单将在30分钟后结束，如需继续消费请您及时续费！',
    tip: '会在订单结束前30分钟播报，限50个字以内'
  },
  {
    title: '结束前15分钟',
    prop: 'end15min',
    type: 'BEFORE_END_15',
    content: '您的订单将在15分钟后结束，如需继续消费请您及时续费！',
    tip: '会在订单结束前15分钟播报，限50个字以内'
  },
  {
    title: '结束前5分钟',
    prop: 'end5min',
    type: 'BEFORE_END_5',
    content: '您的订单将在5分钟后结束，如需继续消费请您及时续费！',
    tip: '会在订单结束前5分钟播报，限50个字以内'
  },
  {
    title: '订单结束',
    prop: 'orderEnd',
    type: 'ORDER_END',
    content: '您的订单消费已结束，灯光将会在5分钟后自动关闭，请您带好随身物品，有序离场，欢迎下次光临！',
    tip: '会在订单结束后播报，限50个字以内'
  }
]

onLoad((options) => {
  if (options && options.storeId) {
    currentStoreId.value = Number(options.storeId)
    fetchData()
  } else {
    uni.showToast({ title: '参数丢失', icon: 'none' })
    setTimeout(() => uni.navigateBack(), 1500)
  }
})

// --- 方法 ---

// 1. 获取数据
async function fetchData() {
  try {
    const res = await getStoreBroadcastList(currentStoreId.value)
    // 根据你的request封装，这里可能是 res.data 或者直接是 res
    const list = (res as any).data || res

    if (Array.isArray(list)) {
      rawDataList.value = list // 保存原始数据

      // 遍历后端数据，更新前端开关状态
      list.forEach((item: BroadcastItem) => {
        // 通过 value 找 key (反向查找 typeMap)
        const uiKey = Object.keys(typeMap).find(key => typeMap[key] === item.broadcastType)

        if (uiKey) {
          // 后端 state: "1" 或 1 代表开启
          formData[uiKey] = String(item.state) === '1'
        }
        // 回填内容
        const config = uiConfigList.find(config => config.type === item.broadcastType)
        if (config) {
          config.content = item.content
        }
      })
    }
  } catch (error) {
    console.error('获取播报配置失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  }
}

// 2. 切换开关
function toggleSwitch(key: string) {
  formData[key] = !formData[key]
}

function handleCancel() {
  uni.navigateBack()
}

// 3. 保存数据
async function handleSave() {
  const payloadList: BroadcastItem[] = []

  // 辅助函数：在原始数据中查找对应类型的项
  const getOriginalItem = (type: BroadcastType) => {
    return rawDataList.value.find(i => i.broadcastType === type)
  }

  // 遍历所有类型，构造提交数据
  for (const [uiKey, backendType] of Object.entries(typeMap)) {
    const original = getOriginalItem(backendType) // 尝试获取旧数据（为了拿到 ID）
    const isActive = formData[uiKey] // 获取当前开关状态

    // 查找 UI 配置中的默认文案（如果后端没存内容，用这个填充）
    const uiConfig = uiConfigList.find(u => u.prop === uiKey)

    const item: BroadcastItem = {
      // 展开原始数据 (保留 id, createTime 等)
      ...original,

      // 覆盖/补充必填字段
      storeId: currentStoreId.value,
      broadcastType: backendType,
      state: isActive ? '1' : '0', // 布尔转回 "1"/"0"

      // 内容
      content: uiConfig?.content || ''
    }

    payloadList.push(item)
  }

  const params: SaveStoreBroadcastParams = {
    storeId: currentStoreId.value,
    broadcast: payloadList
  }

  try {
    // console.log('提交保存参数:', params);
    const res = await setStoreBroadcastList(currentStoreId.value, params)

    // 假设 res 为 true 或 { code: 0 }
    if (res) {
      uni.showToast({ title: '保存成功', icon: 'success' })
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    } else {
      uni.showToast({ title: '保存失败', icon: 'none' })
    }
  } catch (error) {
    console.error('保存出错:', error)
    uni.showToast({ title: '网络错误', icon: 'none' })
  }
}
</script>

<template>
  <Navbar title="播报管理" :back="true" />
  <view class="page-wrapper">
    <view class="content">
<view class="section-item">
        <view class="grey-card-container">
          <view class="row-header">
            <text class="title">是否播报VIP欢迎语</text>
            <view class="custom-switch" :class="{ active: formData.vipWelcome }"
                  @click="toggleSwitch('vipWelcome')">
              <view class="slider" />
            </view>
          </view>
        </view>
        <text class="small-tip">会在播放的内容前拼接：“尊敬的XX会员”</text>
      </view>

      <view v-for="(item, index) in uiConfigList" :key="index" class="section-item">
        <view class="row-header white-bg">
          <text class="title">{{ item.title }}</text>
          <view class="custom-switch" :class="{ active: formData[item.prop] }"
                @click="toggleSwitch(item.prop)">
            <view class="slider" />
          </view>
        </view>

        <view class="grey-card-content">
          <textarea
            class="content-text"
            auto-height
            :value="item.content"
            :maxlength="50"
            @input="e => item.content = e.detail.value"
          />
          <!-- <text class="content-text">{{ item.content }}</text> -->
        </view>

        <text class="small-tip">{{ item.tip }}</text>
      </view>

      <view class="footer-btns">
        <view class="btn cancel-btn" @click="handleCancel">取消</view>
        <view class="btn confirm-btn" @click="handleSave">保存</view>
      </view>
</view>
  </view>
</template>

<style lang="scss">
page {
  background: #FFFFFF;
}
</style>

<style lang="scss" scoped>
// 变量定义
$text-black: rgba(0, 0, 0, 1);
$text-grey-content: rgba(0, 0, 0, 0.4);
$text-grey-tip: rgba(166, 166, 166, 1);
$bg-grey: rgba(245, 245, 245, 1);
$switch-green: #43CF7C;
$switch-grey: #DCDCDC;

.page-wrapper {
  background-color: #F5F5F5;
  box-sizing: border-box;
  padding: 12px 16px;
  padding-bottom: calc(env(safe-area-inset-bottom) + 80px);
  position: relative;
  display: flex;
  flex-direction: column;

  .content {
    border-radius: 8px;
    background: #FFFFFF;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    padding: 12px;
  }
}

.section-item {
  margin-bottom: 24px;
}

// 头部行 (标题 + 开关)
.row-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 28px;

  &.white-bg {
    background: transparent;
  }

  .title {
    padding-left: 10px;
    font-size: 14px;
    font-weight: 500;
    line-height: 20.27px;
    color: $text-black;
  }
}

// VIP 灰色卡片容器
.grey-card-container {
  background: $bg-grey;
  border-radius: 8px;
  padding: 12px 0 0 0;
  display: flex;
  flex-direction: column;

  .row-header {
    margin-bottom: 8px;
  }
}

// 普通内容灰色卡片
.grey-card-content {
  margin-top: 6px;
  background: $bg-grey;
  border-radius: 8px;
  padding: 12px;
  box-sizing: border-box;

  .content-text {
    font-size: 14px;
    font-weight: 400;
    line-height: 17px;
    color: $text-grey-content;
  }
}

// 底部提示文字
.small-tip {
  padding-left: 10px;
  display: block;
  margin-top: 6px;
  font-size: 10px;
  font-weight: 400;
  line-height: 1.4;
  color: $text-grey-tip;
}

// 开关组件样式
.custom-switch {
  width: 44px;
  height: 22px;
  background: $switch-grey;
  border-radius: 54px;
  display: flex;
  align-items: center;
  position: relative;
  transition: background 0.3s;
  padding: 2px;
  box-sizing: border-box;
  flex-shrink: 0;

  .slider {
    width: 26px;
    height: 18px;
    background: #FFFFFF;
    border-radius: 54px;
    position: absolute;
    left: 2px;
    top: 50%;
    transform: translateY(-50%);
    transition: left 0.3s;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  }

  &.active {
    background: $switch-green;

    .slider {
      left: calc(100% - 26px - 2px);
    }
  }
}

// 底部按钮组
.footer-btns {
  margin-top: 30px;
  display: flex;
  justify-content: space-between;
  padding: 0 30px;
  position: relative;
  z-index: 100;

  .btn {
    width: 100px;
    height: 43px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    font-weight: 500;

    &.cancel-btn {
      background: linear-gradient(90deg, rgba(232, 232, 232, 1) 0%, rgba(212, 212, 212, 1) 100%);
      color: #333;
    }

    &.confirm-btn {
      background: linear-gradient(90deg, rgba(255, 242, 128, 1) 0%, rgba(255, 230, 0, 1) 100%);
      color: #333;
    }
  }
}
</style>