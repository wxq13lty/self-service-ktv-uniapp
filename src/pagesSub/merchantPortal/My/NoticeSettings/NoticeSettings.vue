<script setup lang="ts">
import type { UpdateNotifyParams } from '@/api/types/store'
import { onLoad } from '@dcloudio/uni-app'
import { reactive, ref } from 'vue'
// 假设你已经定义好了 API 和 类型，如果没有请参考下文补充
import { updateStoreNotify } from '@/api/store'
import Navbar from '@/components/navbar/navbar.vue'

const currentTab = ref(0)
const noticeContent = ref('') // 富文本内容
const singleImageUrl = ref('') // 单图路径
const currentStoreId = ref<number>(0) // 存储从路由接收的 storeId

// ... 编辑器相关变量 (formats, editorCtx) 保持不变 ...
const formats = reactive<any>({})
let editorCtx: any = null

// === 1. 接收路由参数 ===
onLoad((options) => {
  if (options && options.storeId) {
    currentStoreId.value = Number(options.storeId)
    console.log('当前操作的门店ID:', currentStoreId.value)

    // 可以在这里调用获取详情接口，回显当前的公告内容
    // fetchNoticeDetail(currentStoreId.value);
  } else {
    uni.showToast({ title: '参数丢失', icon: 'none' })
    setTimeout(() => uni.navigateBack(), 1500)
  }
})

// 1. 初始化
function onEditorReady() {
  uni.createSelectorQuery().select('#editor').context((res) => {
    editorCtx = res.context
    // 如果有初始内容，回显：
    // editorCtx.setContents({ html: '<p>初始内容...</p>' })
  }).exec()
}
const onStatusChange = (e: any) => Object.assign(formats, e.detail)
const onEditorInput = (e: any) => noticeContent.value = e.detail.html
const format = (name: string, value: any = null) => editorCtx?.format(name, value)
const insertDivider = () => editorCtx?.insertDivider()
const undo = () => editorCtx?.undo()
const redo = () => editorCtx?.redo()
const clear = () => editorCtx?.removeFormat()

// 插入图片到富文本
function insertImage() {
  uni.chooseImage({
    count: 1,
    success: (res) => {
      editorCtx?.insertImage({
        src: res.tempFilePaths[0],
        alt: '图像',
        success() {
          console.log('insert image success')
        }
      })
    }
  })
}

// 单图上传
function handleUploadImage() {
  uni.chooseImage({
    count: 1,
    success: (res) => {
      // 同样，实际应先上传到服务器
      singleImageUrl.value = res.tempFilePaths[0]
    }
  })
}

// === 2. 保存逻辑 ===
async function handleSave() {
  if (!currentStoreId.value) {
    uni.showToast({ title: '门店ID不存在', icon: 'none' })
    return
  }

  // 根据当前 Tab 决定参数
  // Tab 0: 图文 (notifyType = 1)
  // Tab 1: 单图 (notifyType = 2)
  const type = currentTab.value === 0 ? 1 : 2
  const content = currentTab.value === 0 ? noticeContent.value : singleImageUrl.value

  if (!content) {
    uni.showToast({ title: '请填写公告内容或上传图片', icon: 'none' })
    return
  }

  // 构造请求参数
  const params: UpdateNotifyParams = {
    storeId: currentStoreId.value,
    notifyType: type,
    notify: content
  }

  try {
    console.log('提交参数:', params)

    // 调用 API (假设你封装了 updateStoreNotify)
    const res = await updateStoreNotify(params)

    if (res) { // 根据实际响应结构判断
      uni.showToast({ title: '保存成功', icon: 'success' })
      setTimeout(() => uni.navigateBack(), 1500)
    }
  } catch (error) {
    console.error(error)
    uni.showToast({ title: '保存失败', icon: 'none' })
  }
}
</script>

<template>
  <Navbar title="公告设置" :back="true" />
  <view class="yellowBg" />

  <view class="page-wrapper">
    <view class="content">
      <view class="header-section">
        <view class="tab-container">
          <view class="tab-item" :class="{ active: currentTab === 0 }" @click="currentTab = 0">
            图文公告
          </view>
          <view class="tab-item" :class="{ active: currentTab === 1 }" @click="currentTab = 1">
            单图公告
          </view>
        </view>
      </view>

      <view class="form-content">
