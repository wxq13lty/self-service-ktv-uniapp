<script setup lang="ts">
import type { StoreDetailResponse, StoreEditParams } from '@/api/types/store'
import { onLoad } from '@dcloudio/uni-app'
import { reactive } from 'vue'
import { updateStoreInfo } from '@/api/store'
import Navbar from '@/components/navbar/navbar.vue'
import { formatTime } from '@/utils/initTimer'
// 默认展位图
const DEFAULT_IMG = 'https://img.js.design/assets/img/68fad1f9ba276a0e8a4ee7c5.png'
// 表单数据对象
const formData = reactive<any>({
  id: 0, // 隐藏字段：门店ID
  // 图片组
  storeListImages: [],
  carouselImages: [],
  guideImages: [],

  // 基本信息
  storeName: '',
  city: '',
  address: '',
  phone: '', // 注意：接口StoreDetailResponse里好像没有phone字段，这里暂时留空或映射其他
  province: '',

  // Wifi & 联系
  wifiName: '',
  wifiPassword: '',
  customerWechat: '',
  webhook: '',

  // 经营设置
  douyinId: '',
  openTime: '',
  closeTime: '',

  // 开关状态
  universalBalance: true,
  invoice: true,
  byob: false,
  cancelOrder: true,

  // 须知
  orderNotice: '',
  refundNotice: ''
})

// 2. 字段配置定义
// 基本信息字段
const basicFields = [
  { label: '店铺名称', prop: 'storeName', placeholder: '请输入店铺名称' },
  { label: '所在城市', prop: 'city', placeholder: '成都市' },
  { label: '详细地址', prop: 'address', placeholder: '四川省成都市...', type: 'textarea' },
  { label: '客服电话', prop: 'phone', placeholder: '189888896888', type: 'number' }
]

// Wifi字段
const wifiFields = [
  { label: 'WIFI名称', prop: 'wifiName', placeholder: '请输入WIFI名称' },
  { label: 'WIFI密码', prop: 'wifiPassword', placeholder: 'WIFIMIMA123' },
  { label: '客服微信', prop: 'customerWechat', placeholder: '请输入客服微信号' },
  {
    label: '企业微信webhook',
    prop: 'webhook',
    placeholder: '请输入企业机器人webhook地址',
    type: 'textarea',
    helper: '用来接收下单通知、保洁通知、充值通知等'
  }
]

// 图片卡片配置
const imageSections = [
  { label: '门店顶部轮播广告图', sub: '(200*200px)', prop: 'carouselImages', max: 5 },
  { label: '门店位置指引图', sub: '(200*200px)', prop: 'guideImages', max: 3 }
]

// 开关配置
const switchFields = [
  { label: '支持全国通用余额', prop: 'universalBalance', desc: '会显示在门店首页，用户下单时会看到提示' },
  { label: '是否支持开发票', prop: 'invoice', desc: '请先联系管理员完成发票账号相关的配置再开启，否则用户会开票失败。' },
  { label: '是否支持自带酒水', prop: 'byob', desc: '会显示在门店首页，用户下单时会看到提示' },
  {
    label: '是否允许用户取消订单',
    prop: 'cancelOrder',
    desc: '关闭后，只能管理员退款，用户端没有退款订单入口。打开时，允许下单5分钟内退款'
  }
]

// 须知配置
const noticeFields = [
  { label: '下单须知', prop: 'orderNotice', placeholder: '请输入下单须知...' },
  { label: '退款说明', prop: 'refundNotice', placeholder: '请输入退款说明...' }
]

// 3. 逻辑方法
function toggleSwitch(key: string) {
  formData[key] = !formData[key]
}

function addImage(prop: string) {
  // 模拟添加图片
  uni.chooseImage({
    count: 1,
    success: (res) => {
      formData[prop].push(res.tempFilePaths[0])
    }
  })
}

function removeImage(prop: string, index: number) {
  formData[prop].splice(index, 1)
}

function handleCancel() {
  uni.navigateBack()
}

