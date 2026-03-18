<template>
  <view class="admin-container">
    <!-- 顶部导航栏 -->
    <view class="admin-header">
      <view class="header-left">
        <image class="admin-logo" src="/src/static/image/admin_logo.png" mode="aspectFit"></image>
      </view>
      
      <!-- 门店信息 -->
      <view class="header-store" v-if="currentStore">
        <image class="store-cover" :src="currentStore.bannerAdvUri[0] || '/src/static/image/default_store.png'" mode="aspectFill"></image>
        <text class="store-name">{{ currentStore.name }}</text>
        <view class="switch-store-btn" @click="showStoreSelector = true">切换门店</view>
      </view>
      
      <view class="header-right">
        <view v-if="!isLogin" class="login-btn" @click="handleLogin">
          登录
        </view>
        <view v-else class="user-info">
          <text class="user-name">{{ userName }}</text>
          <image class="user-avatar" :src="userAvatar" mode="aspectFill"></image>
        </view>
      </view>
    </view>
    
    <!-- 门店选择弹窗 -->
    <view class="store-selector-mask" v-if="showStoreSelector" @click="showStoreSelector = false">
      <view class="store-selector-popup" @click.stop>
        <view class="popup-header">
          <text class="popup-title">选择门店</text>
          <text class="popup-close" @click="showStoreSelector = false">×</text>
        </view>
        <view class="store-list">
          <view 
            v-for="store in storeList" 
            :key="store.id" 
            class="store-item"
            :class="{ 'store-item-active': currentStore?.id === store.id }"
            @click="selectStore(store)"
          >
            <image class="store-item-cover" :src="store.bannerUri || '/src/static/image/default_store.png'" mode="aspectFill"></image>
            <view class="store-item-info">
              <text class="store-item-name">{{ store.name }}</text>
              <text class="store-item-address">{{ store.address }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 主体区域：侧边栏 + 内容 -->
    <view class="admin-main">
      <!-- 侧边栏 -->
      <view class="admin-sidebar">
        <view class="sidebar-inner">
          <view 
            v-for="(item, index) in menuList" 
            :key="index"
            class="menu-item"
            :class="{ 'menu-item-active': currentMenu === item.key }"
            @click="handleMenuClick(item.key)"
          >
            <image class="menu-icon" :src="item.icon" mode="aspectFit"></image>
            <text class="menu-text">{{ item.name }}</text>
          </view>
        </view>
      </view>
      
      <!-- 内容区域 -->
      <view class="admin-content">
        <!-- 首页内容 -->
        <view v-if="currentMenu === 'home'" class="content-placeholder">
          首页内容区域
        </view>
        
        <!-- 统计内容 -->
        <view v-if="currentMenu === 'statistics'" class="content-placeholder">
          统计内容区域
        </view>
        
        <!-- 更多：三列iframe展示商户页面 -->
        <view v-if="currentMenu === 'more'" class="iframe-container">
          <view class="iframe-column">
            <view class="iframe-title">商户订单</view>
            <iframe 
              class="embed-frame" 
              src="/#/pagesSub/merchantPortal/merchantOrders/merchantOrders?embed=true"
              frameborder="0"
            />
          </view>
          <view class="iframe-column">
            <view class="iframe-title">商户设备</view>
            <iframe 
              class="embed-frame" 
              src="/#/pagesSub/merchantPortal/Equipment/equipment?embed=true"
              frameborder="0"
            />
          </view>
          <view class="iframe-column">
            <view class="iframe-title">商户管理</view>
            <iframe 
              class="embed-frame" 
              src="/#/pagesSub/merchantPortal/My/my?embed=true"
              frameborder="0"
            />
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { getStoreList, type StoreDetailResponse } from '@/api/store'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

// 登录状态
const isLogin = ref(false)
const userName = ref('管理员')
const userAvatar = ref('https://via.placeholder.com/80')

// 当前选中的菜单
const currentMenu = ref('home')

// 门店列表
const storeList = ref<StoreDetailResponse[]>([])

// 当前选中的门店（使用全局状态）
const currentStore = computed(() => appStore.adminStore)

// 门店选择器显示状态
const showStoreSelector = ref(false)

// 选择门店
const selectStore = (store: StoreDetailResponse) => {
  appStore.setAdminStore(store)
  showStoreSelector.value = false
  console.log('切换门店:', store.name)
}

// 菜单列表
const menuList = [
  {
    key: 'home',
    name: '首页',
    icon: '/src/static/image/admin/admin-home.png'
  },
  {
    key: 'statistics',
    name: '统计',
    icon: '/src/static/image/admin/admin-count.png'
  },
  {
    key: 'more',
    name: '更多',
    icon: '/src/static/image/admin/admin-more.png'
  }
]

// 菜单点击事件
const handleMenuClick = (key: string) => {
  currentMenu.value = key
  console.log('切换菜单:', key)
}

// 登录处理
const handleLogin = () => {
  console.log('跳转登录页面')
  uni.navigateTo({
    url: '/pages/login/index'
  })
}

// 获取门店列表
const fetchStoreList = async () => {
  const token = uni.getStorageSync('token')
  console.log('========== 开始请求门店列表 ==========')
  console.log('当前token:', token)
  try {
    const res = await getStoreList()
    console.log('门店列表接口返回:', JSON.stringify(res, null, 2))
    if (res && res.code === 0) {
      storeList.value = res.data || []
      console.log('门店列表获取成功:', storeList.value)
      console.log('门店数量:', storeList.value.length)
      
      // 默认选中第一个门店
      if (storeList.value.length > 0) {
        appStore.setAdminStore(storeList.value[0])
      }
      
      // 打印每个门店的详细信息
      storeList.value.forEach((store, index) => {
        console.log(`门店${index + 1}:`, {
          id: store.id,
          name: store.name,
          address: store.address,
          state: store.state
        })
      })
    } else {
      console.error('门店列表获取失败:', res)
      uni.showToast({
        title: '门店列表获取失败',
        icon: 'none'
      })
    }
  } catch (error) {
    console.error('门店列表请求异常:', error)
    uni.showToast({
      title: '门店列表请求异常',
      icon: 'none'
    })
  }
}

onMounted(() => {
  console.log('========== 管理端首页已加载 ==========')
  fetchStoreList()
})
</script>

<style lang="scss" scoped>
.admin-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

.admin-header {
  width: 100%;
  height: 120rpx;
  background-color: #ffffff;
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 0 40rpx;
  box-sizing: border-box;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);
  flex-shrink: 0;
  
  .header-left {
    width: 500rpx;
    display: flex;
    flex-direction: row;
    align-items: center;
    flex-shrink: 0;
    
    .admin-logo {
      height: 70rpx;
      width: 250rpx;
      object-fit: contain;
      object-position: left center;
    }
  }
  
  .header-store {
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 12rpx 0;
    
    .store-cover {
      width: 80rpx;
      height: 80rpx;
      border-radius: 50%;
      margin-right: 16rpx;
      flex-shrink: 0;
    }
    
    .store-name {
      font-size: 28rpx;
      color: #333333;
      font-weight: 500;
      margin-right: 24rpx;
      max-width: 300rpx;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    
    .switch-store-btn {
      padding: 8rpx 32rpx;
      background-color: #FFD700;
      border-radius: 30rpx;
      font-size: 24rpx;
      color: #333333;
      cursor: pointer;
      flex-shrink: 0;
      
      &:hover {
        opacity: 0.8;
      }
    }
  }
  
  .header-right {
    margin-left: auto;
    display: flex;
    flex-direction: row;
    align-items: center;
    
    .login-btn {
      padding: 12rpx 32rpx;
      background-color: #FFD700;
      border-radius: 8rpx;
      font-size: 28rpx;
      color: #333333;
      cursor: pointer;
      transition: all 0.3s;
      
      &:hover {
        opacity: 0.8;
      }
    }
    
    .user-info {
      display: flex;
      flex-direction: row;
      align-items: center;
      
      .user-name {
        font-size: 28rpx;
        color: #333333;
        margin-right: 16rpx;
      }
      
      .user-avatar {
        width: 64rpx;
        height: 64rpx;
        border-radius: 50%;
        border: 2rpx solid #f0f0f0;
      }
    }
  }
}

.admin-main {
  flex: 1;
  display: flex;
  flex-direction: row;
  width: 100%;
  height: 0;
  overflow: hidden;
}

.admin-sidebar {
  width: 500rpx;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  box-shadow: 2rpx 0 8rpx rgba(0, 0, 0, 0.04);
  flex-shrink: 0;
  
  .sidebar-inner {
    padding: 20rpx 40rpx;
  }
  
  .menu-item {
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 20rpx 24rpx;
    margin-bottom: 8rpx;
    cursor: pointer;
    transition: all 0.3s;
    border-radius: 8rpx;
    
    .menu-icon {
      width: 40rpx;
      height: 40rpx;
      margin-right: 16rpx;
      flex-shrink: 0;
    }
    
    .menu-text {
      font-size: 28rpx;
      color: #999999;
      transition: all 0.3s;
    }
    
    &:hover {
      background-color: #fafafa;
    }
  }
  
  .menu-item-active {
    background-color: #FFD700;
    
    .menu-text {
      color: #333333;
      font-weight: 500;
    }
    
    &:hover {
      background-color: #FFD700;
      opacity: 0.95;
    }
  }
}

.admin-content {
  flex: 1;
  width: 100%;
  height: 100%;
  overflow: auto;
  background-color: #f5f5f5;
  
  .content-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    font-size: 32rpx;
    color: #999999;
  }
  
  .iframe-container {
    display: flex;
    flex-direction: row;
    width: 100%;
    height: 100%;
    gap: 20rpx;
    padding: 20rpx;
    box-sizing: border-box;
    overflow: auto; /* 宽度或高度不足时允许滚动 */
    align-items: flex-start; /* 顶部对齐 */
    justify-content: space-around; /* 均匀分布，两侧间隔一致 */
  }
  
  .iframe-column {
    flex: 0 0 auto; /* 固定尺寸，不伸缩 */
    width: 375px; /* 小程序标准宽度 */
    aspect-ratio: 9 / 16; /* 小程序标准宽高比 */
    max-height: calc(100% - 40rpx); /* 最大高度不超出容器 */
    display: flex;
    flex-direction: column;
    background-color: #ffffff;
    border-radius: 12rpx;
    overflow: hidden;
    box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.08);
  }
  
  .iframe-title {
    padding: 20rpx 24rpx;
    font-size: 28rpx;
    font-weight: 500;
    color: #333333;
    background-color: #fafafa;
    border-bottom: 1rpx solid #f0f0f0;
    flex-shrink: 0;
  }
  
  .embed-frame {
    flex: 1;
    width: 100%;
    height: 100%;
    border: none;
  }
}

