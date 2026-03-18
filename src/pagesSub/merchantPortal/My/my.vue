<script setup lang="ts">
import type { StoreDetailResponse } from '@/api/store'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { ref } from 'vue'
import { getStoreList } from '@/api/store'
import Navbar from '@/components/navbar/navbar.vue'
import TabbarMerchant from '@/components/TabbamBerchant/tabbarMerchant.vue'
import { useAppStore } from '@/stores/app'
import { formatDate } from '@/utils/initTimer'
const appStore = useAppStore()
const storeList = ref<StoreDetailResponse[]>([]) // 所有门店列表
const currentStore = ref<StoreDetailResponse>() // 当前选中的门店 (单体对象)
const showStoreSelector = ref(false) // 控制切换门店弹窗显示
const imageUrl = ref<string>('');
const showPopup = ref(null)
const menuList = ref([
  {
    title: '店铺管理',
    items: [
      {
        label: '信息修改',
        imageUrl: 'https://img.js.design/assets/img/690c40c98d23e6b152f0be86.png#58483bb37cfd67170382837480519865',
        url: '/pagesSub/merchantPortal/My/shopInfoEdit/shopInfoEdit'
      },
      {
        label: '场地管理',
        imageUrl: 'https://img.js.design/assets/img/690c41428d23e6b152f0df27.png#3748fd9b3f727f72684461086f2077d0',
        url: '/pagesSub/merchantPortal/My/ListVenues/ListVenues'
      },
      {
        label: '门店二维码',
        imageUrl: 'https://img.js.design/assets/img/68afc4d340d5d2a02ebe2705.png#ef47da5d92379c4fd20eb271529c8320',
        url: '',
       callback:()=>{
          // TODO 请求二维码数据
         imageUrl.value = ''
       showPopup?.value?.open()
       }
      },
      {
        label: '播报管理',
        imageUrl: 'https://img.js.design/assets/img/690c41e4bd7f77749ad30786.png#8a0b16b6762c62fb59f7f025f2eb8714',
        url: '/pagesSub/merchantPortal/My/Broadcast/broadcastManagement'
      },
      {
        label: '公告提醒',
        imageUrl: 'https://img.js.design/assets/img/690c422b8d23e6b152f12dbc.png#9e76fce7f065808b92c564db7a5de246',
        url: '/pagesSub/merchantPortal/My/NoticeSettings/NoticeSettings?storeId='
      },
      {
        label: '门店定位',
        imageUrl: 'https://img.js.design/assets/img/690c427237bf0cc7b9ac445c.png#67f7d20898bafe61593fdc703b07eea0',
        url: '/pagesSub/merchantPortal/My/StorePositioning/storePositioning'
      },
      {
        label: '保洁任务',
        imageUrl: 'https://img.js.design/assets/img/690c42c8d56431f9d6e9c9a3.png#a295a137fbafc188985fe365a775d8cf',
        url: '/pagesSub/merchantPortal/My/CleaningOrder/CleaningOrder'
      },
      {
        label: '消息通知授权',
        imageUrl: 'https://img.js.design/assets/img/690c10d3bd7f77749ac9afed.png#5a4d5961e6d0655df8971207057cfc3c',
        url: '',
        callback: () => {
          uni.requestSubscribeMessage({
            tmplIds: ['JQSXQshzc4-9SuoGrUG4L-Dlf0-vaDo4eKiy6rdAA8o'],
            success: () => {
              // 授权提醒成功
              console.log('消息通知授权成功')
            }
          })
        }
      }
    ]
  },
  {
    title: '经营管理',
    items: [
      {
        label: '充值规则',
        imageUrl: 'https://img.js.design/assets/img/690c440ed56431f9d6ea2ec5.png#d6341d4ea381521bae083dcba1b33c07',
        url: '/pagesSub/merchantPortal/My/rechargeRules/RechargeRules'
      },
      {
        label: '优惠券',
        imageUrl: 'https://img.js.design/assets/img/690c44c5b5e8b987e5bfd61b.png#24d7a2df8fec4cf589d8ad033a074466',
        url: '/pagesSub/merchantPortal/My/couponManagement/couponManagement'
      },
      {
        label: '商品管理',
        imageUrl: 'https://img.js.design/assets/img/690c45078d23e6b152f241a8.png#c5986e3ce6f49149db66824ddd7aef81',
        url: '/pagesSub/merchantPortal/My/GoodsManagement/goodsManagement'
      },
      {
        label: '套餐管理',
        imageUrl: 'https://img.js.design/assets/img/690c4534d56431f9d6eaa498.png#f52a4a4d1b2d38e51fe8006aff7a31b9',
        url: '/pagesSub/merchantPortal/My/PackageManagement/PackageManagement'
      },
      {
        label: '寄存管理',
        imageUrl: 'https://img.js.design/assets/img/690c458140d5d2a02e48d702.png#2976bfba66b5ef862afe86a1be5d3629',
        url: '/pagesSub/merchantPortal/My/StorageManagement/StorageManagement'
      },
      {
        label: 'VIP管理',
        imageUrl: 'https://img.js.design/assets/img/690c462e03df0d2c6330b976.png#6204df09175fd264f9bc3f7a5ee3ab0c',
        url: '/pagesSub/merchantPortal/My/UserManagement/userManagement'
      },
      {
        label: 'VIP折扣配置',
        imageUrl: 'https://img.js.design/assets/img/690c462e03df0d2c6330b976.png#6204df09175fd264f9bc3f7a5ee3ab0c',
        url: '/pagesSub/merchantPortal/My/VipDiscount/VipDiscount'
      }
    ]
  },
  {
    title: '权限管理',
    items: [
      {
        label: '角色管理',
        imageUrl: 'https://img.js.design/assets/img/690c47a8b5e8b987e5c0ff8a.png#02afb0c4a1b0cb512cd8ea25b004e783',
        url: '/pagesSub/merchantPortal/My/RoleManagement/roleManagement'
      },
      {
        label: '员工管理',
        imageUrl: 'https://img.js.design/assets/img/690c48efd56431f9d6ec2e2e.png#a8ac7d979b799ae8cccc571ba262e152',
        url: '/pagesSub/merchantPortal/My/EmployeeManagement/employeeManagement'
      },
      {
        label: '门禁识别记录',
        imageUrl: 'https://img.js.design/assets/img/690c492d69321945f3135c59.png#e32719265f1f7d67d94e5f7993364e08',
        url: '/pagesSub/merchantPortal/My/AccessControl/accessRecords'
      },
      {
        label: '门禁黑名单',
        imageUrl: 'https://img.js.design/assets/img/690c495b40d5d2a02e4e5a24.png#02501beaabd75f4e8af68d9930667c7c',
        url: '/pagesSub/merchantPortal/My/AccessControl/accessBlacklist'
      }
    ]
  },
  {
    title: '团购管理',
    items: [
      {
        label: '美团授权',
        imageUrl: 'https://img.js.design/assets/img/68c81408d94adb56e469f80c.png#220562fb5d7d7484f93cd08c5d665487',
        url: '/pagesSub/'
      },
      {
        label: '预定退款',
        imageUrl: 'https://img.js.design/assets/img/68c81408d94adb56e469f80c.png#220562fb5d7d7484f93cd08c5d665487',
        url: '/pagesSub/'
      },
      {
        label: '抖音授权',
        imageUrl: 'https://img.js.design/assets/img/68db9d8c3f22157da69c4dbb.png#2fad4986c94a238480d610498ecdc6c6',
        url: '/pagesSub/'
      },
      {
        label: '团购核销',
        imageUrl: 'https://img.js.design/assets/img/690c4a29b5e8b987e5c20a7b.png#5c1ada75bca9434587d10a929e16a34d',
        url: '/pagesSub/merchantPortal/My/GroupBuyingWriteOff/groupBuyingWriteOff'
      }
    ]
  }
])
// 门店获取列表的方法 (提取出来以便复用)
async function fetchStoreListAndSelect() {
  try {
    const res = await getStoreList() // 假设租户ID固定为1，或者动态获取
    let fetchedData: StoreDetailResponse[] = []

    if (Array.isArray(res.data)) {
      fetchedData = res.data
    } else if (res.data) {
      fetchedData = [res.data]
    }

    // 更新列表数据
    storeList.value = fetchedData

    // === 关键逻辑：刷新 currentStore ===
    // 如果当前已经选中了一个店，我们要尝试在新的列表中找到它（更新数据）
    if (currentStore.value && currentStore.value.id) {
      const found = storeList.value.find(s => s.id === currentStore.value?.id)
      if (found) {
        // 找到了，说明数据更新了，直接覆盖
        currentStore.value = found
        // 同时更新缓存，保证下次进入编辑页是新的
        uni.setStorageSync('TEMP_EDIT_STORE', found)
      } else {
        // 没找到（可能被删了？），默认选第一个
        currentStore.value = storeList.value[0]
      }
    } else {
      // 之前没选中，默认选第一个
      if (storeList.value.length > 0) {
        currentStore.value = storeList.value[0]
      }
    }
  } catch (e) {
    console.error(e)
    uni.showToast({ title: '刷新数据失败', icon: 'none' })
  }
}
// 编辑门店缓存门店数据
function goMenu(item: any) {
  let url = item.url
  if (!url) {
    item.callback?.()
    return
  };
  // 2. 特殊逻辑：如果是去“公告设置”等需要门店ID的页面
  // 这里可以列出所有需要传 storeId 的页面路径关键词
  const needStoreIdPages = [
    'NoticeSettings',
    'shopInfoEdit',
    'ListVenues',
    'StorePositioning',
    'Broadcast'
  ]
  // 检查当前url是否包含上述关键词
  const isNeedId = needStoreIdPages.some(path => url.includes(path))

  if (isNeedId) {
    // === 统一校验 ===
    if (!currentStore.value || !currentStore.value.id) {
      uni.showToast({ title: '请先选择门店', icon: 'none' })
      return
    }

    // === 特殊处理：如果是编辑页，顺便存个缓存用于回显 ===
    if (url.includes('shopInfoEdit')) {
      console.log('缓存当前门店数据供编辑使用:', currentStore.value)
      // 这里的 value 肯定是存在的，因为上面已经校验过了
      uni.setStorageSync('TEMP_EDIT_STORE', currentStore.value)
    }

    // === 统一拼接参数 ===
    const separator = url.includes('?') ? '&' : '?'
    url = `${url}${separator}storeId=${currentStore.value.id}`
  }

  uni.navigateTo({
    url
  })
}
onLoad(() => {
  fetchStoreListAndSelect()
})
// 当从编辑页返回时，检测是否需要刷新
onShow(async () => {
  const isUpdated = uni.getStorageSync('TEMP_UPDATE_FLAG')
  if (isUpdated) {
    console.log('检测到数据已修改，刷新当前门店信息...')
    // 清除标记
    uni.removeStorageSync('TEMP_UPDATE_FLAG')
    fetchStoreListAndSelect()
  }
})