async function handleConfirm() {
  // 0. 获取原始数据 (用于回填那些本页面不修改但必填的字段)
  const originalStore = uni.getStorageSync('TEMP_EDIT_STORE') as StoreDetailResponse || {}

  // 1. 表单校验 (根据数据库 [v] 必填项进行校验)
  if (!formData.storeName) {
    uni.showToast({ title: '请输入店铺名称', icon: 'none' })
    return
  }
  if (formData.storeListImages.length === 0) {
    uni.showToast({ title: '请上传门店列表图', icon: 'none' })
    return
  }
  if (!formData.city) {
    uni.showToast({ title: '请输入所在城市', icon: 'none' })
    return
  }
  if (!formData.address) {
    uni.showToast({ title: '请输入详细地址', icon: 'none' })
    return
  }
  if (!formData.openTime || !formData.closeTime) {
    uni.showToast({ title: '请完善营业时间', icon: 'none' })
    return
  }

  // 2. 构造参数
  // 注意：province, district, longitude, latitude, tag, state, expireTime 是必填的
  // 如果当前表单没有编辑这些值，必须使用 originalStore 中的旧值
  const params: StoreEditParams = {
    id: formData.id,

    // --- 必填项 [v] ---
    name: formData.storeName,
    bannerUri: formData.storeListImages[0], // 必填：列表图

    // 地址相关 (本页面只编辑了 city 和 address)
    // 如果 originalStore 也没有 province/district，需要给个默认空字符串防止报错，或者业务上要求必须有
    province: formData.province || originalStore.province || '',
    city: formData.city,
    district: originalStore.district || '', // 必填：本页面未编辑，取原值
    address: formData.address,

    // 经纬度 (本页面不可编辑，取原值)
    longitude: originalStore.longitude || 0,
    latitude: originalStore.latitude || 0,

    // 营业时间
    businessHoursStart: formData.openTime,
    businessHoursStop: formData.closeTime,

    // 标签 (本页面未编辑，取原值)
    tag: originalStore.tag || [],

    // 状态与过期时间 (本页面未编辑，取原值)
    state: originalStore.state !== undefined ? originalStore.state : 1,
    expireTime: originalStore.expireTime || '',

    // --- 选填项 ---
    bannerAdvUri: formData.carouselImages,
    wifiSid: formData.wifiName,
    wifiPwd: formData.wifiPassword,
    customerServiceWechat: formData.customerWechat,
    wechatHook: formData.webhook,
    douyinStoreId: formData.douyinId,
    locationGuidanceUri: formData.guideImages.length > 0 ? formData.guideImages[0] : '',

    // 开关 (Boolean)
    generalBalanceSupport: formData.universalBalance,
    invoiceSupport: formData.invoice,
    selfDrinksSupport: formData.byob,
    cancelOrderSupport: formData.cancelOrder,

    // 文本
    orderingInstructions: formData.orderNotice,
    refundInstructions: formData.refundNotice
  }

  try {
    console.log('提交参数:', params)
    const res = await updateStoreInfo(params)

    // 判断逻辑根据你的 request 封装调整，通常 res 为 true 或 code===0
    if (res) {
      uni.showToast({ title: '保存成功', icon: 'success' })
      uni.setStorageSync('TEMP_UPDATE_FLAG', true)
      setTimeout(() => {
        uni.navigateBack()
      }, 1500)
    } else {
      uni.showToast({ title: '保存失败', icon: 'none' })
    }
  } catch (error) {
    console.error('更新失败:', error)
    uni.showToast({ title: '网络错误', icon: 'none' })
  }
}
// === 核心逻辑：加载数据回显 ===
onLoad(() => {
  // 从缓存读取上一页存入的门店对象
  const storeData = uni.getStorageSync('TEMP_EDIT_STORE') as StoreDetailResponse

  if (storeData) {
    console.log('接收到编辑数据:', storeData)

    // 1. 基础字段映射 (Backend -> Frontend)
    formData.id = storeData.id
    formData.storeName = storeData.name
    // 拼接城市信息：如果有省市区，可以拼一下，或者只显示city
    formData.city = storeData.city || storeData.province || ''
    formData.province = storeData.province
    formData.address = storeData.address
    // formData.phone = storeData.phone; // 接口暂无电话字段

    // 2. Wifi与联系
    formData.wifiName = storeData.wifiSid
    formData.wifiPassword = storeData.wifiPwd
    formData.customerWechat = storeData.customerServiceWechat
    formData.webhook = storeData.wechatHook

    // 3. 经营信息
    formData.douyinId = storeData.douyinStoreId
    // formData.openTime = storeData.businessHoursStart;
    formData.openTime = formatTime(storeData.businessHoursStart)
    // formData.closeTime = storeData.businessHoursStop;
    formData.closeTime = formatTime(storeData.businessHoursStop)

    // 4. 开关 (直接映射 boolean)
    formData.universalBalance = storeData.generalBalanceSupport
    formData.invoice = storeData.invoiceSupport
    formData.byob = storeData.selfDrinksSupport
    formData.cancelOrder = storeData.cancelOrderSupport

    // 5. 须知
    formData.orderNotice = storeData.orderingInstructions
    formData.refundNotice = storeData.refundInstructions

    // 6. 图片处理 (字符串 -> 数组)
    // 列表图 (bannerUri 是字符串)
    formData.storeListImages = storeData.bannerUri ? [storeData.bannerUri] : [DEFAULT_IMG]

    // 轮播图 (bannerAdvUri 是字符串数组)
    if (storeData.bannerAdvUri && storeData.bannerAdvUri.length > 0) {
      formData.carouselImages = storeData.bannerAdvUri
    } else {
      formData.carouselImages = [DEFAULT_IMG]
    }
    // 指引图 (locationGuidanceUri 是字符串)
    formData.guideImages = storeData.locationGuidanceUri ? [storeData.locationGuidanceUri] : [DEFAULT_IMG]
  }
})
</script>

