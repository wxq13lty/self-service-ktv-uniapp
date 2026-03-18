<script setup lang="ts">
import type { InvoiceTitle, invoiceTitleRequest, InvoiceTitleResponse } from '@/api/types/invoice'
import { onShow } from '@dcloudio/uni-app'
import { reactive, ref } from 'vue'
import { addInvoiceTitle, deleteInvoiceTitle, getInvoiceTitleList, updateInvoiceTitle } from '@/api/invoice'
import Navbar from '@/components/navbar/navbar.vue'

// --- 类型定义 ---
interface HeaderItem extends InvoiceTitle {
	id?: number
	type: 0 | 1 // 0: 个人, 1: 单位
	taxId: string
	taxName: string
	taxEmail: string
	remark?: string
	[key: string]: string | number | undefined
}

// --- 数据 ---
const list = ref<HeaderItem[]>([])
const total = ref<number>(0)
const showModal = ref(false)

const formData = reactive<HeaderItem>({
	taxEmail: '',
	taxName: '',
	type: 1,
	taxId: '',
	remark: ''
})

const request = ref<invoiceTitleRequest>(({
	page: 1,
	size: 10,
	remark: '',
	taxEmail: '',
	taxId: '',
	taxName: '',
	type: undefined
}))

// --- 方法 ---
function openModal() {
	// 重置表单
	formData.type = 1
	formData.taxName = ''
	formData.taxId = ''
	formData.taxEmail = ''
	formData.remark = ''
	delete formData.id
	showModal.value = true
}

function closeModal() {
	showModal.value = false
}

function switchType(type: 0 | 1) {
	formData.type = type
}

function handleEdit(item: HeaderItem) {
	openModal()
	// 回填数据逻辑...
	formData.taxName = item.taxName || ''
	formData.type = item.type
	formData.taxId = item.taxId
	formData.remark = item.remark || ''
	formData.taxEmail = item.taxEmail || ''
	formData.id = item.id
}

function handleDelete(id: number) {
	uni.showModal({
		title: '提示',
		content: '确定删除该抬头吗？',
		success: (res) => {
			if (res.confirm) {
				uni.showLoading({
					title: '删除中'
				})
				deleteInvoiceTitle({ id }).then(() => {
					uni.showToast({
						title: '删除成功',
						icon: 'none'
					})
					getData(1)
				}).catch((e: any) => {
					uni.showToast({
						title: e.msg || '删除失败',
						icon: 'none'
					})
				}).finally(() => {
					uni.hideLoading()
				})
			}
		}
	})
}

async function handleSave() {
	// 简单校验
	const noInput = {
		taxName: '请输入发票抬头',
		taxId: '请输入纳税人识别号',
		taxEmail: '请输入邮箱'
	}
	type NoInputKey = keyof typeof noInput
	for (const item in formData) {
		// 如果是一下几个为空则必填 除了 remark 和 id
		// 1. taxName 2. taxId 3.taxEmail
		if (item in noInput && !formData[item as NoInputKey] && item !== 'remark' && item !== 'id') {
			if (item === 'taxId' && formData[item] === '' && formData.type === 0) { // 如果类型是个人type === 0 则不校验识别号 taxId
				continue
			}
			uni.showToast({
				title: noInput[item as NoInputKey],
				icon: 'none'
			})
			return
		}
	}
	uni.showLoading({
		title: '保存中'
	})
	const isEdit = !!formData.id
	try {
		if (isEdit) {
			await updateInvoiceTitle(formData)
		} else {
			await addInvoiceTitle(formData)
		}
		uni.showToast({
			title: isEdit ? '编辑成功' : '添加成功',
			icon: 'none'
		})
		await getData(1)
	} catch (e: any) {
		uni.showToast({
			title: e.msg || '保存失败',
			icon: 'none'
		})
	} finally {
		uni.hideLoading()
	}
	closeModal()
}

