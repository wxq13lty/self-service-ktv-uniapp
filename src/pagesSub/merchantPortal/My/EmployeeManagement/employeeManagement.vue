<script setup lang="ts">
import type { SavaStaffParams, StaffListResponse } from '@/api/types/admin/staff'
import { onLoad } from '@dcloudio/uni-app'
import { computed, reactive, ref } from 'vue'
import { getRuleList } from '@/api/admin/role' // 获取角色列表用于下拉选择
// 引入API
import { deleteStaff, getStaffList, saveStaff } from '@/api/admin/staff'

import ActionPopup from '@/components/merchantPortalWindow/ActionPopup.vue'
import Navbar from '@/components/navbar/navbar.vue'
import upWindow from '@/components/upWindow/upWindow.vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

// 扩展前端使用的接口类型，以容纳可能的额外字段或进行类型兼容
interface ExtendedStaff extends StaffListResponse {
  roleId?: number // 列表接口未返回 roleId，需要前端匹配
  userId?: number // 列表接口未返回 userId，编辑时可能需要
}

// --- 状态定义 ---
const currentStoreId = ref(1) // 门店ID
const loading = ref(false)
const employeeList = ref<ExtendedStaff[]>([])
const roleOptions = ref<any[]>([]) // 角色下拉选项

// --- 表单数据 ---
const formData = reactive({
  id: undefined as number | undefined,
  name: '',
  mobile: '', // 对应接口 mobile
  roleId: '' as string | number
})

// 计算属性：当前选中的角色索引（用于picker显示）
const roleIndex = computed(() => {
  if (!formData.roleId) return -1
  return roleOptions.value.findIndex(item => item.id === Number(formData.roleId))
})

// --- 页面加载 ---
onLoad((options) => {
  if (options && options.storeId) {
    currentStoreId.value = Number(options.storeId)
  }
  loadData()
})

