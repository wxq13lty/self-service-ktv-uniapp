<script setup lang="ts">
import type { StoreDetailResponse } from '@/api/store'
import type { MerchantStoreDetailResponse, RoomClassificationForm, RoomClassificationQuery, RoomType, StoreRoomQuery } from '@/api/types/store'
import { computed, onMounted, ref } from 'vue'
import { getStoreBusinessSituation, getStoreList, queryRoomClassificationList, queryStoreRoomList } from '@/api/store'
import Navbar from '@/components/navbar/navbar.vue'
import RoomCard from '@/components/RoomCard/RoomCard.vue'
import TabbarMerchant from '@/components/TabbamBerchant/tabbarMerchant.vue'
import { useAppStore } from '@/stores/app'
import { formatDate } from '@/utils/initTimer'

const appStore = useAppStore()
// --- 核心状态 ---
const storeList = ref<StoreDetailResponse[]>([]) // 所有门店列表
const currentStore = ref<StoreDetailResponse>() // 当前选中的门店 (单体对象)
const showStoreSelector = ref(false) // 控制切换门店弹窗显示
const isStoreLoading = ref(true) // 门店卡片加载状态

// --- 数据统计 ---

/**
 * 跳转到统计数据页面
 */
function goStatisticalData() {
  uni.navigateTo({
    url: '/pagesSub/merchantPortal/statisticalData/statisticalData'
  })
}

// --- 提示弹窗逻辑 ---
const showHelpPopup = ref(false)
const currentHelpContent = ref('')

const helpContents = {
  orderCount: '订单数量：统计当前门店的总订单数，包括已完成和进行中的订单',
  consuming: '消费中：显示当前正在使用的房间数量',
  totalIncome: '总收入：统计当前门店的历史总收入金额（元）'
}

/**
 * 显示帮助提示弹窗
 * @param type - 帮助内容类型：orderCount(订单数量) / consuming(消费中) / totalIncome(总收入)
 */
function showHelp(type: 'orderCount' | 'consuming' | 'totalIncome') {
  currentHelpContent.value = helpContents[type]
  showHelpPopup.value = true
}

/**
 * 关闭帮助提示弹窗
 */
function closeHelpPopup() {
  showHelpPopup.value = false
  currentHelpContent.value = ''
}

// 消费中房间数量（state='0'表示使用中）
const consumingCount = ref(0)

/**
 * 当前日期，使用 computed 缓存避免每次渲染重新计算
 */
const currentDate = computed(() => formatDate(new Date()))

// 门店经营数据
const businessData = ref<MerchantStoreDetailResponse>()
const countData = computed(() => [
  { label: '订单数量', value: businessData.value?.totalOrderNum || 0 },
  { label: '消费中', value: consumingCount.value },
  { label: '总收入 (元)', value: businessData.value?.totalAmount || 0 }
])

// --- 场地 Tab 数据 ---
const venueTabs = ref<RoomClassificationForm[]>([])
const currentVenueTab = ref()
const roomList = ref<RoomType[]>([])
const isLoading = ref(false)

// --- 场地打扫弹窗逻辑 ---
const showCleanPopup = ref(false)
const currentRoom = ref(null)
const controlBtns = ['开门开灯', '开电源', '关门关电']
const currentControlIdx = ref(0)
const uploadedImage = ref('')

/**
 * 打开场地打扫弹窗
 * @param item - 当前房间数据
 */
function openCleanPopup(item: any) {
  currentRoom.value = item
  showCleanPopup.value = true
}

/**
 * 关闭场地打扫弹窗，重置状态
 */
function closeCleanPopup() {
  showCleanPopup.value = false
  uploadedImage.value = ''
  currentControlIdx.value = 0
}

/**
 * 选择控制按钮
 * @param idx - 按钮索引：0(开门开灯) / 1(开电源) / 2(关门关电)
 */
function handleControl(idx: number) {
  currentControlIdx.value = idx
}

/**
 * 选择并上传打扫完成照片
 */
function handleUploadImage() {
  uni.chooseImage({
    count: 1,
    success: (res) => {
      uploadedImage.value = res.tempFilePaths[0] || ''
    }
  })
}

/**
 * 删除已上传的照片
 */
