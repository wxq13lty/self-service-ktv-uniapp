<script setup lang="ts">
import type { UpdateStoreLocationParams } from '@/api/types/store'
import { onLoad } from '@dcloudio/uni-app' // 引入 onLoad
import { onMounted, ref } from 'vue'
import { updateStoreLocation } from '@/api/store'
import Navbar from '@/components/navbar/navbar.vue'

// 核心数据
const storeId = ref<number>(0) // 存储门店ID
const latitude = ref(30.245209)
const longitude = ref(120.210021)
const displayLat = ref('0.000000')
const displayLng = ref('0.000000')
const hasAutoLocated = ref(false)
const address = ref('')
const isDragging = ref(false)
let mapCtx: any = null

// 1. 接收路由参数
onLoad((options) => {
  if (options && options.storeId) {
    storeId.value = Number(options.storeId)
    console.log('门店定位页面接收到 storeId:', storeId.value)
  } else {
    uni.showToast({ title: '参数丢失', icon: 'none' })
    setTimeout(() => uni.navigateBack(), 1500)
  }
})

onMounted(() => {
  mapCtx = uni.createMapContext('myMap')
  getCurrentLocation()
})

// 获取当前定位
function getCurrentLocation() {
  if (hasAutoLocated.value) return
  uni.getLocation({
    type: 'gcj02',
    success: (res) => {
      latitude.value = res.latitude
      longitude.value = res.longitude
      updateDisplayLocation(res.latitude, res.longitude)
      hasAutoLocated.value = true
    },
    fail: (err) => {
      console.log('定位失败', err)
      uni.showToast({ title: '定位失败，请检查权限', icon: 'none' })
    }
  })
}

function moveToCurrentLocation() {
  mapCtx.moveToLocation()
}

// 地图拖动监听
function onRegionChange(e: any) {
  if (e.type === 'begin') {
    isDragging.value = true
  } else if (e.type === 'end') {
    isDragging.value = false
    mapCtx.getCenterLocation({
      success: (res: any) => {
        updateDisplayLocation(res.latitude, res.longitude)
        // 注意：拖动地图无法直接获取地址名称，需要调用逆地理编码接口(这里暂不处理，依赖用户点击选取位置)
      },
      fail: (err: any) => {
        console.log('获取中心点失败', err)
      }
    })
  }
}

function updateDisplayLocation(lat: number, lng: number) {
  displayLat.value = lat.toFixed(6)
  displayLng.value = lng.toFixed(6)
}

// 选取位置
function handleChooseLocation() {
  uni.chooseLocation({
    latitude: parseFloat(displayLat.value),
    longitude: parseFloat(displayLng.value),
    success: (res) => {
      // 1. 回显
      address.value = res.name ? `${res.address} (${res.name})` : res.address
      updateDisplayLocation(res.latitude, res.longitude)
      // 2. 移动地图
      latitude.value = res.latitude
      longitude.value = res.longitude
    }
  })
}

function handleCancel() {
  uni.navigateBack()
}

// 辅助函数：简单的正则解析地址 (仅供参考，不保证100%准确，因为中国地址很复杂)
function parseAddress(fullAddress: string) {
  const result = {
    province: '',
    city: '',
    district: ''
  }
  // 匹配：xx省 xx市 xx区/县
  const regex = /^(.*?[省|自治区行政市])?(.*?[市|州盟地区])?(.*?[区|县旗市])?/
  const match = fullAddress.match(regex)
  if (match) {
    result.province = match[1] || ''
    result.city = match[2] || ''
    result.district = match[3] || ''
  }
  return result
}

// === 核心：保存逻辑 ===
async function handleSave() {
  // 1. 校验
  if (!storeId.value) {
    uni.showToast({ title: '门店ID不存在', icon: 'none' })
    return
  }
  // 简单校验：必须有地址或者坐标不为0
  if ((!address.value && displayLat.value === '0.000000')) {
    uni.showToast({ title: '请先选取位置', icon: 'none' })
    return
  }

  // 2. 解析地址结构 (如果选取的地址包含省市区)
  // uni.chooseLocation 返回的 res.address 通常包含省市区
  // 为了防止 address 包含括号里的别名，先取前面的部分
  const rawAddress = address.value.split('(')[0] || ''
  const locationInfo = parseAddress(rawAddress)

  // 3. 构造参数
  const params: UpdateStoreLocationParams = {
    storeId: storeId.value,
    latitude: parseFloat(displayLat.value),
    longitude: parseFloat(displayLng.value),
    address: address.value, // 发送完整地址
    // 尝试填充省市区
    province: locationInfo.province,
    city: locationInfo.city,
    district: locationInfo.district
  }

  try {
    console.log('提交位置信息:', params)
    const res = await updateStoreLocation(params)

    // 假设 request 返回 true 或 {code:0}
    if (res) {
      uni.showToast({ title: '保存成功', icon: 'success' })

      // 设置标记，通知上一页刷新列表
      uni.setStorageSync('TEMP_UPDATE_FLAG', true)

      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    }
  } catch (error) {
    console.error('保存失败', error)
    uni.showToast({ title: '保存失败', icon: 'none' })
  }
}
</script>

