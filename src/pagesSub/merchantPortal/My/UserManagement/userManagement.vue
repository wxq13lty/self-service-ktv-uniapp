<script setup lang="ts">
import type { UserListResponse, UserManParams } from '@/api/admin/userManagement'
import { onMounted, ref } from 'vue'
import {
  blackUser,
  getUserList,
  unBlackUser
  
} from '@/api/admin/userManagement'
import EmptyState from '@/components/emptyState/emptyState.vue'
import Navbar from '@/components/navbar/navbar.vue'
import UpWindow from '@/components/upWindow/upWindow.vue'
import UserCard from './components/UserCard.vue'
// --- 状态 ---
const searchText = ref('')
const showConfirm = ref(false)
const confirmContent = ref('')
const currentOperateUser = ref<any>(null)
const isLoading = ref(false) // 是否正在请求
const hasMore = ref(true) // 是否还有更多数据
const userList = ref<UserListResponse[]>([])

// --- 方法 ---
function handleToggleBlacklist(user: any) {
  currentOperateUser.value = user
  if (user.status) {
    confirmContent.value = `确定将用户 ${user.nickname} 移除黑名单吗？`
  } else {
    confirmContent.value = `确定将用户 ${user.nickname} 加入黑名单吗？`
  }
  showConfirm.value = true
}

async function confirmAction() {
  if (!currentOperateUser.value) {
    showConfirm.value = false
    return
  }

  try {
    uni.showLoading({ title: '处理中...' })
    let res
    // 判断当前状态
    if (currentOperateUser.value.isBlacklisted) {
      // 当前是黑名单用户 -> 调用解除拉黑接口
      res = await unBlackUser(currentOperateUser.value.id)
    } else {
      // 当前是正常用户 -> 调用拉黑接口
      res = await blackUser(currentOperateUser.value.id)
    }
    uni.hideLoading()
    if (res && res.code === 0) {
      // 成功提示
      uni.showToast({
        title: currentOperateUser.value.status ? '已移除黑名单' : '已加入黑名单1',
        icon: 'success'
      })
      showConfirm.value = false
      getListData(true)
    } else {
      uni.showToast({ title: res?.msg || '操作失败', icon: 'none' })
      showConfirm.value = false
    }
  } catch (error) {
    uni.hideLoading()
    console.error(error)
    uni.showToast({ title: '网络异常', icon: 'none' })
    showConfirm.value = false
  }
}
// 用户详情
function goToDetail(user: UserListResponse) {
  const userStr = JSON.stringify(user)
  const encodedData = encodeURIComponent(userStr)
  console.log(encodedData)
  uni.navigateTo({ url: `/pagesSub/merchantPortal/My/UserManagement/userDetail/userDetail?userData=${encodedData}` })
}
const UserListParams = ref<UserManParams>({
  page: 1,
  pageSize: 5,
  storeId: 1
})
// 请求用户列表
async function getListData(isReset = false) {
  // 1. 如果正在加载，或者非重置模式下没有更多数据了，直接返回
  if (isLoading.value) return
  if (!isReset && !hasMore.value) return
  isLoading.value = true
  // 2. 如果是重置，重置页码和列表
  if (isReset) {
    UserListParams.value.page = 1
    hasMore.value = true // 重置为还有数据
    // 注意：这里先不清空 userList，防止页面闪烁，等数据回来再替换
  }

  // 3. 同步搜索参数 (假设后端参数里有 name 或者 phone 字段来接收 searchText)
  // UserListParams.value.name = searchText.value // 根据你实际接口定义添加

  try {
    const res = await getUserList(UserListParams.value)

    if (res?.code === 0 && res.data) {
      const newList = res.data.list || []

      // 4. 判断逻辑
      if (isReset) {
        userList.value = newList
      } else {
        // 追加数据
        userList.value = [...userList.value, ...newList]
      }

      // 5. 判断是否还有下一页
      // 如果返回的数据条数少于 pageSize，说明是最后一页了
      if (newList.length < UserListParams.value.pageSize) {
        hasMore.value = false
      } else {
        // 准备下一页的页码
        UserListParams.value.page++
      }
    }
  } catch (e: any) {
    uni.showToast({ title: e.msg || '加载失败', icon: 'none' })
  } finally {
    isLoading.value = false
  }
}

function handleSearch() {
  console.log('搜索用户:', searchText.value)
  // 搜索属于“重置”操作
  getListData(true)
}

// 触底事件
function onScrollToLower() {
  console.log('触底加载下一页')
  getListData(false)
}
onMounted(() => {
  getListData(true)
})
</script>

<template>
  <view>
    <view class="layout-container">
      <view class="fixed-header">
        <Navbar title="用户管理" :back="true" />
        <view class="yellow-header">
          <view class="search-container">
            <view class="search-box">
              <image src="@/static/image/merchantPortal/commencement/search.png" class="search-icon" />
              <input v-model="searchText" class="search-input" type="text" placeholder="搜索"
                     placeholder-class="ph-style" confirm-type="search" @confirm="handleSearch">
              <view class="search-btn" @click="handleSearch">搜索</view>
            </view>
          </view>
        </view>
      </view>
      <scroll-view scroll-y class="page-scroller" @scrolltolower="onScrollToLower">
        <view class="scroll-content">
          <view v-if="userList.length > 0">
            <UserCard v-for="(user, index) in userList" :key="index" :info="user"
                      @toggle-blacklist="handleToggleBlacklist" @detail="goToDetail" />
          </view>

          <view v-else class="empty-wrap">
            <EmptyState text="暂无用户" />
          </view>
          <view v-if="userList.length > 0" class="loading-text">
            {{ isLoading ? '加载中...' : (hasMore ? '上拉加载更多' : '没有更多了') }}
          </view>
        </view>
      </scroll-view>

      <UpWindow v-model:show="showConfirm" title="温馨提示" :content="confirmContent" confirm-text="确定"
                @confirm="confirmAction" />
    </view>
  </view>
</template>

<style lang="scss">
page {
  height: 100%;
  overflow: hidden;
}
</style>

<style lang="scss" scoped>
.layout-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: rgba(245, 245, 245, 1);
}

.fixed-header {
  flex-shrink: 0;
  background: #FDF100;
  z-index: 10;
}

/* 搜索栏 (复用样式) */
.yellow-header {
  height: 44px;
  padding: 0 12px 4px 12px;
  display: flex;
  align-items: center;

  .search-container {
    width: 100%;
    display: flex;
    align-items: center;

    .search-box {
      flex: 1;
      height: 39px;
      background: #FFFFFF;
      border-radius: 50px;
      padding: 0 5px 0 13px;
      display: flex;
      align-items: center;

      // 去掉了右侧的 margin-right，因为没有加号按钮了
      .search-icon {
        width: 15px;
        height: 15px;
        margin-right: 8px;
        margin-left: 4px;
      }

      .search-input {
        flex: 1;
        font-size: 14px;
        color: #333;
      }

      .search-btn {
        width: 58px;
        height: 29px;
        line-height: 29px;
        text-align: center;
        background: #FDF100; // 使用主题黄
        border-radius: 154px;
        font-size: 14px;
        color: #383838;
      }
    }
  }
}

.page-scroller {
  flex: 1;
  height: 0;
  background: rgba(245, 245, 245, 1);
}

.scroll-content {
  padding: 12px;
  padding-bottom: calc(20px + env(safe-area-inset-bottom));

  .empty-wrap {
    height: 300px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.loading-text {
  text-align: center;
  padding: 15px 0;
  font-size: 12px;
  color: #999;
}
</style>