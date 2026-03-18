<script setup lang="ts">
import type { RoleAdd, RoleListResponse } from '@/api/types/admin/role'
import { onLoad } from '@dcloudio/uni-app'
import { reactive, ref } from 'vue'
import { addRole, deleteRole, editRole, getRuleList } from '@/api/admin/role'
import ActionPopup from '@/components/merchantPortalWindow/ActionPopup.vue'
import Navbar from '@/components/navbar/navbar.vue'
import upWindow from '@/components/upWindow/upWindow.vue'

const storeId = ref<number>(1) // 默认门店ID，后续请更换至从缓存获取
const tenantId = ref<number>(10001)// 租户id
const roleList = ref<RoleListResponse[]>([])

// --- 弹窗逻辑 ---
const showEditPopup = ref(false)
const showDeleteModal = ref(false)
// 删除相关状态
const deleteRuleResMsg = ref('')
const deleteRuleRes = ref(false)
const isDelete = ref(false)
const currentItem = ref<any>(null)

// --- 表单数据 ---
const formData = reactive({
  id: undefined as number | undefined,
  name: '',
  sort: '' as string | number,
  remark: '',
  tenantId: 10001 // 默认租户
})

// --- 权限数据结构 (UI 模拟) ---
interface PermChild {
  name: string
  checked: boolean
  value: string
}

interface PermParent {
  name: string
  checked: boolean
  expanded: boolean
  items: PermChild[]
}

interface PermGroup {
  groupName: string
  children: PermParent[]
}

const permissionGroups = ref<PermGroup[]>([])

function initPermissions() {
  permissionGroups.value = [
    {
      groupName: '基础操作权限',
      children: [
        {
          name: '第一段权限A',
          checked: false,
          expanded: true,
          items: [
            { name: '第二段权限 A-1', checked: false, value: 'a1' },
            { name: '第二段权限 A-2', checked: false, value: 'a2' }
          ]
        }
      ]
    },
    {
      groupName: '高级管理权限',
      children: [
        {
          name: '第一段权限C',
          checked: false,
          expanded: false,
          items: [
            { name: '第二段权限 C-1', checked: false, value: 'c1' }
          ]
        }
      ]
    }
  ]
}

// --- 权限逻辑 ---
function toggleExpand(parent: PermParent) {
  parent.expanded = !parent.expanded
}

// 2. 勾选父级 -> 全选/全不选子级
function toggleParentCheck(parent: PermParent) {
  parent.checked = !parent.checked
  if (parent.items) {
    parent.items.forEach(child => child.checked = parent.checked)
  }
}

// 3. 勾选子级 -> 检查父级状态
function toggleChildCheck(child: PermChild, parent: PermParent) {
  child.checked = !child.checked
  // 检查是否所有子级都选中了
  const allChecked = parent.items.every(c => c.checked)
  // 只要有一个选中，父级就算选中 (或者你想要全选才算选中，通常是只要有子级选中，父级就显示选中态，这里简化为全选联动)
  // 逻辑：如果所有子项都选中，父项选中；否则不选中 (严格模式)
  // 如果想要"部分选中"状态，需要复杂的样式，这里按"全选才中"或"点击父级全选"处理
  parent.checked = allChecked
}

// 4. 组全选状态判断
function isGroupAllChecked(group: PermGroup) {
  return group.children.every(parent =>
    parent.checked && parent.items.every(child => child.checked)
  )
}

// 5. 点击组全选
function toggleGroupAll(groupIndex: number) {
  const group = permissionGroups.value[groupIndex]
  const currentStatus = isGroupAllChecked(group)
  const targetStatus = !currentStatus
  group.children.forEach((parent) => {
    parent.checked = targetStatus
    parent.items.forEach(child => child.checked = targetStatus)
  })
}

// --- 业务逻辑 ---

// 1. 获取列表
async function fetchList() {
  try {
    const res = await getRuleList(storeId.value)
    if (res && res.code === 0) {
      roleList.value = res.data || []
    } else {
      uni.showToast({ title: res.msg || '获取失败', icon: 'none' })
    }
  } catch (e) {
    console.error(e)
    uni.showToast({ title: '网络错误', icon: 'none' })
  }
}

