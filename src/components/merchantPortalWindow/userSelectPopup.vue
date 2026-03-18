<script setup lang="ts">
import { ref, watch } from 'vue'
import EmptyState from '@/components/emptyState/emptyState.vue'
import { ImageInfo } from '@/utils/ImageInfo'
import type {StoreUserItem} from "@/api/types/store";

const props = defineProps({
  visible: { type: Boolean, default: false },
  userList: { type: Array<StoreUserItem>, default: () => [] },
  // 新增：模式 'single' | 'multiple'
  multiple: { type: Boolean, default: false }
})

const emits = defineEmits(['update:visible', 'select', 'create', 'search', 'confirm'])

const searchText = ref('')
const selectedId = ref<string | number>('') // 单选ID
const selectedIds = ref<(string | number)[]>([]) // 多选ID数组

function close() {
  emits('update:visible', false)
}
function handleSearch() {
  emits('search', searchText.value)
}
function handleCreate() {
  emits('create', searchText.value)
  close()
}

// 选择用户逻辑
function selectUser(user: StoreUserItem) {
  if (props.multiple) {
    const idx = selectedIds.value.indexOf(user.id)
    if (idx > -1) {
      selectedIds.value.splice(idx, 1)
    } else {
      selectedIds.value.push(user.id)
    }
  } else {
    selectedId.value = user.id
    emits('select', user)
    close()
  }
}

// 多选确认
function confirmMultiple() {
  // 返回选中的用户ID数组，也可以根据需求筛选出User对象返回
  const selectedUsers = props.userList.filter((u: any) => selectedIds.value.includes(u.id))
  emits('confirm', selectedUsers)
  close()
}

watch(() => props.visible, (val) => {
  if (val) {
    // 每次打开可以重置，或者保持状态，这里保持空
    if (!props.multiple) selectedId.value = ''
    else selectedIds.value = []
  }
})
</script>

<template>
  <view v-if="visible" class="popup-mask" @click="close">
    <view class="popup-content" @click.stop>
      <view class="popup-header">
        <text class="popup-title">下单用户</text>
        <view class="close-icon" @click="close">×</view>
      </view>

      <view class="search-section">
        <view class="search-box">
          <view class="phone-select">
            <text class="phone-text">手机号</text>
            <image class="arrow-down" src="/static/image/merchantPortal/commencement/rt.png"
                   mode="aspectFit" />
          </view>
          <view class="divider" />
          <view class="input-area">
            <image class="search-icon" src="/static/image/merchantPortal/commencement/search.png"
                   mode="aspectFit" />
            <input v-model="searchText" type="text" placeholder="搜索" placeholder-class="placeholder-style"
                   class="search-input" confirm-type="search" @confirm="handleSearch">
          </view>
          <view class="search-btn" @click="handleSearch">搜索</view>
        </view>
      </view>

      <scroll-view scroll-y class="list-scroll">
        <view v-if="userList && userList.length > 0" class="user-list">
          <view v-for="(item, index) in userList" :key="index" class="user-item" @click="selectUser(item)">
            <view class="avatar-wrap"
                  style="background-image: url('https://img.js.design/assets/img/647327676bd57be525ac8e80.png');">
              <view class="vip-badge" />
            </view>

            <view class="user-detail">
              <view class="name-row">
                <text class="user-name">{{ item.nickName }}</text>
              </view>
              <view class="phone-row">
                <text class="phone">{{ item.mobile  }}</text>
                <image class="copy-icon"
                       src="https://img.js.design/assets/img/68f9f5c203df0d2c632e756b.png#93db5d7a060e2a0a176e19e1388513f2" />
              </view>
              <view class="consume-row">
                <text class="label">累计消费：</text>
                <text class="val">{{ item.balance || 0 }}元</text>
              </view>
            </view>

            <view class="check-status">
              <template v-if="multiple">
                <image v-if="selectedIds.includes(item.id)" class="check-icon"
                       src="/static/image/merchantPortal/commencement/query.png" mode="aspectFit" />
                <view v-else class="uncheck-circle" />
              </template>
              <template v-else>
                <image v-if="selectedId === item.id" class="check-icon"
                       src="/static/image/merchantPortal/commencement/query.png" mode="aspectFit" />
              </template>
            </view>
          </view>
        </view>

        <view v-else class="empty-wrap">
          <EmptyState :image-url="ImageInfo.ImageShoppingCartEmpty" text="该手机号不存在，是否创建用户" />
          <view class="create-btn" @click="handleCreate">
            创建并选择
          </view>
        </view>
      </scroll-view>

      <view v-if="multiple" class="footer-action">
        <view class="confirm-btn" @click="confirmMultiple">选好了 ({{ selectedIds.length }})</view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