function handleOpenDoor() {
  console.log('点击了开大门')
  uni.showToast({ title: '开门指令已发送', icon: 'none' })
}
// --- 切换门店逻辑 ---
function openStoreSelector() {
  showStoreSelector.value = true
}

function handleSwitchStore(store: StoreDetailResponse) {
  currentStore.value = store
  showStoreSelector.value = false
  uni.showToast({ title: `已切换至：${store.name}`, icon: 'none' })
  appStore.setMerchantStoreId(store.id)
}

onLoad(async () => {
  try {
    const res = await getStoreList()
    let fetchedData: StoreDetailResponse[] = []

    // 1. 处理接口返回
    if (Array.isArray(res.data)) {
      fetchedData = res.data
    } else if (res.data) {
      fetchedData = [res.data]
    }

    // 2. === 核心：手动 push 模拟数据 (以便测试切换功能) ===
    const mockStore: StoreDetailResponse = {
      id: 999,
      name: '模拟测试分店(Mock)',
      state: 0,
      expireTime: '2026-01-01',
      // 以下为接口要求的其他字段填充
      bannerUri: '',
      bannerAdvUri: [],
      province: '广东省',
      city: '深圳市',
      district: '南山区',
      address: '科技园南路888号',
      businessHoursStart: '10:00',
      businessHoursStop: '23:00',
      longitude: 113.0,
      latitude: 22.0,
      tag: ['新店', '热门'],
      wifiSid: 'MockWiFi',
      wifiPwd: '123',
      customerServiceWechat: 'test_kefu',
      wechatHook: '',
      locationGuidanceUri: '',
      douyinStoreId: '',
      generalBalanceSupport: true,
      invoiceSupport: true,
      selfDrinksSupport: false,
      cancelOrderSupport: true,
      orderingInstructions: '',
      refundInstructions: '',
      notifyType: 1,
      notify: ''
    }

    // 将模拟数据加入列表
    fetchedData.push(mockStore)

    // 3. 赋值状态
    storeList.value = fetchedData

    // 4. 默认选中第一个门店
    if (storeList.value.length > 0) {
      currentStore.value = storeList.value[0]
      appStore.setMerchantStoreId(currentStore.value.id)
    }
  } catch (e) {
    console.error(e)
    uni.showToast({ title: '加载门店信息失败', icon: 'none' })
  }
})
</script>