<view v-if="currentTab === 0" class="rich-text-container">
          <scroll-view scroll-x class="toolbar" :show-scrollbar="false">
            <view class="toolbar-inner">
              <view class="tool-item" :class="{ active: formats.bold }" @click="format('bold')">
                <text class="label bold">B</text>
              </view>
              <view class="tool-item" :class="{ active: formats.italic }" @click="format('italic')">
                <text class="label italic">I</text>
              </view>
              <view class="tool-item" :class="{ active: formats.underline }" @click="format('underline')">
                <text class="label underline">U</text>
              </view>
              <view class="tool-item" :class="{ active: formats.strike }" @click="format('strike')">
                <text class="label strike">S</text>
              </view>

              <view class="divider" />

              <view class="tool-item" :class="{ active: formats.header === 1 }"
                    @click="format('header', 1)">
                <text class="label">H1</text>
              </view>
              <view class="tool-item" :class="{ active: formats.header === 2 }"
                    @click="format('header', 2)">
                <text class="label">H2</text>
              </view>

              <view class="divider" />

              <view class="tool-item" :class="{ active: formats.align === 'left' }"
                    @click="format('align', 'left')">
                <text class="label">左</text>
              </view>
              <view class="tool-item" :class="{ active: formats.align === 'center' }"
                    @click="format('align', 'center')">
                <text class="label">中</text>
              </view>
              <view class="tool-item" :class="{ active: formats.align === 'right' }"
                    @click="format('align', 'right')">
                <text class="label">右</text>
              </view>

              <view class="divider" />

              <view class="tool-item" @click="format('list', 'ordered')">
                <text class="label">序</text>
              </view>
              <view class="tool-item" @click="format('list', 'bullet')">
                <text class="label">点</text>
              </view>

              <view class="divider" />

              <view class="tool-item" @click="insertImage">
                <text class="label">图</text>
              </view>
              <view class="tool-item" @click="insertDivider">
                <text class="label">——</text>
              </view>

              <view class="divider" />

              <view class="tool-item" @click="undo">
                <text class="label">撤</text>
              </view>
              <view class="tool-item" @click="redo">
                <text class="label">重</text>
              </view>
              <view class="tool-item" @click="clear">
                <text class="label">清</text>
              </view>
            </view>
          </scroll-view>

          <editor id="editor" class="ql-container" placeholder="开始输入..." show-img-size show-img-toolbar
                  show-img-resize @ready="onEditorReady" @statuschange="onStatusChange" @input="onEditorInput" />
        </view>

        <view v-if="currentTab === 1" class="single-image-upload" @click="handleUploadImage">
          <image v-if="singleImageUrl" :src="singleImageUrl" mode="aspectFill" class="uploaded-img" />
          <view v-else class="upload-placeholder">
            <image
                src="https://img.js.design/assets/img/68ff06643f22157da67316b4.png#10360c9e9f2fdf124e0cb886d629af5d"
                class="camera-icon" mode="aspectFit" />
            <text class="tip-text">图片大小推荐600*900</text>
          </view>
        </view>

        <view class="save-btn" @click="handleSave">
          保存设置
        </view>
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
// 变量
$primary-yellow: #FDF100;
$text-black: #333333;
$text-gray: #999999;

.yellowBg {
  height: 44px;
  background: $primary-yellow;
}

.page-wrapper {
  background-color: transparent;
  box-sizing: border-box;
  padding: 12px;
  padding-bottom: calc(env(safe-area-inset-bottom) + 50px);
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;

  .content {
    margin-top: -30px; // 上浮覆盖黄色背景
  }
}

// 1. 头部 Tab (与 automation.vue header-section 保持一致)
.header-section {
  display: flex;
  justify-content: center;
  margin-bottom: 12px;
  height: 36px;

  .tab-container {
    display: flex;
    align-items: center;
    height: 36px;
    background: rgba(255, 253, 240, 1);
    border: 1px solid $primary-yellow;
    border-radius: 64px;
    padding: 3px;
    box-sizing: border-box;
    width: 100%;

    .tab-item {
      flex: 1;
      height: 28px;
      line-height: 28px;
      text-align: center;
      border-radius: 64px;
      font-size: 14px;
      font-weight: 500;
      color: rgba(0, 0, 0, 1);
      transition: all 0.3s;

      &.active {
        background: $primary-yellow;
        font-weight: 700;
      }
    }
  }
}

// 2. 富文本编辑器容器
.rich-text-container {
  background: #FFFFFF;
  border-radius: 8px;
  min-height: 400px;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  // 工具栏
  .toolbar {
    height: 44px;
    background: #FAFAFA;
    border-bottom: 1px solid #E5E5E5;

    .toolbar-inner {
      display: flex;
      align-items: center;
      height: 100%;
      padding: 0 10px;
      white-space: nowrap; // 必须，防止换行
    }

    .tool-item {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      margin-right: 5px;
      border-radius: 4px;

      &.active {
        background: #E0E0E0;

        .label {
          color: #000;
          font-weight: bold;
        }
      }

      .label {
        font-size: 14px;
        color: #333;

        &.bold {
          font-weight: bold;
        }

        &.italic {
          font-style: italic;
          font-family: serif;
        }

        &.underline {
          text-decoration: underline;
        }

        &.strike {
          text-decoration: line-through;
        }
      }
    }

    .divider {
      width: 1px;
      height: 20px;
      background: #CCC;
      margin: 0 10px;
      display: inline-block;
      vertical-align: middle;
    }
  }

  // 编辑区域
  .ql-container {
    flex: 1;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    padding: 15px;
    font-size: 14px;
    line-height: 1.6;
    min-height: 300px; // 保证可视区域
  }
}

// 3. 单图上传卡片 (按要求修改)
.single-image-upload {
  height: 142px;
  opacity: 1;
  border-radius: 8px;
  background: rgba(255, 255, 255, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;

  .upload-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    .camera-icon {
      width: 33px;
      height: 33px;
      margin-bottom: 10px;
    }

    .tip-text {
      font-size: 12px;
      font-weight: 400;
      color: rgba(153, 153, 153, 1);
    }
  }

  .uploaded-img {
    width: 100%;
    height: 100%;
  }
}

// 4. 底部保存按钮 (上边距 140px)
.save-btn {
  margin-top: 140px;
  width: 100%;
  height: 44px;
  line-height: 44px;
  text-align: center;
  background: linear-gradient(90deg, rgba(255, 242, 128, 1) 0%, rgba(255, 230, 0, 1) 100%);
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  color: #333;
}
</style>