function deleteImage() {
  uploadedImage.value = ''
}

/**
 * 提交打扫完成
 * TODO: 需要对接后端API实现实际的清洁完成提交逻辑
 */
function submitClean() {
  closeCleanPopup()
}

// --- 切换门店逻辑 ---

/**
 * 打开门店选择弹窗
 */
function openStoreSelector() {
  showStoreSelector.value = true
}

/**
 * 切换当前门店，并重新加载该门店的相关数据
 * @param store - 要切换到的门店信息
 */
function handleSwitchStore(store: StoreDetailResponse) {
  appStore.setMerchantStoreId(store.id)
  currentStore.value = store
  showStoreSelector.value = false
  uni.showToast({ title: `已切换至：${store.name}`, icon: 'none' })
  // 重新获取门店相关数据
  fetchRoomTypeList()
  fetchStoreRoomList()
  fetchBusinessData()
  fetchConsumingCount()
}

// --- 数据获取方法 ---

/**
 * 获取门店列表
 * 加载当前用户的所有门店，默认选中第一个
 */
async function fetchStoreList() {
  isStoreLoading.value = true
  try {
    const res = await getStoreList()
    storeList.value = res.data || []

    // 默认选中第一个门店
    if (storeList.value.length > 0) {
      currentStore.value = storeList.value[0]
      appStore.setMerchantStoreId(currentStore.value?.id || null)
    }
  } catch (e) {
    console.error(e)
    uni.showToast({ title: '加载门店信息失败', icon: 'none' })
  } finally {
    isStoreLoading.value = false
  }
}

/**
 * 获取场地类别列表
 * 查询当前门店的所有房间分类，并在开头添加"全部"选项
 */
async function fetchRoomTypeList() {
  const params: RoomClassificationQuery = { storeId: appStore.merchantStoreId!, roomType: 'KTV' }
  const res = await queryRoomClassificationList(params)
  const data = res.data || []
  data.unshift({
    storeId: appStore.merchantStoreId!,
    name: '全部',
    state: 1
  })
  venueTabs.value = data
}

/**
 * 切换场地类别标签
 * @param item - 选中的场地类别
 */
function handleTabChange(item: RoomClassificationForm) {
  currentVenueTab.value = item.id!
  fetchStoreRoomList()
}

/**
 * 获取场地列表
 * 根据当前选中的门店和场地类别查询房间列表
 * @param showLoading - 是否显示加载状态，默认为true
 */
async function fetchStoreRoomList(showLoading = true) {
  if (showLoading) {
    isLoading.value = true
  }
  try {
    const params: StoreRoomQuery = {
      classification: currentVenueTab.value,
      storeId: appStore.merchantStoreId!,
      page: 1,
      pageSize: 99
    }
    const res = await queryStoreRoomList(params)
    console.log('场地列表', res.data?.list)
    roomList.value = res.data?.list || []
  } catch (error) {
    console.error('获取场地列表失败:', error)
    uni.showToast({
      title: '获取场地列表失败',
      icon: 'none'
    })
  } finally {
    isLoading.value = false
  }
}

/**
 * 获取门店经营数据
 * 查询当前门店的订单数量、总收入等经营统计数据
 */
async function fetchBusinessData() {
  if (!appStore.merchantStoreId) return
  
  try {
    const res = await getStoreBusinessSituation({ storeId: appStore.merchantStoreId })
    businessData.value = res.data
    console.log('门店经营数据', res.data)
  } catch (error) {
    console.error('获取经营数据失败:', error)
  }
}

/**
 * 统计消费中房间数量
 * 查询所有房间，筛选 state='0'（使用中）的房间进行统计
 */
async function fetchConsumingCount() {
  if (!appStore.merchantStoreId) return
  
  try {
    const params: StoreRoomQuery = {
      storeId: appStore.merchantStoreId,
      page: 1,
      pageSize: 999 // 获取所有房间
    }
    const res = await queryStoreRoomList(params)
    // 筛选 state=0 的房间（使用中）
    const consumingRooms = res.data?.list?.filter(room => room.state === '0') || []
    consumingCount.value = consumingRooms.length
    console.log('消费中房间数量:', consumingCount.value)
  } catch (error) {
    console.error('统计消费中数量失败:', error)
  }
}

