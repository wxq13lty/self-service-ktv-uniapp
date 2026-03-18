<script setup lang="ts">
import { computed, ref } from 'vue'
import { getMemberLevel } from '@/api/my'
import { fileUrl } from '@/utils/request'
import { isLoggedIn } from '@/utils'
import { onLoad } from '@dcloudio/uni-app';
import {useAppStore} from "@/stores/app";

const props = defineProps<{
  growUp: number | null,
  storeName: string,
}>()
// 会员等级类型：0-未开通, 1-白银, 2-黄金, 3-钻石, 4-黑钻
type TierLevel = 0 | 1 | 2 | 3 | 4

// 更新后的样式接口，适应新的颜色需求
interface MembershipStyle {
  cardBg: string // 卡片背景 (渐变或纯色)
  textColor: string // 统一的文字颜色 (店铺名, 等级名, 经验值, 权益文字, 右侧箭头)
  iconBgGradient: string // 左侧星星 SVG 的背景渐变
  progressBgGradient: string // 进度条填充渐变
}

interface MembershipInfo {
  id: number
  storeName: string
  name: string
  level: TierLevel // 等级用于获取背景图
  currentPoints: number
  maxPoints: number
  style: MembershipStyle
}

const loading = ref(false)
const membershipList = ref<MembershipInfo[]>([])
const currentIndex = ref(0)

// 跳转会员详情页
function goToVipDetails() {
  try {
    // console.log(111111);

    uni.navigateTo({
      url: '/pages/my/VipDetails/VipDetails'
    })
  } catch (error) {
    console.error('跳转会员详情页失败:', error)
    // 可以在这里添加错误提示，比如使用 uni.showToast
    uni.showToast({
      title: '页面跳转失败',
      icon: 'none'
    })
  }
}

// 获取背景图片路径的辅助函数
function getTierBgImage(level: TierLevel): string {
  return `/static/image/my/${level}.png`
}
function getTierColor (level: TierLevel) {
  const m = {
    0:'#808080',
    1:'#2A748D',
    2:'#9F5300',
    3:'#372ABF',
    4:'#F2CB69',
  }
  return m[level]
}
const a:any = {
  0:'linear-gradient(148.48deg, #C9C7C7 0%, #E5E5E5 59.21%, #A3A0A0 100%)',
  1:'linear-gradient(146.58deg, #F3F5F5 0%, #C8E1E8 100%)',
  2:'linear-gradient(148.48deg, #FEE4B6 0%, #FDCD79 59.21%, #F8D48C 100%)',
  3:'linear-gradient(148.48deg, #EFF0FB 0%, #E4D4FE 59.21%, #ABC3FF 100%)',
  4:'#1A1A1A'
}
const b:any = {
  0:' #FFFFFF',
  1:' linear-gradient(90deg, #AECAD3 0%, #37778F 100%)',
  2:'linear-gradient(90deg, #F2A146 0%, #BD6A0D 100%)',
  3:' linear-gradient(90deg, #B6BEFD 0%, #4A39FF 100%)',
  4:'linear-gradient(90deg, #FAE9C6 0%, #F8AD67 60.53%, #F7CA5A 100%)'
}
// TODO : 获取会员等级信息
async function fetchData() {
  if (!isLoggedIn()) {
    membershipList.value = []
    return
  }

  console.log(2233)
  loading.value = true
 try {
   const res = await getMemberLevel({storeId:useAppStore().storeId})
   if (res.data.length !== 0) {
     membershipList.value = res.data.map((item:any) => {
       return {
         ...item,
         storeName: props.storeName,
				 currentPoints: props.growUp || 0,
				 maxPoints: item.score || 2000,
         style:{
           cardBg:a[item.level],
           textColor:getTierColor(item.level),
           iconBgGradient:b[item.level],
           progressBgGradient:b[item.level],
         }
       }
     })
     currentIndex.value = 0
   }
   loading.value = false

 }catch(error) {
    console.log(error)
 }finally {
   loading.value = false
 }
}

function onSwiperChange(e: any) {
  currentIndex.value = e.detail.current
}

// --- 指示器计算 ---
const indicatorTrackWidth = 87
const indicatorThumbWidth = computed(() => {
  const count = membershipList.value.length
  if (count <= 1) return indicatorTrackWidth
  return indicatorTrackWidth / count
})
const indicatorThumbPosition = computed(() => {
  return currentIndex.value * indicatorThumbWidth.value
})

onLoad(fetchData)
</script>