<template>
  <view>
    <Navbar title="商户个人中心" :back="true" />
    <view class="yellowBg" />

    <view class="page-wrapper">
      <view class="content">
        <view v-if="currentStore" class="shopCard">
          <view class="shoHeade">
            <image class="shoIcon" src="@/static/image/my/merchantPortalicon.png" mode="aspectFit" />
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
              <image src="@/static/image/merchantPortal/time.png" mode="aspectFit" />
              <text>到期{{ formatDate(currentStore.expireTime) }}</text>
            </view>
            <view class="shop-state">
              <text>{{ currentStore.state ? '使用中' : '筹备中' }}</text>
            </view>
          </view>
        </view>

        <view class="menu-card">
          <view v-for="(group, index) in menuList" :key="index" class="menu-group"
            :class="{ 'has-top-border': index !== 0 }">
            <view class="card-header">
              <text class="title">{{ group.title }}</text>

              <view v-if="group.title === '店铺管理'" class="open-door-btn" @click="handleOpenDoor">
                开大门
              </view>
            </view>

            <view class="card-body">
              <view v-for="(item, idx) in group.items" :key="idx" class="grid-item" @click="goMenu(item)">
                <image class="item-icon" :src="item.imageUrl" mode="aspectFit" />
                <text class="item-text">{{ item.label }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
    <TabbarMerchant />
    <view v-if="showStoreSelector" class="popup-mask" @click="showStoreSelector = false">
      <view class="store-select-popup" @click.stop>
        <view class="popup-header">
          <text class="title">选择门店</text>
          <view class="close-btn" @click="showStoreSelector = false">×</view>
        </view>
        <scroll-view scroll-y class="store-list-scroll">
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
    <uni-popup type="center" ref="showPopup">
      <view style="width: 250px;height: 250px;background: white;border-radius: 10px;display: flex">
        <image :src="imageUrl" style="width: 200px;height: 200px;margin: auto" mode="aspectFill" show-menu-by-longpress
        ></image>
      </view>
    </uni-popup>
  </view>
</template>

<style lang="scss">
page {
  background: rgba(245, 245, 245, 1);
}

</style>

<style lang="scss" scoped>
.yellowBg {
  height: 100px;
  opacity: 1;
  background: #FDF100;
}
.canvas {
  width: 200px;
  height: 200px;
}
.page-wrapper {
  background-color: transparent;
  box-sizing: border-box;
  padding: 12px;
  padding-bottom: calc(env(safe-area-inset-bottom) + 50px + 15px);
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;

  .content {
    margin-top: -100px;

    .shopCard {
      min-height: 100px;
      border-radius: 14px;
      background: $uni-color-text-write;
      box-sizing: border-box;
      padding: 10px 16px 15px 16px;
      box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
      display: flex;
      flex-direction: column;
      margin-bottom: 12px;

      .shoHeade {
        display: flex;
        align-items: center;
        height: 24px;
        color: $uni-color-black;
        margin-bottom: 12px;

        .shoIcon {
          width: 22px;
          height: 22px;
          margin-right: 4px;
        }

        .shop-name {
          font-size: 16px;
          font-weight: 700;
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

          text {
            font-size: 12px;
            font-weight: 500;
          }
        }
      }

      .shop-info {
        display: flex;
        align-items: center;
        height: 35px;
        box-sizing: border-box;
        padding: 0 12px;
        color: $uni-color-black;
        background-image: url("@/static/image/merchantPortal/idBG.png");
        background-size: 100% 100%;
        background-repeat: no-repeat;
        border-radius: 4px;

        .shop-id {
          margin-right: 15px;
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
            font-weight: 400;
          }
        }

        .shop-state {
          margin-left: auto;

          text {
            font-size: 12px;
            font-weight: 500;
          }
        }
      }
    }

    /* 统一的大卡片样式 */
    .menu-card {
      background: #FFFFFF;
      border-radius: 14px;
      margin-top: 12px;
      padding-bottom: 20px;
      overflow: hidden; // 确保圆角不被子元素遮挡

      .menu-group {
        // 每一组的样式

        // 除了第一组，其他组添加顶部边框
        &.has-top-border {
          border-top: 0.5px solid rgba(215, 215, 215, 1);
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 12px 0 12px; // 上 右 下 左
          height: 30px; // 确保按钮和标题在同一高度区域
          margin-top: 12px; // 整体下移一点

          .title {
            font-size: 16px;
            font-weight: 400;
            color: rgba(51, 51, 51, 1);
          }

          .open-door-btn {
            width: 101px;
            height: 30px;
            border-radius: 100px;
            background: rgba(255, 235, 59, 1);
            font-size: 20px;
            font-weight: 500;
            color: #333;
            display: flex;
            align-items: center;
            justify-content: center;
          }
        }

        .card-body {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          row-gap: 22px;
          padding-top: 22px; // 标题和图标区的间距
          padding-bottom: 22px; // 组底部的间距

          .grid-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: flex-start;

            .item-icon {
              width: 30px;
              height: 30px;
            }

            .item-text {
              margin-top: 8px;
              font-size: 12px;
              font-weight: 400;
              color: rgba(51, 51, 51, 1);
              white-space: nowrap;
            }
          }
        }
      }
    }
  }
}

/**
*切换门店
 */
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
      color: $uni-color-yellow;
      font-weight: bold;
    }
  }
}
</style>