// 2. 点击新增
function handleAdd() {
  formData.id = undefined
  formData.name = ''
  formData.sort = ''
  formData.remark = ''
  formData.tenantId = tenantId.value

  initPermissions() // 重置权限勾选
  showEditPopup.value = true
}

// 3. 点击编辑
function handleEdit(item: RoleListResponse) {
  formData.id = item.id
  formData.name = item.name
  formData.sort = item.sort
  formData.remark = item.remark || ''
  formData.tenantId = item.tenantId

  initPermissions() // 这里暂时只能重置，等后续有权限接口再回显
  showEditPopup.value = true
}

// 4. 执行保存 (新增或编辑)
async function saveRole() {
  // 简单校验
  if (!formData.name) {
    uni.showToast({ title: '请输入角色名称', icon: 'none' })
    return
  }
  if (!formData.sort) {
    uni.showToast({ title: '请输入显示顺序', icon: 'none' })
    return
  }

  // 构造请求参数
  const params: RoleAdd = {
    // 只有编辑时传 ID
    ...(formData.id ? { id: formData.id } : {}),
    name: formData.name,
    sort: Number(formData.sort),
    storeId: Number(storeId.value),
    remark: formData.remark,
    // tenantId: formData.tenantId,

    // === 核心需求：权限列表和通知权限默认传 22 ===
    authList: [22],
    notifyAuthList: [22]
  }

  try {
    let res: any
    if (formData.id) {
      // 编辑接口
      console.log('正在编辑:', params)
      res = await editRole(params)
    } else {
      // 新增接口
      console.log('正在新增:', params)
      res = await addRole(params)
    }

    // 处理响应 (根据你的 request 封装，可能直接返回 boolean 或 {code:0})
    // 假设 request 返回的直接是 boolean，或者 {code: 0}
    if (res || (res && res?.code === 0)) {
      uni.showToast({ title: '保存成功', icon: 'success' })
      showEditPopup.value = false
      fetchList() // 刷新列表
    } else {
      uni.showToast({ title: res?.msg || '保存失败', icon: 'none' })
    }
  } catch (e) {
    console.error('保存异常:', e)
    uni.showToast({ title: '请求失败', icon: 'none' })
  }
}

// 5. 删除逻辑
function handleDelete(item: any) {
  currentItem.value = item
  showDeleteModal.value = true
}

async function confirmDelete() {
  try {
    // 接口要求传入对象 { id: xxx }
    const res = await deleteRole({ id: currentItem.value.id } as any) as any

    if (res || (res && res.code === 0)) {
      isDelete.value = true
      deleteRuleResMsg.value = '删除成功'
      fetchList() // 刷新列表
    } else {
      isDelete.value = false
      deleteRuleResMsg.value = res?.msg || '删除失败'
    }
    deleteRuleRes.value = true // 显示结果弹窗
  } catch (e: any) {
    isDelete.value = false
    deleteRuleResMsg.value = e.msg || '删除异常'
    deleteRuleRes.value = true
  } finally {
    showDeleteModal.value = false
  }
}

function isDeleteFun() {
  deleteRuleRes.value = false
}

// --- 生命周期 ---
onLoad((options) => {
  if (options && options.storeId) {
    storeId.value = Number(options.storeId)
  }
  fetchList()
})
</script>