<template>
  <Navbar title="信息修改" :back="true" />
  <view class="page-wrapper">
    <view class="content">
<view class="section-header">
        <view class="highlighter" />
        <text class="title-text">基本信息</text>
      </view>

      <view class="card">
        <view class="label-row">门店列表图</view>
        <view class="image-uploader">
          <view v-for="(img, index) in formData.storeListImages" :key="index" class="img-item">
            <image :src="img" mode="aspectFill" />
            <view class="delete-btn" @click="removeImage('storeListImages', index)">×</view>
          </view>
          <view v-if="formData.storeListImages.length < 1" class="add-btn"
                @click="addImage('storeListImages')">
            <view class="placeholder-icon">
              <view class="icon-img" />
              <text>添加照片</text>
            </view>
          </view>
        </view>
      </view>

      <view class="card">
        <view v-for="(item, index) in basicFields" :key="index" class="form-group">
          <view class="label-row">{{ item.label }}</view>
          <view class="input-box">
						<textarea v-if="item.type === 'textarea'" v-model="formData[item.prop]" auto-height
                      class="multi-line-input" :placeholder="item.placeholder" placeholder-class="input-placeholder"
                      maxlength="-1" />
            <input v-else v-model="formData[item.prop]" :type="item.type || 'text'"
                   :placeholder="item.placeholder" placeholder-class="input-placeholder">
          </view>
        </view>
      </view>

      <view class="card">
        <view v-for="(item, index) in wifiFields" :key="index" class="form-group">
          <view class="label-row">{{ item.label }}</view>
          <view class="input-box">
						<textarea v-if="item.type === 'textarea'" v-model="formData[item.prop]" auto-height
                      class="multi-line-input" :placeholder="item.placeholder"
                      placeholder-class="input-placeholder" />
            <input v-else v-model="formData[item.prop]" type="text" :placeholder="item.placeholder"
                   placeholder-class="input-placeholder">
          </view>
          <view v-if="item.helper" class="helper-text">{{ item.helper }}</view>
        </view>
      </view>

      <view v-for="(section, sIndex) in imageSections" :key="sIndex" class="card">
        <view class="label-row">
{{ section.label }}
          <text class="sub-label">{{ section.sub }}</text>
        </view>
        <view class="image-uploader">
          <view v-for="(img, iIndex) in formData[section.prop]" :key="iIndex" class="img-item">
            <image :src="img" mode="aspectFill" />
            <view class="delete-btn" @click="removeImage(section.prop, iIndex)">×</view>
          </view>
          <view v-if="formData[section.prop].length < section.max" class="add-btn"
                @click="addImage(section.prop)">
            <view class="placeholder-icon">
              <view class="icon-img" />
              <text>添加照片</text>
            </view>
          </view>
        </view>
      </view>

      <view class="section-header" style="margin-top: 10px;">
        <view class="highlighter" />
        <text class="title-text">经营设置</text>
      </view>

      <view class="card">
        <view class="form-group">
          <view class="label-row">抖音平台门店ID</view>
          <view class="input-box">
            <input v-model="formData.douyinId" type="text" placeholder="请输入门店ID"
                   placeholder-class="input-placeholder">
          </view>
          <view class="helper-text">需要正确绑定抖音平台门店ID，否则无法核销抖音团购券</view>
        </view>

        <view class="form-group">
          <view class="label-row">营业时间</view>
          <view class="flex-row">
            <view class="input-box flex-1">
              <picker mode="time" :value="formData.openTime" @change="(e) => formData.openTime = e.detail.value">
                <view v-if="formData.openTime" style="font-size: 14px;">{{ formData.openTime }}</view>
                <view v-else class="input-placeholder">开始时间</view>
              </picker>
            </view>
            <view style="width: 10px; text-align: center;">-</view>
            <view class="input-box flex-1">
              <picker mode="time" :value="formData.closeTime" @change="(e) => formData.closeTime = e.detail.value">
                <view v-if="formData.closeTime" style="font-size: 14px;">{{ formData.closeTime }}</view>
                <view v-else class="input-placeholder">结束时间</view>
              </picker>
            </view>
          </view>
          <view class="helper-text">会显示在门店首页，用户下单时会看到提示</view>
        </view>
      </view>

      <view class="card">
        <view v-for="(item, index) in switchFields" :key="index" class="switch-box"
              :class="{ 'mb-16': index !== switchFields.length - 1 }">
          <view class="switch-row-main">
            <view class="label-row switch-label">{{ item.label }}</view>
            <view class="custom-switch" :class="{ active: formData[item.prop] }"
                  @click="toggleSwitch(item.prop)">
              <view class="slider" />
            </view>
          </view>
          <view v-if="item.desc" class="helper-text">{{ item.desc }}</view>
        </view>
      </view>

      <view class="card">
        <view v-for="(item, index) in noticeFields" :key="index" class="form-group">
          <view class="label-row">{{ item.label }}</view>
          <view class="input-box">
						<textarea v-model="formData[item.prop]" class="multi-line-input" auto-height
                      :placeholder="item.placeholder" placeholder-class="input-placeholder" />
          </view>
        </view>
      </view>

      <view class="footer-btns">
        <view class="btn cancel-btn" @click="handleCancel">取消</view>
        <view class="btn confirm-btn" @click="handleConfirm">确定</view>
      </view>