onMounted(async () => {
  await fetchStoreList()
  fetchRoomTypeList()
  fetchStoreRoomList()
  fetchBusinessData() // 获取经营数据
  fetchConsumingCount() // 统计消费中数量
})
</script>

<template>
  <view>
    <Navbar title=" " :back="true" />
    <view class="yellowBg" />
    <view class="page-wrapper">
      <view class="content">
        <!-- 门店卡片：加载中显示骨架屏 -->
        <view v-if="isStoreLoading" class="shopCard skeleton">
          <view class="skeleton-header">
            <view class="skeleton-icon" />
            <view class="skeleton-name" />
            <view class="skeleton-btn" />
          </view>
          <view class="skeleton-info" />
          <view class="skeleton-stats">
            <view class="skeleton-stat-item" />
            <view class="skeleton-stat-item" />
            <view class="skeleton-stat-item" />
          </view>
          <view class="skeleton-footer" />
        </view>
        <!-- 门店卡片：有数据时显示 -->
        <view v-else-if="currentStore" class="shopCard">
          <view class="shoHeade">
            <image class="shoIcon" src="@/static/image/my/merchantPortalicon.png" />

            <view class="shop-name">
              {{ currentStore.name }}
            </view>

            <view class="change-shop" @click="openStoreSelector">
              <text>切换门店</text>
            </view>
          </view>

          <view class="shop-info">
            <view class="shop-id">
              ID.{{ currentStore.id }}
            </view>
            <view class="shop-pexpiry-date">
              <image src="@/static/image/merchantPortal/time.png" />
              <text>到期{{ formatDate(currentStore.expireTime) }}</text>
            </view>
            <view class="shop-state">
              <text>{{ currentStore.state ? '开业' : '筹备中' }}</text>
            </view>
          </view>

          <view class="shop-count">
            <view v-for="(item, index) in countData" :key="index" class="count-item"
              :class="{ 'no-border': index === countData.length - 1 }">
              <text class="num">{{ item.value }}</text>
              <view class="label-row">
                <text class="label">{{ item.label }}</text>
                <image class="help-icon"
                  src="https://img.js.design/assets/img/68f9d65537bf0cc7b9a0dfa8.png#48ac2aa871c1b3a3c005a6a6ceca2a78"
                  mode="aspectFit" 
                  @click="showHelp(index === 0 ? 'orderCount' : index === 1 ? 'consuming' : 'totalIncome')" />
              </view>
            </view>
          </view>

          <view class="shop-buttom">
            <text class="shop-time">{{ currentDate }}</text>
            <text class="moreData" @click="goStatisticalData">更多数据 ›</text>
          </view>
        </view>
        <!-- 门店卡片：加载完成且无数据时显示空状态 -->
        <view v-else-if="!isStoreLoading" class="shopCard empty">
          <view class="empty-content">
            <image class="empty-icon" src="@/static/image/my/merchantPortalicon.png" />
            <text class="empty-text">暂无门店数据</text>
          </view>
        </view>
        <view class="venue-list">
          <view class="list-heade">
            <view class="heade-left">
              场地列表
            </view>
            <image class="heade-right" :class="{ spinning: isLoading }"
              src="https://img.js.design/assets/img/68f9d7f3b5e8b987e5b68489.png#90bcdfc7c2c043b62373e57ea9342f28"
              @click="fetchStoreRoomList()" />
          </view>
          <scroll-view :scroll-x="true" class="list-tab-scroll" :show-scrollbar="false">
            <view class="list-tab">
              <view v-for="item in venueTabs" :key="item.id" class="tab-item" @click="handleTabChange(item)">
                <text class="tab-text" :class="{ active: currentVenueTab === item.id }">
                  {{ item.name }}
                </text>
                <view v-if="currentVenueTab === item.id" class="tab-line" />
              </view>
            </view>
          </scroll-view>
          <view class="venue-card-list">
            <scroll-view :scroll-y="true" class="venue-list-scroll">
              <view class="card-grid">
                <view v-for="item in roomList as any" :key="item.id">
                  <RoomCard :state="item.state" :room-name="item.name" :is-power-on="item.powerSupply === 1"
                    :start-time="item.startTime" :end-time="item.endTime" :duration="item.duration"
                    :user-avatar="item.userAvatar" :user-name="item.userName" :vip-level="item.vipLevel"
                    :price="item.price" :tags="item.tag" :clean-end-time="item.cleanEndTime"
                    :next-order-tip="item.nextOrderTip" @clean="openCleanPopup(item)" />
                </view>
              </view>
            </scroll-view>
          </view>
        </view>
      </view>
    </view>
    <TabbarMerchant />

    <!-- 帮助提示弹窗 -->
    <view v-if="showHelpPopup" class="popup-mask" @click="closeHelpPopup">
      <view class="help-popup" @click.stop>
        <view class="popup-header">
          <text class="title">数据说明</text>
          <view class="close-btn" @click="closeHelpPopup">×</view>
        </view>
        <view class="popup-content">
          <text class="content-text">{{ currentHelpContent }}</text>
        </view>
        <view class="popup-footer">
          <view class="confirm-btn" @click="closeHelpPopup">确定</view>
        </view>
      </view>
    </view>

    <view v-if="showCleanPopup" class="popup-mask" @click="closeCleanPopup">
      <view class="clean-popup" @click.stop>
        <view class="popup-header">
          <text class="title">场地打扫</text>
          <view class="close-btn" @click="closeCleanPopup">×</view>
        </view>

        <view class="control-section">
          <view class="room-info">
            <text class="tag">大包</text>
            <text class="desc">V777【大玻璃窗、沙发】</text>
          </view>
          <view class="btn-group">
            <view v-for="(btn, idx) in controlBtns" :key="idx" class="ctrl-btn"
              :class="{ active: currentControlIdx === idx }" @click="handleControl(idx)">
              {{ btn }}
            </view>
          </view>
        </view>

        <view class="upload-section">
          <view class="section-title">打扫完成照片</view>
          <view class="upload-box" @click="handleUploadImage">
            <image v-if="uploadedImage" :src="uploadedImage" mode="aspectFill" class="preview-img" />
            <view v-else class="placeholder">
              <image src="https://img.js.design/assets/img/68fb3d18bad414f8197a7f45.png" class="camera-icon"
                mode="aspectFit" />
            </view>

            <view v-if="uploadedImage" class="delete-btn" @click.stop="deleteImage">
              <text style="color:white; font-size:10px;">x</text>
            </view>
          </view>
        </view>

        <view class="footer-btns">
          <view class="btn back-btn" @click="closeCleanPopup">返回门店</view>
          <view class="btn confirm-btn" @click="submitClean">完成清洁</view>
        </view>
      </view>
    </view>
    <view v-if="showStoreSelector" class="popup-mask" @click="showStoreSelector = false">
      <view class="store-select-popup" @click.stop>
        <view class="popup-header">
          <text class="title">选择门店</text>
          <view class="close-btn" @click="showStoreSelector = false">×</view>
        </view>
        <scroll-view :scroll-y="true" class="store-list-scroll">
          <view v-for="(store) in storeList" :key="store.id" class="store-item"
            :class="{ active: currentStore && currentStore.id === store.id }" @click="handleSwitchStore(store)">
            <text class="store-name">{{ store.name }}</text>
            <text class="store-status" :class="store.state ? 'open' : 'closed'">
              {{ store.state ? '营业中' : '筹备中' }}
            </text>
            <view v-if="currentStore && currentStore.id === store.id" class="check-icon">✓</view>
          </view>
        </scroll-view>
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
.yellowBg {
  height: 50px;
  opacity: 1;
  background: #FDF100;
}