async function getData(page: number | undefined = undefined) {
	if (page !== undefined) {
		request.value.page = page
	}
	if (list.value.length >= total.value && total.value !== 0 && page === undefined) {
		return uni.showToast({ title: '没有更多了', icon: 'none' })
	}
	uni.showLoading({
		title: '加载中'
	})
	try {
		const { data } = await getInvoiceTitleList(request.value)
		if (data && data?.records.length > 0) {
			if (page === 1) {
				list.value = data.records as HeaderItem[]
			} else {
				list.value.push(...(data.records as HeaderItem[]))
			}
			total.value = data.total
			request.value.page++
		}
	} catch (e: any) {
		uni.showToast({
			title: e.msg || '获取数据失败！',
			icon: 'none'
		})
	} finally {
		uni.hideLoading()
	}
}

// --- 生命周期 ---
onShow(() => {
	getData(1)
})
</script>

<template>
	<view class="page-container">
		<Navbar :back="true" title="发票抬头" />
		<scroll-view v-if="list.length > 0" :scroll-y="true" class="content-scroll" :scroll-top="50"
			:lower-threshold="50" @scrolltolower="getData()">
			<view class="header-list">
				<view v-for="(item) in list" :key="item.id" class="header-card">
					<view class="card-info">
						<view class="info-row row-name">{{ item.taxName }}</view>
						<view class="info-row row-text">类型：{{ item.type === 0 ? '个人' : '单位' }}</view>
						<view class="info-row row-text">税号：{{ item.taxId }}</view>
					</view>

					<view class="divider" />

					<view class="card-actions">
						<view class="action-item" @click="handleEdit(item)">
							<view class="icon icon-edit" />
							<text class="action-text">编辑</text>
						</view>
						<view class="action-item" @click="handleDelete(item.id!)">
							<view class="icon icon-del" />
							<text class="action-text">删除</text>
						</view>
					</view>
				</view>

				<view class="limit-tip">—— 最多可添加36条发票抬头 ——</view>
			</view>
		</scroll-view>
		<template v-else>
			<view class="empty">暂无数据</view>
		</template>

		<view class="footer-area">
			<view class="add-btn" @click="openModal">新增抬头发票</view>
		</view>

		<view v-if="showModal" class="modal-mask" @click="closeModal">
			<view class="modal-panel" @click.stop>
				<view class="modal-header">
					<text class="title">{{ formData.id ? '编辑抬头' : '新增抬头' }}</text>
					<view class="close-icon" @click="closeModal">×</view>
				</view>

				<view class="form-container">
					<view class="form-item column-layout">
						<view class="label-row">
							<text class="required">*</text>
							<text class="label">抬头类型</text>
						</view>
						<view class="type-switch">
							<view class="switch-btn" :class="{ active: formData.type === 0 }" @click="switchType(0)">
								个人/事业单位
							</view>
							<view class="switch-btn" :class="{ active: formData.type === 1 }" @click="switchType(1)">
								单位
							</view>
						</view>
					</view>

					<view class="form-item row-layout underline">
						<view class="label-row">
							<text class="required">*</text>
							<text class="label">发票抬头</text>
						</view>
						<input v-model="formData.taxName" class="input" type="text" placeholder="请输入发票抬头"
							placeholder-class="placeholder">
					</view>

					<view class="form-item row-layout underline">
						<view class="label-row">
							<text class="required">*</text>
							<text class="label">纳税人识别号</text>
						</view>
						<input v-model="formData.taxId" class="input" type="text" placeholder="请输入纳税人识别号"
							placeholder-class="placeholder">
					</view>

					<view class="form-item row-layout underline">
						<view class="label-row">
							<text class="required">*</text>
							<text class="label">收票人邮箱</text>
						</view>
						<input v-model="formData.taxEmail" class="input" type="text" placeholder="请输入"
							placeholder-class="placeholder">
					</view>

					<view class="form-item column-layout no-border">
						<view class="label-row">
							<text class="label label-remark">备注说明</text>
						</view>
						<textarea v-model="formData.remark" class="textarea" placeholder="请输入您的备注"
							placeholder-class="placeholder" />
					</view>
				</view>

				<view class="modal-footer">
					<view class="modal-btn cancel" @click="closeModal">取消</view>
					<view class="modal-btn confirm" @click="handleSave">确定</view>
				</view>
			</view>
		</view>
	</view>