/* 响应式：根据容器高度动态调整 */
@media screen and (min-height: 800px) {
  .admin-content .iframe-column {
    width: auto;
    height: calc(100% - 40rpx);
    aspect-ratio: 9 / 16;
  }
}

/* 门店选择器弹窗 */
.store-selector-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.store-selector-popup {
  width: 600rpx;
  max-height: 70vh;
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
  
  .popup-header {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 24rpx 32rpx;
    border-bottom: 1rpx solid #f0f0f0;
    
    .popup-title {
      font-size: 32rpx;
      font-weight: 500;
      color: #333333;
    }
    
    .popup-close {
      font-size: 40rpx;
      color: #999999;
      cursor: pointer;
      
      &:hover {
        color: #333333;
      }
    }
  }
  
  .store-list {
    max-height: 60vh;
    overflow-y: auto;
    padding: 16rpx;
  }
  
  .store-item {
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 20rpx;
    border-radius: 12rpx;
    cursor: pointer;
    transition: all 0.2s;
    
    &:hover {
      background-color: #f5f5f5;
    }
    
    .store-item-cover {
      width: 80rpx;
      height: 80rpx;
      border-radius: 8rpx;
      margin-right: 20rpx;
      flex-shrink: 0;
    }
    
    .store-item-info {
      flex: 1;
      overflow: hidden;
      
      .store-item-name {
        font-size: 28rpx;
        font-weight: 500;
        color: #333333;
        margin-bottom: 8rpx;
      }
      
      .store-item-address {
        font-size: 24rpx;
        color: #999999;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }
  
  .store-item-active {
    background-color: #FFFBE6;
    
    &:hover {
      background-color: #FFFBE6;
    }
  }
}
</style>