/* 复用原有样式，新增部分样式 */
.popup-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.popup-content {
  height: 70vh;
  /*稍微加高一点*/
  border-radius: 10px 10px 0px 0px;
  background: linear-gradient(0deg, rgba(245, 245, 245, 1) 50%, rgba(255, 241, 0, 1) 100%);
  padding: 12px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;

  .popup-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;

    .popup-title {
      font-size: 18px;
      font-weight: 700;
      color: $uni-color-black;
    }

    .close-icon {
      font-size: 24px;
      color: $uni-color-black;
      padding: 5px;
    }
  }

  .search-section {
    margin-bottom: 15px;
    display: flex;
    justify-content: center;

    .search-box {
      width: 100%;
      height: 40px;
      background: #FFFFFF;
      border-radius: 50px;
      box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
      display: flex;
      align-items: center;
      padding: 4px 6px 4px 13px;
      box-sizing: border-box;

      .phone-select {
        display: flex;
        align-items: center;

        .phone-text {
          font-size: 16px;
          font-weight: 400;
          color: $uni-color-black;
          white-space: nowrap;
        }

        .arrow-down {
          width: 12px;
          height: 10px;
          margin: 0 4px 0 4px;
        }
      }

      .divider {
        width: 1px;
        height: 14px;
        background: #E5E5E5;
        margin: 0 4px;
      }

      .input-area {
        flex: 1;
        display: flex;
        align-items: center;
        margin-left: 4px;

        .search-icon {
          width: 14.95px;
          height: 14.95px;
          margin-right: 6px;
        }

        .search-input {
          flex: 1;
          font-size: 16px;
          color: #333;
        }
      }

      .search-btn {
        height: 29px;
        line-height: 29px;
        background: #FFEB3B;
        border-radius: 154px;
        padding: 0 16px;
        font-size: 16px;
        font-weight: 500;
        color: $uni-color-black;
        white-space: nowrap;
      }
    }
  }

  .list-scroll {
    flex: 1;
    height: 0;
    background: transparent;

    .user-item {
      background: #FFFFFF;
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 10px;
      display: flex;
      align-items: center;

      .avatar-wrap {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background-size: cover;
        border: 2px solid rgba(255, 255, 255, 0.2);
        position: relative;
        margin-right: 12px;
        flex-shrink: 0;

        .vip-badge {
          position: absolute;
          bottom: 0;
          right: -2px;
          width: 16px;
          height: 16px;
          background: $uni-color-black;
          border: 1px solid #fff;
          border-radius: 50%;
        }
      }

      .user-detail {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: center;

        .name-row {
          font-size: 16px;
          font-weight: 700;
          color: #333;
          margin-bottom: 4px;
        }

        .phone-row {
          display: flex;
          align-items: center;
          margin-bottom: 4px;

          .phone {
            font-size: 12px;
            color: $uni-color-dark-gray;
          }

          .copy-icon {
            width: 12px;
            height: 12px;
            margin-left: 6px;
          }
        }

        .consume-row {
          font-size: 12px;
          color: $uni-color-dark-gray;

          .val {
            color: #D43030;
            font-weight: 500;
            margin-left: 4px;
          }
        }
      }

      .check-status {
        width: 24px;
        display: flex;
        justify-content: flex-end;

        .check-icon {
          width: 20px;
          height: 20px;
          border-radius: 50%;
        }

        .uncheck-circle {
          width: 18px;
          height: 18px;
          border: 1px solid #ccc;
          border-radius: 50%;
        }
      }
    }

    .empty-wrap {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;

      .create-btn {
        margin-top: 20px;
        width: 200px;
        height: 40px;
        line-height: 40px;
        background: #FFEB3B;
        border-radius: 8px;
        text-align: center;
        font-size: 14px;
        font-weight: 500;
        color: #333;
      }
    }
  }

  .footer-action {
    padding-top: 10px;

    .confirm-btn {
      width: 100%;
      height: 44px;
      line-height: 44px;
      background: #FFEB3B;
      border-radius: 8px;
      text-align: center;
      font-size: 16px;
      font-weight: 600;
      color: #333;
    }
  }
}
</style>