.page-wrapper {
  background-color: transparent;
  box-sizing: border-box;
  padding: 0 12px;
  padding-bottom: calc(env(safe-area-inset-bottom) + $tabbar-height + 15px);
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  justify-items: center;

  .content {
    margin-top: -50px;

    .shopCard {
      min-height: 174px;
      opacity: 1;
      border-radius: 14px;
      background: $uni-color-bg-write;
      box-sizing: border-box;
      padding: 10px 16px 8px 16px;
      box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
      display: flex;
      flex-direction: column;

      .shoHeade {
        display: flex;
        align-items: center; // 垂直居中
        height: 24px;
        color: $uni-color-text-black;
        flex-shrink: 0; // 防止压缩

        .shoIcon {
          width: 22px;
          height: 22px;
          margin-right: 4px; // 增加间距
        }

        .shop-name {
          font-size: 16px;
          font-weight: 700;
          flex: 1;
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .change-shop {
          width: 79px;
          height: 24px;
          border-radius: 154px;
          background: rgba(255, 235, 59, 1);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-left: auto;

          >text {
            font-size: 12px;
            font-weight: 500;
          }
        }
      }

      .shop-info {
        display: flex;
        align-items: center;
        height: 25px;
        box-sizing: border-box;
        padding: 0 12px 0 6px; // 微调 padding
        color: $uni-color-text-black;
        background-image: url("@/static/image/merchantPortal/idBG.png");
        background-size: 100% 100%; // 确保背景图充满
        background-repeat: no-repeat;
        margin-top: 12px;
        border-radius: 2px;
        flex-shrink: 0; // 防止压缩

        .shop-id {
          // width: 80px; // 可以去掉固定宽度让其自适应或保留
          margin-right: 10px;
          text-align: left;
          font-size: 14px;
          font-weight: 400;
        }

        .shop-pexpiry-date {
          display: flex;
          align-items: center;

          image {
            width: 12px;
            height: 11px;
          }

          text {
            margin-left: 3px;
            font-size: 12px;
            font-weight: 700;
          }
        }

        .shop-state {
          margin-left: auto;
          display: flex;
          align-items: center;
          justify-content: center;
          // width: 49px; // 背景图决定了位置，这里文字居中即可

          text {
            font-size: 12px;
            font-weight: 700;
          }
        }
      }

      // 统计
      .shop-count {
        flex: 1; // 自动占用剩余高度
        border-top: 1px solid rgba(166, 166, 166, 0.3);
        margin-top: 10px;
        margin-bottom: 8px; // 给底部留点空隙
        display: flex;
        align-items: flex-end; // 垂直居中

        .count-item {
          flex: 1; // 三等分
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border-right: 1px solid rgba(229, 229, 229, 1);
          height: 40px;

          &.no-border {
            border-right: none;
          }

          .num {
            font-size: 24px;
            font-weight: 500;
            color: rgba(255, 87, 51, 1); // 红色
            line-height: 1;
            margin-bottom: 4px;
          }

          .label-row {
            display: flex;
            align-items: center;

            .label {
              font-size: 13px;
              font-weight: 400;
              color: rgba(56, 56, 56, 1); // 深灰
            }

            .help-icon {
              width: 12px;
              height: 12px;
              margin-left: 4px;
              // background-color: #ccc; // 占位显示
              border-radius: 50%;
              cursor: pointer;
            }
          }
        }
      }

      .shop-buttom {
        display: flex;
        justify-content: space-between;
        align-items: center;
        height: 22px;
        flex-shrink: 0;

        .shop-time {
          font-size: 16px;
          font-weight: 400;
          color: $uni-color-dark-gray;
        }

        .moreData {
          display: flex;
          align-items: center;
          font-size: 12px;
          font-weight: 400;
          color: $uni-color-amber;
          line-height: 22px;
        }
      }

      // 骨架屏样式
      &.skeleton {
        min-height: 174px;
        padding: 16px;

        .skeleton-header {
          display: flex;
          align-items: center;
          height: 24px;
          margin-bottom: 12px;

          .skeleton-icon {
            width: 22px;
            height: 22px;
            border-radius: 50%;
            background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
            background-size: 200% 100%;
            animation: shimmer 1.5s infinite;
            margin-right: 8px;
          }

          .skeleton-name {
            flex: 1;
            height: 16px;
            border-radius: 4px;
            background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
            background-size: 200% 100%;
            animation: shimmer 1.5s infinite;
            margin-right: 12px;
          }

          .skeleton-btn {
            width: 79px;
            height: 24px;
            border-radius: 154px;
            background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
            background-size: 200% 100%;
            animation: shimmer 1.5s infinite;
          }
        }

        .skeleton-info {
          height: 25px;
          border-radius: 2px;
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          margin-bottom: 12px;
        }

        .skeleton-stats {
          display: flex;
          justify-content: space-around;
          padding: 12px 0;
          border-top: 1px solid rgba(166, 166, 166, 0.2);
          margin-bottom: 8px;

          .skeleton-stat-item {
            width: 60px;
            height: 40px;
            border-radius: 4px;
            background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
            background-size: 200% 100%;
            animation: shimmer 1.5s infinite;
          }
        }

        .skeleton-footer {
          height: 22px;
          border-radius: 4px;
          background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }
      }

      @keyframes shimmer {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }

      // 空状态样式
      &.empty {
        min-height: 200px;
        display: flex;
        align-items: center;
        justify-content: center;

        .empty-content {
          display: flex;
          flex-direction: column;
          align-items: center;

          .empty-icon {
            width: 48px;
            height: 48px;
            opacity: 0.4;
            margin-bottom: 12px;
          }

          .empty-text {
            font-size: 14px;
            color: $uni-color-dark-gray;
          }
        }
      }
    }

    // 场地列表
    .venue-list {
      margin-top: 16px;
      box-sizing: border-box;
      padding: 17px 12px;
      border-radius: 8px;
      background: $uni-color-bg-write;

      .list-heade {
        display: flex;
        justify-content: space-between;
        align-items: center;
        height: 24px;

        .heade-left {
          font-size: 24px;
          font-weight: 700;
          color: $uni-color-text-black;
        }

        .heade-right {
          width: 22px;
          height: 22px;
          cursor: pointer;
          transition: transform 0.3s ease;

          &.spinning {
            animation: spin 1s linear infinite;
          }
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      }

      .list-tab-scroll {
        width: 100%;
        margin-top: 15px;
        white-space: nowrap;

        .list-tab {
          display: flex;
          align-items: flex-end;
          height: 30px;
          padding: 0 19px;

          .tab-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            margin-right: 20px;
            position: relative;
            flex-shrink: 0;

            &:last-child {
              margin-right: 0;
            }

            .tab-text {
              font-size: 14px;
              font-weight: 400;
              color: $uni-color-dark-gray;
              line-height: 20px;
              margin-bottom: 6px;
              transition: all 0.2s;

              &.active {
                font-size: 16px;
                font-weight: 400;
                color: $uni-color-text-black;
              }
            }

            .tab-line {
              width: 25px;
              height: 2px;
              background-color: $uni-color-text-black;
              border-radius: 2px;
              position: absolute;
              bottom: 0;
            }
          }
        }
      }

      .venue-card-list {
        margin-top: 23px;

        .venue-list-scroll {
          max-height: 60vh;
          ::-webkit-scrollbar {
            width: 0;
            height: 0;
            background: transparent;
          }
        }

        .card-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          justify-content: center;
          gap: 10px;
          // padding-bottom: 20px;
        }
      }
    }
  }
}