<template>
  <view class="member-card-container">
    <view v-if="loading">
      <view class="card-wrapper skeleton-card">正在加载会员信息...</view>
    </view>

    <view v-else-if="(membershipList && membershipList.length === 0) || !props.growUp" class="card-wrapper no-member-card">
      <image class="bg-tier-icon" :src="`${fileUrl}0.png`" mode="aspectFit" />
      <view class="card-content" @click="goToVipDetails">
        <view class="tier-header">
          <view class="tier-icon-svg tier0-icon-bg" />
          <text class="tier-text not-member-text">开卡成会员</text>
        </view>

        <view class="card-footer">
          <view class="progress-section">
            <view class="points-text-group tier0-text">
              <text class="current-point">{{ growUp || 0 }}</text>
              <text class="max-point">/20000 经验值 还差25单可升级</text>
            </view>
            <view class="rights-group tier0-text">
              <text>会员权益</text>
              <view class="right-icon-svg tier0-arrow-bg" />
            </view>
          </view>
          <view class="progress-bar-track tier0-track">
            <view class="progress-bar-fill tier0-fill" style="width: 0%;" />
          </view>
        </view>
      </view>
    </view>

    <template v-else>
      <swiper class="member-swiper" :indicator-dots="false" :autoplay="false" :current="currentIndex"
        @change="onSwiperChange">
        <swiper-item v-for="(item, index) in membershipList" :key="index" class="swiper-item-wrapper"
          @click="goToVipDetails">
          <view class="card-wrapper member-card" :style="{ background: item.style.cardBg }">
            <image class="bg-tier-icon" :src="getTierBgImage(item.level)" mode="aspectFit" />
            <view class="card-content">
              <view class="store-name" :style="{ color: item.style.textColor }">
                {{ item.storeName || props.storeName }}
              </view>
              <view class="tier-header">
                <view class="tier-icon-svg" :style="{ background: item.style.iconBgGradient }" />
                <text class="tier-text" :style="{ color: item.style.textColor }">
                  {{
                    item.name
                  }}
                </text>
              </view>

              <view class="card-footer">
                <view class="progress-section">
                  <view class="points-text-group" :style="{ color: item.style.textColor }">
                    <text class="current-point">{{ item.currentPoints }}</text>
                    <text class="max-point">/{{ item.maxPoints }} 经验值</text>
                  </view>
                  <view class="rights-group" :style="{ color: item.style.textColor }">
                    <text>会员权益</text>
                    <view class="right-icon-svg" :style="{ background: item.style.textColor }" />
                  </view>
                </view>
                <view class="progress-bar-track">
                  <view class="progress-bar-fill"
                    :style="{ width: `${item.currentPoints / item.maxPoints * 100}%`, background: item.style.progressBgGradient }" />
                </view>
              </view>
            </view>
          </view>
        </swiper-item>
      </swiper>
      <view v-if="membershipList.length > 1" class="custom-indicator-container">
        <view class="indicator-track">
          <view class="indicator-thumb"
            :style="{ width: `${indicatorThumbWidth}px`, transform: `translateX(${indicatorThumbPosition}px)` }" />
        </view>
      </view>
    </template>
  </view>
</template>

<style lang="scss" scoped>
.member-card-container {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  // 调整一下上边距，使之与用户信息拉开一点距离
  margin-top: 30rpx;
  margin-bottom: 30rpx;
}

/* Swiper 容器 */
.member-swiper {
  width: 100%;
  height: 340rpx;
}

.swiper-item-wrapper {
  width: 100%;
  display: flex;
  // justify-content: center;
  align-items: center;

}