// --- 加载数据 ---
async function loadData() {
  loading.value = true
  try {
    // 并行请求：员工列表 + 角色列表
    const [staffRes, roleRes] = await Promise.all([
      getStaffList(currentStoreId.value),
      getRuleList(currentStoreId.value)
    ])

    // 1. 处理员工列表
    const staffData = (staffRes as any).data || staffRes
    if (Array.isArray(staffData)) {
      employeeList.value = staffData
    }

    // 2. 处理角色列表 (用于下拉框)
    const roleData = (roleRes as any).data || roleRes
    if (Array.isArray(roleData)) {
      roleOptions.value = roleData
    }
  } catch (error) {
    console.error('加载数据失败', error)
    uni.showToast({ title: '数据加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

// --- 事件处理 ---
function onRoleChange(e: any) {
  const index = e.detail.value
  if (index >= 0 && roleOptions.value[index]) {
    formData.roleId = roleOptions.value[index].id
  }
}

const showEditPopup = ref(false)
const showDeleteModal = ref(false)
const currentItem = ref<ExtendedStaff | null>(null)

// 点击新增
function handleAdd() {
  formData.id = undefined
  formData.name = ''
  formData.mobile = ''
  formData.roleId = ''
  showEditPopup.value = true
}

// 点击编辑
function handleEdit(item: ExtendedStaff) {
  formData.id = item.id
  formData.name = item.name
  formData.mobile = item.mobile || ''

  // 核心逻辑：接口只返回了 roleName，需要去 roleOptions 里找对应的 roleId
  if (item.roleName && roleOptions.value.length > 0) {
    const matchedRole = roleOptions.value.find(r => r.name === item.roleName)
    if (matchedRole) {
      formData.roleId = matchedRole.id
    } else {
      formData.roleId = '' // 没找到匹配角色
    }
  } else {
    formData.roleId = ''
  }

  showEditPopup.value = true
}

// 点击删除
function handleDelete(item: ExtendedStaff) {
  currentItem.value = item
  showDeleteModal.value = true
}

// 确认删除
async function confirmDelete() {
  if (!currentItem.value || !currentItem.value.id) return

  try {
    // 调用删除接口
    const res = await deleteStaff(currentItem.value.id)
    if (res) {
      uni.showToast({ title: '删除成功' })
      showDeleteModal.value = false
      loadData() // 刷新列表
    } else {
      uni.showToast({ title: '删除失败', icon: 'none' })
    }
  } catch (e) {
    console.error(e)
    uni.showToast({ title: '删除出错', icon: 'none' })
  }
}

async function saveEmployee() {
  // 1. 表单校验
  if (!formData.name || !formData.mobile || !formData.roleId) {
    uni.showToast({ title: '请完善信息', icon: 'none' })
    return
  }

  // 2. 获取当前登录用户ID
  const loginInfo = uni.getStorageSync('loginInfo') || {}
  // 注意：根据你的登录接口返回结构，这里取 id 或 userId
  const currentLoginUserId = loginInfo.userId || 0

  if (!currentLoginUserId) {
    uni.showToast({ title: '用户信息获取失败，请重新登录', icon: 'none' })
    return
  }

  // 3. 构造参数
  const params: SavaStaffParams = {
    // === 核心修改：userId 取自本地缓存 ===
    userId: currentLoginUserId,
    name: formData.name,
    roleId: Number(formData.roleId),
    mobile: formData.mobile,
    storeId: appStore.merchantStoreId!,

    // 如果是编辑，动态添加 id；新增则不传
    ...(formData.id ? { id: formData.id } : {})
  }

  try {
    const res = await saveStaff(params)
    if (res.code === 0 && res) {
      uni.showToast({ title: '保存成功' })
      showEditPopup.value = false
      loadData() // 刷新列表
    } else {
      uni.showToast({ title: '保存失败', icon: 'none' })
    }
  } catch (e) {
    console.error(e)
    uni.showToast({ title: '请求出错', icon: 'none' })
  }
}
</script>

<template>
  <view class="container">
    <Navbar title="员工管理" :back="true" />

    <view class="page-wrapper">
      <view class="content">
        <view class="list-container">
          <view v-if="loading" style="padding: 20px; text-align: center; color: #999;">加载中...</view>
          <view v-else-if="employeeList.length === 0" style="padding: 20px; text-align: center; color: #999;">
            暂无员工数据
          </view>

          <template v-else>
            <view v-for="(item, index) in employeeList" :key="index" class="emp-card">
              <view class="card-left-group">
                <image v-if="item.avatar" :src="item.avatar" class="avatar" mode="aspectFill" />
                <view v-else class="avatar default" />

                <view class="info-box">
                  <text class="name">{{ item.name }}</text>
                  <text class="phone">{{ item.mobile || '暂无电话' }}</text>
                  <text class="role">{{ item.roleName || '暂无角色' }}</text>
                </view>
              </view>

              <view class="card-right">
                <view class="action-btns">
                  <view class="btn edit" @click.stop="handleEdit(item)">编辑</view>
                  <view class="btn del" @click.stop="handleDelete(item)">删除</view>
                </view>
              </view>
            </view>
          </template>
        </view>
      </view>
    </view>

    <view class="footer-action">
      <button class="add-btn" @click="handleAdd">新增员工</button>
    </view>

    <upWindow v-model:show="showDeleteModal" title="温馨提示" content="确定要删除该员工吗？" desc="删除后无法恢复" confirm-text="确定删除"
      @confirm="confirmDelete" />

    <ActionPopup v-model:visible="showEditPopup" :title="formData.id ? '编辑员工' : '新增员工'" confirm-text="保存"
      @confirm="saveEmployee">
      <view class="popup-scroll-content">
        <view class="card form-card">
          <view class="form-group">
            <view class="label-row">姓名</view>
            <view class="input-box">
              <input v-model="formData.name" type="text" placeholder="请输入" placeholder-class="input-placeholder">
            </view>
          </view>

          <view class="form-group">
            <view class="label-row">手机号</view>
            <view class="input-box">
              <input v-model="formData.mobile" type="number" maxlength="11" placeholder="请输入"
                placeholder-class="input-placeholder">
            </view>
          </view>

          <view class="form-group">
            <view class="label-row">角色</view>
            <view class="input-box selector">
              <picker :value="roleIndex" :range="roleOptions" range-key="name" class="picker-wrap"
                @change="onRoleChange">
                <view class="picker-inner" :class="{ placeholder: roleIndex < 0 }">
                  {{ roleIndex >= 0 ? roleOptions[roleIndex].name : '请选择' }}
                  <text class="arrow-down">▼</text>
                </view>
              </picker>
            </view>
          </view>
        </view>
      </view>
    </ActionPopup>
  </view>
</template>

<style lang="scss">
page {
  background: rgba(245, 245, 245, 1);
}
</style>

<style lang="scss" scoped>
$text-main: rgba(56, 56, 56, 1);
$text-grey: rgba(166, 166, 166, 1);
$bg-white: #fff;
$theme-yellow: rgba(255, 235, 59, 1);

.container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.page-wrapper {
  flex: 1;
  padding: 12px;
  padding-bottom: 100px;
}

.emp-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px 12px;
  margin-bottom: 12px;
  display: flex;
  justify-content: space-between;
  align-items: stretch;

  .card-left-group {
    display: flex;
    flex: 1;
    align-items: center;
    margin-right: 10px;

    .avatar {
      width: 70px;
      height: 70px;
      border-radius: 8px;
      margin-right: 24px;
      flex-shrink: 0;

      &.default {
        background: url('https://img.js.design/assets/img/68fad1f9ba276a0e8a4ee7c5.png#a81c476ec4ea0773f6d38c889fa73e9c') no-repeat center;
        background-size: cover;
      }
    }

    .info-box {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: 60px;

      .name {
        font-size: 16px;
        font-weight: 700;
        color: $text-main;
      }

      .phone {
        font-size: 14px;
        color: #333;
      }

      .role {
        font-size: 12px;
        color: $text-grey;
      }
    }
  }

  .card-right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
    min-width: 70px;

    .action-btns {
      display: flex;
      flex-direction: column;
      height: 100%;
      justify-content: space-between;

      .btn {
        width: 70px;
        height: 21px;
        border-radius: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        color: $text-main;

        &.edit {
          background: $theme-yellow;
        }

        &.del {
          background: rgba(229, 229, 229, 1);
        }
      }
    }
  }
}

.popup-scroll-content {
  padding: 10px 4px;
}

.form-card {
  background: $bg-white;
  border-radius: 8px;
  padding: 10px 4px;
}

.form-group {
  margin-bottom: 16px;

  .label-row {
    font-size: 14px;
    font-weight: 700;
    color: $text-main;
    margin-bottom: 8px;
    margin-left: 4px;
  }

  .input-box {
    width: 100%;
    background: rgba(245, 245, 245, 1);
    border-radius: 8px;
    padding: 9px 10px;
    box-sizing: border-box;

    input {
      width: 100%;
      font-size: 14px;
      color: #000;
      height: 21px;
      line-height: 21px;
    }

    &.selector {
      padding: 0;

      .picker-wrap {
        width: 100%;
        height: 39px;
      }

      .picker-inner {
        width: 100%;
        height: 39px;
        padding: 9px 10px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 14px;
        color: #000;

        &.placeholder {
          color: #ccc;
        }

        .arrow-down {
          font-size: 10px;
          color: #999;
          transform: scale(0.8);
        }
      }
    }
  }
}

::v-deep .input-placeholder {
  color: #ccc;
  font-weight: 400;
}

.footer-action {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 99;
  padding-bottom: calc(env(safe-area-inset-bottom) + 20px);
  display: flex;
  justify-content: center;
  pointer-events: none;

  .add-btn {
    pointer-events: auto;
    width: 200px;
    height: 43px;
    border-radius: 8.6px;
    background: $theme-yellow;
    font-size: 20px;
    color: $text-main;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;

    &::after {
      border: none;
    }
  }
}
</style>