/* --- 弹窗样式 --- */
.popup-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clean-popup {
  width: 100%;
  max-height: 85vh;
  background: linear-gradient(0deg, rgba(245, 245, 245, 1) 0%, rgba(255, 241, 0, 1) 100%);
  border-radius: 12px;
  padding: 15px 6px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  position: relative;

  /* 1. 标题 */
  .popup-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    padding: 0 10px;
    border-radius: 4px;

    .title {
      font-size: 24px;
      font-weight: 700;
      color: $uni-color-black;
    }

    .close-btn {
      font-size: 24px;
      color: #666;
    }
  }

  /* 2. 控制区 */
  .control-section {
    height: 94px;
    background: #FFFFFF;
    border-radius: 8px;
    padding: 12px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    margin-bottom: 8px;

    .room-info {
      display: flex;
      align-items: center;

      .tag {
        background: $uni-color-black;
        color: #fff;
        font-size: 12px;
        padding: 2px 6px;
        border-radius: 4px;
        margin-right: 8px;
      }

      .desc {
        font-size: 14px;
        font-weight: 700;
        color: #333;
      }
    }

    .btn-group {
      display: flex;
      justify-content: space-between;

      .ctrl-btn {
        flex: 1;
        min-width: 0;
        height: 35px;
        line-height: 35px;
        text-align: center;
        border-radius: 4.67px;
        font-size: 14px;
        background: rgba(245, 242, 233, 1); // 未激活
        color: $uni-color-black;
        margin-right: 8px;

        &:last-child {
          margin-right: 0;
        }

        &.active {
          background: $uni-color-yellow; // 激活黄色
          font-weight: 500;
        }
      }
    }
  }

  /* 3. 上传区 */
  .upload-section {
    min-height: 160px;
    background: #FFFFFF;
    border-radius: 8px;
    padding: 12px 40px 24px 40px; // 上 左右 下
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    // justify-content: center;
    align-items: center; // 居中显示

    .section-title {
      align-self: flex-start; // 标题靠左
      font-size: 16px;
      color: $uni-color-black;
      margin-bottom: 15px;
    }

    .upload-box {
      width: 120px;
      height: 120px;
      background: rgba(247, 247, 247, 1);
      border: 1px dashed rgba(214, 214, 214, 1);
      border-radius: 8px;
      display: flex;
      justify-content: center;
      align-items: center;
      position: relative;

      .preview-img {
        width: 100%;
        height: 100%;
        border-radius: 8px;
      }

      .camera-icon {
        width: 24px;
        height: 24px;
      }

      .delete-btn {
        position: absolute;
        top: -6px;
        right: -6px;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        background-image: url('https://img.js.design/assets/img/68fb3d18bad414f8197a7f45.png#2d4a7860a93203106881aa6fb7369b10'); // 实际切图
      }
    }
  }

  /* 4. 底部按钮 */
  .footer-btns {
    margin-top: auto;
    padding-top: 16px;
    display: flex;
    justify-content: space-between;
    padding: 16px 20px 0; // 左右留白

    .btn {
      flex: 1;
      max-width: 140px;
      height: 51px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      color: $uni-color-black;

      &.back-btn {
        background: linear-gradient(90deg, rgba(232, 232, 232, 1) 0%, rgba(212, 212, 212, 1) 100%); // 简化渐变
      }

      &.confirm-btn {
        background: linear-gradient(90deg, rgba(255, 242, 128, 1) 0%, rgba(255, 230, 0, 1) 100%);
      }
    }
  }
}