/* --- 卡片通用基础样式 --- */
.card-wrapper {
  // 使用 rpx 适配宽度，防止被挤压
  // width: 690rpx;
  width: 100%;
  height: 326rpx;
  border-radius: 24rpx;
  // 左右内边距 48rpx，下内边距 40rpx (用于进度条距离底部)
  padding: 48rpx 48rpx 40rpx 48rpx;
  box-sizing: border-box;
  position: relative;
  // overflow: hidden;
  box-shadow: 0 8rpx 20rpx rgba(0, 0, 0, 0.05);
  flex-shrink: 0;

  /* 右上角背景大图标 */
  .bg-tier-icon {
    position: absolute;
    top: -12rpx;
    right: 0;
    width: 312rpx;
    height: 170rpx;
    z-index: 0;
    // opacity 由图片本身控制
  }

  .card-content {
    position: relative;
    z-index: 1;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
}

/* --- SVG 图标变色核心通用样式 --- */
// 使用 mask-image 技术，让 view 的背景色填充 SVG 的形状
.tier-icon-svg,
.right-icon-svg {
  display: inline-block;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-size: contain;
  mask-size: contain;
  // background-color 在行内样式或具体类中定义
}

/* --- 会员卡特定样式 (有会员状态) --- */
.member-card {
  // 默认白色微透明边框，适配深色和浅色背景
  border: 1px solid rgba(255, 255, 255, 0.2);

  .store-name {
    font-size: 18px;
    font-weight: 700;
    line-height: 18px;
  }

  .tier-header {
    display: flex;
    align-items: center;
    margin-top: 15px;

    // 应用星星 SVG Mask
    .tier-icon-svg {
      width: 19px;
      height: 19px;
      margin-right: 5px;
      // 确保路径正确
      -webkit-mask-image: url('@/static/image/my/start.svg');
      mask-image: url('@/static/image/my/start.svg');
      // background 由动态样式控制
    }

    .tier-text {
      font-size: 20px;
      font-weight: 700;
      line-height: 26px;
      // color 由动态样式控制
    }
  }
}

/* 卡片底部区域 (进度条和信息) */
.card-footer {
  width: 100%;

  .progress-section {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 6px;

    .points-text-group {

      // color 由动态样式控制
      .current-point {
        font-size: 16px;
        font-weight: 700;
        line-height: 16px;
        margin-right: 2px;
      }

      .max-point {
        font-size: 12px;
        font-weight: 300;
        line-height: 16px;
      }
    }

    .rights-group {
      display: flex;
      align-items: center;
      font-size: 12px;
      font-weight: 700;
      line-height: 16px;
      // color 由动态样式控制

      // 应用箭头 SVG Mask
      .right-icon-svg {
        width: 4px;
        height: 7px;
        margin-left: 4px;
        // 确保路径正确
        -webkit-mask-image: url('@/static/image/my/right.svg');
        mask-image: url('@/static/image/my/right.svg');
        // background 由动态样式控制
      }
    }
  }

  // 进度条轨道
  .progress-bar-track {
    width: 100%;
    height: 4px;
    background: rgba(255, 255, 255, 0.3); // 默认半透明白色轨道
    border-radius: 5px;
    overflow: hidden;

    // 进度条填充
    .progress-bar-fill {
      height: 100%;
      border-radius: 5px;
      transition: width 0.3s ease;
      // background 由动态样式控制
    }
  }
}

/* --- 未开通会员样式 (Not Member - Tier 0) --- */
.no-member-card {
  // Tier 0 卡片背景渐变
  background: linear-gradient(148.48deg, rgba(201, 199, 199, 1) 0%, rgba(229, 229, 229, 1) 59.21%, rgba(163, 160, 160, 1) 100%);
  border: 1px solid #D6D6D6;
  opacity: 1;

  .bg-tier-icon {
    opacity: 1;
  }

  // Tier 0 统一文字颜色
  .not-member-text,
  .tier0-text {
    color: rgba(128, 128, 128, 1) !important;
  }

  .not-member-text {
    font-weight: 700;
    font-size: 20px;
  }

  // Tier 0 星星图标渐变
  .tier0-icon-bg {
    background: linear-gradient(128.28deg, rgba(161, 186, 201, 1) 0%, rgba(166, 166, 166, 1) 100%);
  }

  // Tier 0 箭头图标纯色
  .tier0-arrow-bg {
    background: rgba(128, 128, 128, 1);
  }

  // Tier 0 进度条轨道
  .tier0-track {
    background: #DEDEDE;
  }

  // Tier 0 进度条填充 (虽然宽度为0，但定义好样式)
  .tier0-fill {
    background: #BDBDBD;
  }

  // 复用 member-card 中的 SVG mask 定义
  .tier-icon-svg {
    width: 19px;
    height: 19px;
    margin-right: 5px;
    -webkit-mask-image: url('@/static/image/my/start.svg');
    mask-image: url('@/static/image/my/start.svg');
  }

  .right-icon-svg {
    width: 4px;
    height: 7px;
    margin-left: 4px;
    -webkit-mask-image: url('@/static/image/my/right.svg');
    mask-image: url('@/static/image/my/right.svg');
  }
}

/* --- 自定义滑动指示器样式 (保持不变) --- */
.custom-indicator-container {
  margin-top: 10px;
  display: flex;
  justify-content: center;
}

.indicator-track {
  width: 87px;
  height: 6px;
  background: rgba(209, 207, 207, 0.6);
  border-radius: 100px;
  position: relative;
  overflow: hidden;
}

.indicator-thumb {
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  background: rgba(122, 122, 122, 1);
  border-radius: 100px;
  transition: transform 0.3s ease;
}

.skeleton-card {
  width: 690rpx;
  height: 163px;
  border-radius: 12px;
  background: #eee;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #999;
}
</style>