</view>
  </view>
</template>

<style lang="scss">
page {
  background: rgba(245, 245, 245, 1);
}
</style>

<style lang="scss" scoped>
// 1. 定义颜色变量
$text-color-main: rgba(56, 56, 56, 1);
$text-color-light: rgba(0, 0, 0, 0.4);
$text-color-dark: rgba(0, 0, 0, 1);
$bg-white: rgba(255, 255, 255, 1);
$bg-grey: rgba(245, 245, 245, 1);

.yellowBg {
  height: 20px;
  background: #FDF100;
}

.page-wrapper {
  background-color: transparent;
  box-sizing: border-box;
  padding: 12px;
  padding-bottom: calc(env(safe-area-inset-bottom) + 12px);
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;

  .content {
    // margin-top: -30px;
  }
}

// 2. 标题样式
.section-header {
  position: relative;
  height: 28px;
  width: 100px;
  margin-bottom: 12px;
  margin-left: 4px;

  .title-text {
    position: relative;
    z-index: 2;
    font-size: 24px;
    font-weight: 700;
    color: $text-color-main;
    line-height: 28px;
  }

  .highlighter {
    position: absolute;
    bottom: 0;
    left: 0;
    width: 96px;
    height: 14px;
    opacity: 1;
    border-radius: 20px;
    background: linear-gradient(93.18deg, rgba(255, 210, 218, 0) 0%, rgba(252, 240, 129, 1) 50%, rgba(255, 235, 59, 1) 100%);
    z-index: 1;
  }
}

// 3. 通用卡片
.card {
  background: $bg-white;
  border-radius: 8px;
  padding: 10px 16px;
  margin-bottom: 12px;
  box-sizing: border-box;
}

// 4. 表单样式
.form-group {
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }
}