/* 帮助提示弹窗样式 */
.help-popup {
  width: 80%;
  background: #FFFFFF;
  border-radius: 12px;
  padding: 20px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  position: relative;

  .popup-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;

    .title {
      font-size: 18px;
      font-weight: 700;
      color: #333;
    }

    .close-btn {
      font-size: 24px;
      color: #999;
    }
  }

  .popup-content {
    flex: 1;
    margin-bottom: 20px;

    .content-text {
      font-size: 14px;
      color: #666;
      line-height: 1.6;
    }
  }

  .popup-footer {
    display: flex;
    justify-content: center;

    .confirm-btn {
      width: 100px;
      height: 40px;
      background: linear-gradient(90deg, rgba(255, 242, 128, 1) 0%, rgba(255, 230, 0, 1) 100%);
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      color: #333;
      font-weight: 500;
    }
  }
}

.store-select-popup {
  width: 80%;
  max-height: 60%;
  background: #FFFFFF;
  border-radius: 12px;
  padding: 20px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  position: relative;

  .popup-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 15px;

    .title {
      font-size: 18px;
      font-weight: 700;
      color: #333;
    }

    .close-btn {
      font-size: 24px;
      color: #999;
    }
  }

  .store-list-scroll {
    max-height: 300px;
  }

  .store-item {
    display: flex;
    align-items: center;
    padding: 15px 10px;
    border-bottom: 1px solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    &.active {
      background-color: rgba(255, 241, 0, 0.1);

      .store-name {
        font-weight: 700;
        color: #333;
      }
    }

    .store-name {
      flex: 1;
      font-size: 15px;
      color: #666;
    }

    .store-status {
      font-size: 12px;
      padding: 2px 6px;
      border-radius: 4px;
      margin-right: 10px;

      &.open {
        background-color: #e6f7ff;
        color: #1890ff;
      }

      &.closed {
        background-color: #f5f5f5;
        color: #999;
      }
    }

    .check-icon {
      color: $uni-color-yellow; // 使用你的主题黄
      font-weight: bold;
    }
  }
}
</style>
