<script setup lang="ts">
import type { EditVipRuleParams, VipRightDTO, VipRuleListResponse } from '@/api/types/admin/VipMan'
import { onMounted, reactive, ref } from 'vue'
import {editVipInfo, getVipInfoList} from '@/api/admin/VipMan'
import ActionPopup from '@/components/merchantPortalWindow/ActionPopup.vue'
import Navbar from '@/components/navbar/navbar.vue'

// --- 常量 ---
const RIGHT_TYPE_DISCOUNT = 1
const RIGHT_TYPE_STORAGE = 2

// --- 类型定义 ---
interface VipDisplayItem extends VipRuleListResponse {
  discount: number | string
  storage: number | string
  style: any
  icon: string
  bgImage: string
  discountRightId?: number
  storageRightId?: number
}

// --- 样式映射表 (Key对应后端返回的 name) ---
const tierStylesMap: Record<string, any> = {
  普通会员: {
    imgIndex: 1, // 对应图片文件名 1.png
    cardBg: 'linear-gradient(148.48deg, rgba(201, 199, 199, 1) 0%, rgba(229, 229, 229, 1) 59.21%, rgba(163, 160, 160, 1) 100%)',
    textColor: 'rgba(128, 128, 128, 1)'
  },
  白银会员: {
    imgIndex: 2, // 对应 2.png
    cardBg: 'linear-gradient(146.58deg, rgba(243, 245, 245, 1) 0%, rgba(200, 225, 232, 1) 100%)',
    textColor: 'rgba(42, 116, 141, 1)'
  },
  黄金会员: {
    imgIndex: 3, // 对应 3.png
    cardBg: 'linear-gradient(148.48deg, rgba(254, 228, 182, 1) 0%, rgba(253, 205, 121, 1) 59.21%, rgba(248, 212, 140, 1) 100%)',
    textColor: 'rgba(159, 83, 0, 1)'
  },
  钻石会员: {
    imgIndex: 4, // 对应 4.png
    cardBg: 'linear-gradient(148.48deg, rgba(239, 240, 251, 1) 0%, rgba(228, 212, 254, 1) 59.21%, rgba(171, 195, 255, 1) 100%)',
    textColor: 'rgba(55, 42, 191, 1)'
  },
  黑金会员: { // 对应 5.png
    imgIndex: 5,
    cardBg: 'rgba(26, 26, 26, 1)',
    textColor: 'rgba(242, 203, 105, 1)'
  },
  // 兼容别名
  黑钻会员: {
    imgIndex: 5,
    cardBg: 'rgba(26, 26, 26, 1)',
    textColor: 'rgba(242, 203, 105, 1)'
  }
}

const vipList = ref<VipDisplayItem[]>([])
const showModal = ref(false)
const currentStoreId = ref(1) // 示例门店ID

// 编辑表单
const editForm = reactive({
  id: 0,
  name: '',
  level: 0,
  growth: '' as string | number,
  storage: '' as string | number,
  discount: '' as string | number,
  discountRightId: 0,
  storageRightId: 0
})

// 1. 获取并处理数据
async function fetchVipRules() {
  try {
    const res = await getVipInfoList(currentStoreId.value)

    // 假设 res 结构是 { code: 0, data: [...] }
    // 如果你的 request 拦截器已经解构了 data，请去掉 .data
    if (res && (res as any).code === 0) {
      const rawList: VipRuleListResponse[] = (res as any).data

      vipList.value = rawList.map((item) => {
        // --- A. 提取权益 ---
        // find 查找对应 type 的权益对象
        const discountRight = item.rights?.find(r => r.type === RIGHT_TYPE_DISCOUNT)
        const storageRight = item.rights?.find(r => r.type === RIGHT_TYPE_STORAGE)

        // --- B. 数值转换 ---
        // 后端 0.8 -> 前端 8.0
        let discountDisplay: string | number = '--'
        if (discountRight) {
          discountDisplay = Math.round(discountRight.content * 100) / 10
        }

        // --- C. 样式匹配 ---
        // 优先用名字匹配，匹配不到用默认
        const styleConfig = tierStylesMap[item.name] || tierStylesMap['普通会员']
        const imgIdx = styleConfig.imgIndex || 1

        return {
          ...item,
          // 映射 UI 字段
          growth: item.score,
          discount: discountDisplay,
          storage: storageRight ? storageRight.content : 0,
          // 保存 ID 供修改使用
          discountRightId: discountRight?.id || 0,
          storageRightId: storageRight?.id || 0,

          // 样式对象
          style: styleConfig,
          // 预计算图片路径 (解决 getTierBgImage 找不到的问题)
          icon: `/static/image/my/VipIcon/${imgIdx}.png`,
          bgImage: `/static/image/my/${imgIdx - 1}.png`
        }
      })

      // (可选) 如果需要按等级排序
      // vipList.value.sort((a, b) => a.level - b.level);
    }
  } catch (e) {
    console.error('获取列表失败', e)
  }
}