<template>
  <view class="container">
    <Navbar title="角色管理" :back="true" />
    <view class="page-wrapper">
      <view class="content">
        <view class="role-list">
          <view v-for="(item, index) in roleList" :key="index" class="role-card">
            <view class="card-left">
              <view class="role-name">{{ item.name }}</view>
              <view class="role-info">
                <text class="label">权限</text>
                <text class="value">{{ item.authList?.[0] ?? '0' }}项</text>
                <text class="label ml">通知</text>
                <text class="value">{{ item.notifyAuthList?.[0] ?? '0' }}项</text>
              </view>
              <view v-if="item.remark" class="role-remark">
                备注: {{ item.remark }}
              </view>
            </view>

            <view class="card-right">
              <view v-if="item.sort === 1" class="system-tag">系统内置</view>
              <view v-else class="action-btns">
                <view class="btn edit" @click.stop="handleEdit(item)">编辑</view>
                <view class="btn del" @click.stop="handleDelete(item)">删除</view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="footer-action">
      <button class="add-btn" @click="handleAdd">新增角色</button>
    </view>

    <upWindow v-model:show="showDeleteModal" title="温馨提示" content="确定要删除该角色吗？" desc="删除后无法恢复" confirm-text="确定删除"
      @confirm="confirmDelete" />

    <upWindow v-model:show="deleteRuleRes" title="系统提示" :content="isDelete ? '删除成功' : '删除失败'" :desc="deleteRuleResMsg"
      confirm-text="好的" @confirm="isDeleteFun" />

    <ActionPopup v-model:visible="showEditPopup" :title="formData.id ? '编辑角色' : '新增角色'" confirm-text="保存"
      @confirm="saveRole">
      <view class="popup-scroll-content">
        <view class="section-header">
          <view class="highlighter" />
          <text class="title-text">角色信息</text>
        </view>

        <view class="card">
          <view class="form-group">
            <view class="label-row">角色名称</view>
            <view class="input-box">
              <input v-model="formData.name" type="text" placeholder="请输入" placeholder-class="input-placeholder">
            </view>
          </view>
          <view class="form-group">
            <view class="label-row">显示顺序</view>
            <view class="input-box">
              <input v-model="formData.sort" type="number" placeholder="请输入数字 (1为系统保留)"
                placeholder-class="input-placeholder">
            </view>
          </view>
          <view class="form-group">
            <view class="label-row">备注说明</view>
            <view class="input-box">
              <textarea v-model="formData.remark" class="multi-line-input" auto-height placeholder="请输入"
                placeholder-class="input-placeholder" />
            </view>
          </view>
        </view>

        <template v-for="(group, gIndex) in permissionGroups" :key="gIndex">
          <view class="section-header mt-20">
            <view class="highlighter" />
            <text class="title-text">{{ group.groupName }}</text>
          </view>

          <view class="card perm-card">
            <view class="perm-header">
              <text class="ph-title">操作权限</text>
              <view class="select-all-box" @click="toggleGroupAll(gIndex)">
                <text>全选</text>
                <view class="custom-checkbox" :class="{ checked: isGroupAllChecked(group) }">
                  <view v-if="isGroupAllChecked(group)" class="checkmark" />
                </view>
              </view>
            </view>

            <view class="perm-tree">
              <view v-for="(parent, pIndex) in group.children" :key="pIndex" class="tree-node">
                <view class="node-row">
                  <view class="arrow-area" @click="toggleExpand(parent)">
                    <text class="arrow" :class="{ expanded: parent.expanded }">▶</text>
                  </view>

                  <view class="custom-checkbox" :class="{ checked: parent.checked }" @click="toggleParentCheck(parent)">
                    <view v-if="parent.checked" class="checkmark" />
                  </view>

                  <text class="node-text" @click="toggleExpand(parent)">{{ parent.name }}</text>
                </view>

                <view v-if="parent.expanded && parent.items && parent.items.length > 0" class="node-children">
                  <view v-for="(child, cIndex) in parent.items" :key="cIndex" class="child-row"
                    @click="toggleChildCheck(child, parent)">
                    <view class="custom-checkbox" :class="{ checked: child.checked }">
                      <view v-if="child.checked" class="checkmark" />
                    </view>
                    <text class="child-text">{{ child.name }}</text>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </template>
      </view>
    </ActionPopup>
  </view>
</template>

<style lang="scss">
page {
  background: rgba(245, 245, 245, 1);
}
</style>

<style lang="scss">
page {
  background: rgba(245, 245, 245, 1);
}
</style>

<style lang="scss" scoped>
// 变量定义
$text-main: rgba(56, 56, 56, 1);
$text-light: rgba(128, 128, 128, 1);
$bg-white: #fff;
$bg-grey: rgba(245, 245, 245, 1);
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