</template>

<style lang="scss">
.placeholder {
	color: rgba(166, 166, 166, 1);
}
</style>

<style lang="scss" scoped>
/* 颜色变量 */
$bg-gray: #F5F5F5;
$bg-yellow: #FDF100;
$text-main: rgba(56, 56, 56, 1);
$text-sub: rgba(150, 150, 150, 1);
$border-color: rgba(0, 76, 23, 0.06);

.empty {
	width: 100%;
	height: 100%;
	display: flex;
	justify-content: center;
	align-items: center;
	flex-direction: column;
	color: $text-sub;
}

.page-container {
	height: 100vh;
	display: flex;
	flex-direction: column;
	background-color: $bg-gray;
	overflow: hidden;

}

.yellow-bg {
	height: 15px;
	background: $bg-yellow;
	width: 100%;
	flex-shrink: 0;
}

/* 列表滚动区 */
.content-scroll {
	flex: 1;
	height: 0;
	padding-bottom: calc(65px + var(safe-area-inset-bottom));
	/* 兼容 iOS < 11.2 */
	padding-bottom: calc(65px + env(safe-area-inset-bottom));
	/* 兼容 iOS >= 11.2 */

	.header-list {
		padding: 12px;
		margin-top: 22px;

		/* 卡片样式 */
		.header-card {
			background: #fff;
			border-radius: 6px;
			padding: 6px 12px;
			margin-bottom: 10px;

			.card-info {
				padding-bottom: 6px;

				.info-row {
					height: 24px;
					display: flex;
					align-items: center;
					line-height: 24px;
				}

				.row-name {
					font-size: 16px;
					font-weight: 700;
					color: $text-main;
				}

				.row-text {
					font-size: 14px;
					font-weight: 400;
					color: $text-main;
				}
			}

			.divider {
				height: 1px;
				background-color: #F5F5F5;
				width: 100%;
				margin: 0px 0 4px 0;
			}

			.card-actions {
				display: flex;
				justify-content: flex-end;
				align-items: center;
				height: 24px;

				.action-item {
					display: flex;
					align-items: center;
					margin-left: 20px; // 编辑和删除间距

					.icon {
						width: 18px;
						height: 18px;
						background-size: cover;
						margin-right: 4px;
					}

					.icon-edit {
						background-image: url('https://img.js.design/assets/img/68f8a024ba276a0e8a0e455a.png#91dfb3aa38547805c9208d4244bbad44');
					}

					.icon-del {
						background-image: url('https://img.js.design/assets/img/68ea2748c3a1ea0264725e8d.png#3d5393651c1828cbe3713b462d3da930');
					}

					.action-text {
						font-size: 12px;
						color: $text-sub;
						line-height: 17px;
					}
				}
			}
		}

		.limit-tip {
			text-align: center;
			font-size: 12px;
			color: $text-sub;
			margin-top: 8px;
			margin-bottom: 20px;
		}
	}
}

/* 底部按钮区 */
.footer-area {
	position: fixed;
	bottom: 0;
	left: 0;
	width: 100%;
	padding: 10px 0 30px 0; // 适配 iPhone X 底部
	background: transparent; // 透明，让按钮悬浮感或者根据UI调整背景
	display: flex;
	justify-content: center;
	pointer-events: none; // 穿透，避免挡住内容，但按钮要开启

	.add-btn {
		pointer-events: auto;
		width: 183px;
		height: 45px;
		opacity: 1;
		border-radius: 8px;
		background: linear-gradient(270deg, rgba(253, 241, 0, 1) 0%, rgba(255, 250, 207, 1) 100%);
		text-align: center;
		line-height: 45px;
		font-size: 16px;
		font-weight: 500;
		color: $uni-color-text-black;
		box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
	}
}