// 2. 打开编辑
function openEdit(item: VipDisplayItem) {
  editForm.id = item.id
  editForm.name = item.name
  editForm.level = item.level
  editForm.growth = item.score
  editForm.storage = item.storage === 0 ? '' : item.storage
  editForm.discount = item.discount === '--' ? '' : item.discount

  editForm.discountRightId = item.discountRightId || 0
  editForm.storageRightId = item.storageRightId || 0

  showModal.value = true
}

// 3. 保存
async function handleSave() {
  const rightsPayload: VipRightDTO[] = []

  // 折扣转换: 8.0 -> 0.8
  const dVal = parseFloat(editForm.discount.toString())
  if (!isNaN(dVal)) {
    rightsPayload.push({
      id: editForm.discountRightId || undefined,
      type: RIGHT_TYPE_DISCOUNT, // 1
      content: dVal / 10
    })
  }

  // 寄存转换: 直接传数字
  const sVal = parseFloat(editForm.storage.toString())
  if (!isNaN(sVal)) {
    rightsPayload.push({
      id: editForm.storageRightId || undefined,
      type: RIGHT_TYPE_STORAGE, // 2
      content: sVal
    })
  }

  const params: EditVipRuleParams = {
    id: editForm.id,
    storeId: currentStoreId.value,
    level: editForm.level,
    score: Number(editForm.growth),
    rights: rightsPayload
  }

  try {
    console.log('保存参数', params)
    const res = await editVipInfo(params);
    // 兼容 boolean 或 {code:0} 返回
    if (res === true || (res as any).code === 0) {
      uni.showToast({ title: '保存成功', icon: 'success' })
      showModal.value = false
      fetchVipRules() // 刷新
    } else {
      uni.showToast({ title: '保存失败', icon: 'none' })
    }
  } catch (error) {
    console.error(error)
    uni.showToast({ title: '网络错误', icon: 'none' })
  }
}

onMounted(() => {
  fetchVipRules()
})
</script>

<template>
  <view>
    <Navbar title="VIP折扣" :back="true" />
    <view class="yellowBg" />

    <view class="page-wrapper">
      <view class="content">
        <view class="vip-list">
          <view v-for="(item, index) in vipList" :key="index" class="vip-card"
                :style="{ background: item.style.cardBg }">