<template>
  <view style="width: 100vw;height: 100vh;display: flex;flex-direction: column;">
    <Navbar title="门店定位" :back="true" />

    <view class="page-wrapper">
      <view class="map-box">
        <map id="myMap" class="map-container" :latitude="latitude" :longitude="longitude" :scale="16" show-location
             @regionchange="onRegionChange">
          <cover-image class="center-marker"
                       src="https://img.js.design/assets/img/691e3093ea6062a4c6536965.png" />
        </map>

        <cover-view class="my-location-btn" @click="moveToCurrentLocation">
          <cover-image class="location-icon"
                       src="https://img.js.design/assets/img/663600e008db66164282367c.png#e3a50993026859367464016598379659" />
        </cover-view>
      </view>
</view>

    <view class="bottom-panel">
      <view class="info-row">
        <text class="label">详细地址</text>
        <text class="value">{{ address || (isDragging ? '正在定位...' : '点击下方按钮选取精准地址') }}</text>
      </view>
      <view class="info-row">
        <text class="label">地址经纬度</text>
        <text class="value">{{ displayLat }}, {{ displayLng }}</text>
      </view>

      <view class="select-location-btn" @click="handleChooseLocation">
        <image class="icon" src="https://img.js.design/assets/img/691e3093ea6062a4c6536965.png"
               mode="aspectFit" />
        <text>搜索/选取位置</text>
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
  background: #F5F5F5;
  height: 100%;
  display: flex;
  flex-direction: column;
}
</style>

<style lang="scss" scoped>
.page-wrapper {
  flex: 1;
  display: flex;

  position: relative;
  overflow: hidden;
}

// 地图区域容器
.map-box {
  flex: 1; // 弹性伸缩，占满剩余高度
  position: relative;
  width: 100%;

  .map-container {
    width: 100%;
    height: 100%;
  }

  // 悬浮在地图中心的“定位针”图标
  .center-marker {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 32px; // 根据实际图标调整大小
    height: 32px;
    margin-top: -32px; // 向上偏移高度的一半，让针尖对准中心
    margin-left: -16px; // 向左偏移宽度的一半
    pointer-events: none; // 点击穿透，不影响地图拖动
  }

  // 回到当前位置按钮
  .my-location-btn {
    position: absolute;
    bottom: 20px;
    right: 20px;
    width: 40px;
    height: 40px;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
    display: flex;
    align-items: center;
    justify-content: center;

    .location-icon {
      width: 20px;
      height: 20px;
    }
  }
}

// 底部白色面板
.bottom-panel {
  background: #FFFFFF;
  border-radius: 10px 10px 0 0;
  padding: 20px 16px;

  // 3. 底部安全区设置，防止按钮贴底
  padding-bottom: calc(env(safe-area-inset-bottom) + 20px);

  box-sizing: border-box;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  z-index: 10;
  // 不设置固定 height，让内容撑开

  // 信息行
  .info-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 16px;

    .label {
      font-size: 16px;
      font-weight: 400;
      color: rgba(51, 51, 51, 1);
      line-height: 24px;
      flex-shrink: 0;
    }

    .value {
      font-size: 12px;
      font-weight: 400;
      color: rgba(51, 51, 51, 1);
      line-height: 24px;
      text-align: right;
      max-width: 70%;
      word-break: break-all;
    }
  }

  // 选取位置按钮
  .select-location-btn {
    height: 36px;
    background: rgba(247, 247, 247, 1);
    border-radius: 100px;
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 10px;
    margin-bottom: 30px;

    .icon {
      width: 16px;
      height: 16px;
      margin-right: 6px;
    }

    text {
      font-size: 12px;
      font-weight: 400;
      color: rgba(102, 102, 102, 1);
    }
  }

  // 底部按钮组
  .footer-btns {
    display: flex;
    justify-content: space-between;
    padding: 0 10px;

    .btn {
      width: 45%;
      height: 44px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      font-weight: 500;
      color: #333;

      &.cancel-btn {
        background: linear-gradient(90deg, rgba(232, 232, 232, 1) 0%, rgba(212, 212, 212, 1) 100%);
      }

      &.confirm-btn {
        background: linear-gradient(90deg, rgba(255, 242, 128, 1) 0%, rgba(255, 230, 0, 1) 100%);
      }
    }
  }
}
</style>