.label-row {
  margin-left: 10px;
  font-size: 14px;
  font-weight: 700;
  color: $text-color-main;
  height: 21px;
  line-height: 21px;
  margin-bottom: 6px;

  .sub-label {
    font-weight: 400;
    color: $text-color-light;
    font-size: 12px;
    margin-left: 4px;
  }
}

.helper-text {
  margin-left: 10px;
  margin-top: 6px;
  font-size: 10px;
  font-weight: 400;
  color: $text-color-light;
  line-height: 1.4;
}

// 输入框统一样式
.input-box {
  width: 100%;
  opacity: 1;
  border-radius: 8px;
  background: $bg-grey;
  padding: 9px 10px; // 核心内边距
  box-sizing: border-box;
  display: flex;
  align-items: center;

  input {
    width: 100%;
    font-size: 14px;
    color: $text-color-dark;
    height: 21px;
    line-height: 21px;
  }

  .multi-line-input {
    width: 100%;
    font-size: 14px;
    color: $text-color-dark;
    line-height: 21px;
    min-height: 21px;
    max-height: 105px;
  }
}

::v-deep .input-placeholder {
  font-size: 14px;
  font-weight: 400;
  color: $text-color-light;
}

.flex-row {
  display: flex;
  align-items: center;

  .flex-1 {
    flex: 1;
  }
}

// 5. 开关部分样式 (重点修改)
.switch-box {
  width: 100%;
  min-height: 47px; // UI要求高度
  background: $bg-grey; // 灰色背景
  border-radius: 8px; // 统圆角
  padding: 9px 10px; // 与输入框一致的内边距
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center; // 垂直居中内容

  &.mb-16 {
    margin-bottom: 16px; // 列表间距
  }

  .switch-row-main {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 21px; // 保持标题和开关高度对其

    .switch-label {
      margin-bottom: 0; // 去掉label-row默认的margin
    }
  }

  // 自定义开关
  .custom-switch {
    width: 44px;
    height: 21px;
    background: rgba(220, 220, 220, 1);
    border-radius: 54px;
    position: relative;
    transition: background 0.3s;
    padding: 2px;
    box-sizing: border-box;

    .slider {
      width: 26px;
      height: 17px;
      background: #FFFFFF;
      border-radius: 54px;
      position: absolute;
      left: 2px;
      top: 2px;
      transition: left 0.3s;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
    }

    &.active {
      background: rgba(67, 207, 124, 1);

      .slider {
        left: calc(100% - 26px - 2px);
      }
    }
  }
}

// 6. 图片上传样式
.image-uploader {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;

  .img-item {
    position: relative;
    width: 85.35px;
    height: 85.35px;

    image {
      width: 100%;
      height: 100%;
      border-radius: 8px;
    }

    .delete-btn {
      position: absolute;
      top: 0;
      right: 0;
      width: 12.08px;
      height: 11.28px;
      background: rgba(224, 224, 224, 1);
      border-radius: 0px 8px 0px 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 10px;
      z-index: 2;
    }
  }

  .add-btn {
    width: 85.35px;
    height: 85.35px;
    background: rgba(245, 245, 245, 1);
    border-radius: 8px;
    border: 1px dashed rgba(191, 191, 191, 1);
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;

    .placeholder-icon {
      display: flex;
      flex-direction: column;
      align-items: center;

      .icon-img {
        width: 24px;
        height: 24px;
        background: url('https://img.js.design/assets/img/68fad1f9ba276a0e8a4ee7c5.png#a81c476ec4ea0773f6d38c889fa73e9c') center no-repeat;
        background-size: contain;
        margin-bottom: 4px;
        border-radius: 4px;
        background-color: transparent;
      }

      text {
        font-size: 10px;
        color: $text-color-light;
      }
    }
  }
}

// 7. 底部按钮
.footer-btns {
  margin-top: 18px;
  display: flex;
  justify-content: space-between;
  padding: 0 50px;

  .btn {
    width: 100px;
    height: 43px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    font-weight: 500;
    color: $text-color-main;

    &.cancel-btn {
      background: linear-gradient(90deg, rgba(232, 232, 232, 1) 0%, rgba(212, 212, 212, 1) 100%);
    }

    &.confirm-btn {
      background: linear-gradient(90deg, rgba(255, 242, 128, 1) 0%, rgba(255, 230, 0, 1) 100%);
    }
  }
}
</style>