<image class="bg-tier-icon" :src="item.bgImage" mode="aspectFit" />

            <view class="card-header">
              <view class="left">
                <view class="tier-icon-wrap">
                  <image class="tier-icon" :src="item.icon" mode="aspectFit" />
                </view>
                <text class="level-name" :style="{ color: item.style.textColor }">{{ item.name }}</text>
              </view>
              <view class="modify-btn" :style="{ color: item.style.textColor }" @click="openEdit(item)">
                修改
              </view>
            </view>

            <view class="card-body">
              <view class="col">
                <text class="val" :style="{ color: item.style.textColor }">{{ item.discount }}折</text>
                <text class="label" :style="{ color: item.style.textColor }">享受折扣</text>
              </view>
              <view class="v-line" :style="{ backgroundColor: item.style.textColor, opacity: 0.2 }" />

              <view class="col">
                <text class="val" :style="{ color: item.style.textColor }">{{ item.growth }}</text>
                <text class="label" :style="{ color: item.style.textColor }">成长值</text>
              </view>

              <view class="v-line" :style="{ backgroundColor: item.style.textColor, opacity: 0.2 }" />

              <view class="col">
                <text class="val" :style="{ color: item.style.textColor }">{{ item.storage }}天</text>
                <text class="label" :style="{ color: item.style.textColor }">寄存延期</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <ActionPopup v-model:visible="showModal" title="保存配置" confirm-text="保存" @confirm="handleSave">
      <view class="form-content">
        <view class="form-group">
          <view class="label-row">会员等级</view>
          <view class="input-box disabled">
            <input type="text" :value="editForm.name" disabled>
          </view>
        </view>
        <view class="form-group">
          <view class="label-row">成长值</view>
          <view class="input-box">
            <input v-model="editForm.growth" type="number" placeholder="请输入">
          </view>
        </view>
        <view class="form-group">
          <view class="label-row">寄存延期</view>
          <view class="input-box suffix-box">
            <input v-model="editForm.storage" type="number" placeholder="请输入">
            <text class="suffix">天</text>
          </view>
        </view>
        <view class="form-group">
          <view class="label-row">享受折扣</view>
          <view class="input-box suffix-box">
            <input v-model="editForm.discount" type="digit" placeholder="请输入">
            <text class="suffix">折</text>
          </view>
        </view>
      </view>
    </ActionPopup>
  </view>
</template>

<style lang="scss" scoped>
.yellowBg {
  height: 44px;
  background: $uni-color-yellow; // 确保你的 variables.scss 定义了这个变量，否则用 #FDF100
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  z-index: 1;
}

.page-wrapper {
  position: relative;
  z-index: 2;
  padding: 12px;
  padding-bottom: calc(env(safe-area-inset-bottom) + 20px);
  margin-top: 0;

  .content {
    .vip-list {
      .vip-card {
        position: relative;
        border-radius: 12px;
        padding: 16px;
        margin-bottom: 12px;
        overflow: hidden;
        box-shadow: 0 2px 2px rgba(0, 0, 0, 0.05);

        .bg-tier-icon {
          position: absolute;
          top: -6px;
          right: 0;
          width: 156px;
          height: 85px;
          z-index: 0;
          opacity: 0.8;
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          position: relative;
          z-index: 2;

          .left {
            display: flex;
            align-items: center;

            .tier-icon-wrap {
              width: 24px;
              height: 24px;
              border-radius: 50%;
              display: flex;
              justify-content: center;
              align-items: center;
              margin-right: 8px;

              .tier-icon {
                width: 24px;
                height: 24px;
              }
            }

            .level-name {
              font-size: 18px;
              font-weight: 700;
            }
          }

          .modify-btn {
            font-size: 14px;
            font-weight: 500;
            opacity: 0.8;
          }
        }

        .card-body {
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: relative;
          z-index: 2;

          .col {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;

            .val {
              font-size: 20px;
              font-weight: 700;
              margin-bottom: 4px;
              line-height: 1;
            }

            .label {
              font-size: 12px;
              font-weight: 400;
              opacity: 0.8;
            }
          }

          .v-line {
            width: 1px;
            height: 24px;
          }
        }
      }
    }
  }
}

.form-content {
  padding: 10px;
  background: #FFFFFF; // 建议硬编码或使用变量
  .form-group {
    margin-bottom: 16px;

    .label-row {
      font-size: 14px;
      font-weight: 700;
      color: #333;
      margin-bottom: 8px;
      padding-left: 4px;
    }

    .input-box {
      width: 100%;
      height: 40px;
      background: #F5F5F5;
      border-radius: 8px;
      padding: 0 10px;
      display: flex;
      align-items: center;
      box-sizing: border-box;

      &.disabled {
        background: #eeeeee;
        color: #999;
      }

      input {
        width: 100%;
        font-size: 14px;
        color: #333;
      }

      &.suffix-box {
        justify-content: space-between;

        .suffix {
          color: #333;
          font-size: 14px;
        }
      }
    }
  }
}
</style>