// --- 列表卡片样式 (保持原样) ---
.role-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px 12px;
  margin-bottom: 12px;
  display: flex;
  justify-content: space-between;
  /* 关键点1：去掉 align-items: flex-start; 或者显式写 stretch */
  align-items: stretch;

  .card-left {
    flex: 1;
    margin-right: 10px;

    .role-name {
      font-size: 16px;
      color: $text-main;
      margin-bottom: 8px;
    }

    .role-info {
      font-size: 13px;
      color: $text-main;
      margin-bottom: 6px;

      .label {
        margin-right: 4px;
      }

      .ml {
        margin-left: 15px;
      }

      .value {
        color: #A6A6A6;
      }
    }

    .role-remark {
      font-size: 12px;
      color: #999;
      margin-top: 4px;
    }
  }

  .card-right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: center;
    min-width: 70px;

    .system-tag {
      padding: 4px 10px;
      border-radius: 13px;
      background: rgba(255, 232, 227, 1);
      font-size: 13px;
      color: rgba(212, 48, 48, 1);
      white-space: nowrap;
    }

    // 按钮容器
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

// ==========================================
// === 弹窗内部样式 (移植自 shopInfoEdit) ===
// ==========================================

.popup-scroll-content {
  padding: 10px 4px;
}

.mt-20 {
  margin-top: 20px;
}

// 1. 标题样式
.section-header {
  position: relative;
  height: 28px;
  margin-bottom: 12px;
  margin-left: 4px;
  display: inline-block;

  .title-text {
    position: relative;
    z-index: 2;
    font-size: 18px;
    font-weight: 700;
    color: $text-main;
    line-height: 28px;
  }

  .highlighter {
    position: absolute;
    bottom: 2px;
    left: 0;
    width: 100%;
    height: 10px;
    opacity: 1;
    border-radius: 20px;
    background: linear-gradient(93.18deg, rgba(255, 210, 218, 0) 0%, rgba(252, 240, 129, 1) 50%, rgba(255, 235, 59, 1) 100%);
    z-index: 1;
  }
}

// 2. 卡片与表单
.card {
  background: $bg-white;
  border-radius: 8px;
  padding: 15px 16px;
  margin-bottom: 12px;
}

.form-group {
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }

  .label-row {
    font-size: 14px;
    font-weight: 700;
    color: $text-main;
    margin-bottom: 8px;
    margin-left: 4px;
  }

  .input-box {
    width: 100%;
    background: $bg-grey;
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

    .multi-line-input {
      width: 100%;
      font-size: 14px;
      color: #000;
      min-height: 60px;
    }
  }
}

::v-deep .input-placeholder {
  color: #ccc;
  font-weight: 400;
}

// 3. 权限树样式
.perm-card {
  padding: 0 16px 16px 16px; // 调整padding
}

.perm-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f5f5f5;
  margin-bottom: 10px;

  .ph-title {
    font-size: 14px;
    font-weight: 700;
    color: $text-main;
  }

  .select-all-box {
    display: flex;
    align-items: center;
    font-size: 12px;
    color: #666;

    text {
      margin-right: 6px;
    }
  }
}

// 自定义复选框 (Strict requirement: 15x15, radius 2px, white bg, gray border)
.custom-checkbox {
  width: 15px;
  height: 15px;
  border-radius: 2px;
  background: #fff;
  border: 1px solid rgba(153, 153, 153, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &.checked {
    background: $theme-yellow;
    border-color: $theme-yellow;

    .checkmark {
      width: 8px;
      height: 4px;
      border-left: 1.5px solid #333;
      border-bottom: 1.5px solid #333;
      transform: rotate(-45deg) translate(1px, -1px);
    }
  }
}

.perm-tree {
  .tree-node {
    margin-bottom: 10px;

    .node-row {
      display: flex;
      align-items: center;
      height: 32px;

      .arrow-area {
        width: 24px;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: flex-start;

        .arrow {
          font-size: 10px;
          color: #999;
          transition: transform 0.2s;

          &.expanded {
            transform: rotate(90deg);
          }
        }
      }

      .custom-checkbox {
        margin-right: 8px;
      }

      .node-text {
        font-size: 14px;
        color: #333;
      }
    }

    .node-children {
      padding-left: 32px; // 缩进

      .child-row {
        display: flex;
        align-items: center;
        height: 32px;

        .custom-checkbox {
          margin-right: 8px;
        }

        .child-text {
          font-size: 13px;
          color: #666;
        }
      }
    }
  }
}

// 底部按钮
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