/* 弹窗样式 */
.modal-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.5);
	z-index: 999;
	display: flex;
	justify-content: flex-end; // 底部对齐
	flex-direction: column;
}

.modal-panel {
	width: 100%;
	height: 539px;
	background: linear-gradient(180deg, #FDF100 0%, #FFFFFF 100%);
	border-radius: 16px 16px 0 0;
	padding: 16px 16px 13px 16px; // 左侧padding调整为16，UI说是26但一般对称好看点，这里用box-sizing
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	position: relative;

	.modal-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 16px;

		.title {
			font-size: 24px;
			font-weight: 700;
			color: $text-main;
		}

		.close-icon {
			font-size: 28px;
			color: #333;
			background: transparent;
			line-height: 1;
			font-weight: 300;
			width: auto;
			height: auto;
			border-radius: 0;
		}
	}

	/* 表单白色容器 */
	.form-container {
		width: 100%;
		height: 402px;
		background: #fff;
		border-radius: 8px;
		box-shadow: 0px 2px 6.6px rgba(0, 145, 58, 0.06);
		padding: 16px;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;

		.form-item {
			display: flex;
			margin-bottom: 12px;

			&.column-layout {
				flex-direction: column;

				// 上下结构时，输入框/按钮组可能需要margin-top
				.type-switch,
				.textarea {
					margin-top: 8px;
				}
			}

			&.row-layout {
				flex-direction: row; // 左右结构
				align-items: center; // 垂直居中

				.label-row {
					// width: 110px; // 固定左侧宽度，防止不对齐
					margin-bottom: 0; // 覆盖默认
					flex-shrink: 0;
				}

				.input {
					margin-left: 20px;
					flex: 1; // 占据剩余空间
					font-size: 14px;
					font-weight: 500;
					letter-spacing: 0px;
					line-height: 16px;
					color: rgba(51, 51, 51, 1);
				}
			}

			&.underline {
				border-bottom: 1px solid rgba(0, 76, 23, 0.06);
				padding-bottom: 8px;
			}

			&.no-border {
				border-bottom: none;
			}

			.label-row {
				display: flex;
				align-items: center;

				.required {
					color: rgba(212, 48, 48, 1);
					font-size: 14px;
					margin-right: 4px;
				}

				.label {
					color: rgba(102, 102, 102, 1);
					font-size: 14px;

					&.label-remark {
						margin-left: 10px;
					}
				}
			}

			.type-switch {
				display: flex;
				gap: 12px;

				.switch-btn {
					width: 140px;
					height: 37px;
					background: rgba(229, 229, 229, 1);
					border-radius: 4px;
					display: flex;
					justify-content: center;
					align-items: center;
					font-size: 14px;
					color: $text-main;

					&.active {
						background: rgba(253, 241, 0, 1);
					}
				}
			}

			.input {
				font-size: 14px;
				color: $text-main;
				height: 30px;
			}

			.textarea {
				width: 100%;
				height: 100px;
				background: rgba(247, 247, 247, 1);
				border-radius: 4px;
				padding: 10px;
				box-sizing: border-box;
				font-size: 14px;
			}
		}
	}

	.modal-footer {
		display: flex;
		justify-content: space-between;
		margin-top: 10px;

		.modal-btn {
			width: 48%;
			height: 40px;
			border-radius: 20px;
			display: flex;
			justify-content: center;
			align-items: center;
			font-size: 14px;

			&.cancel {
				background: #e5e5e5;
				color: #666;
			}

			&.confirm {
				background: #FDF100;
				color: $text-main;
			}
		}
	}
}
</style>