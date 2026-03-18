<script setup>
defineProps({
	// 控制显示隐藏
	show: {
		type: Boolean,
		default: false
	},
	// 标题
	title: {
		type: String,
		default: '温馨提示'
	},
	// 第一行内容 
	content: {
		type: String,
		default: ''
	},
	// 第二行黄色提示内容
	desc: {
		type: String,
		default: ''
	},
	// 提示文字对齐方式: center | left
	align: {
		type: String,
		default: 'center' // 默认居中，
	},
	// 按钮文字
	cancelText: {
		type: String,
		default: '取消'
	},
	confirmText: {
		type: String,
		default: '确定'
	}
})

const emit = defineEmits(['update:show', 'confirm', 'cancel'])

function onCancel() {
	emit('update:show', false)
	emit('cancel')
}

function onConfirm() {
	// 注意：点击确定通常需要父组件处理业务逻辑，是否关闭弹窗由父组件控制
	emit('confirm')
}
</script>

<template>
	<view v-if="show" class="mask" @touchmove.stop.prevent>
		<view class="popup-container">
			<view class="pop-title">{{ title }}</view>

			<view class="pop-content" :style="{ textAlign: align }">
				<block v-if="!content">
					<slot />
				</block>

				<block v-else>
					<view class="text-main" :class="[(desc || $slots.extra) ? 'text-main-compact' : 'text-main-single']">
						{{ content }}
					</view>

					<view v-if="desc" class="text-desc">
						{{ desc }}
					</view>

					<view v-if="$slots.extra" class="content-extra">
						<slot name="extra" />
					</view>
				</block>
			</view>

			<view class="pop-footer">
				<view class="btn cancel" @click="onCancel">{{ cancelText }}</view>
				<view class="line" />
				<view class="btn confirm" @click="onConfirm">{{ confirmText }}</view>
			</view>
		</view>
	</view>
</template>

<style scoped lang="scss">
.mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background-color: rgba(0, 0, 0, 0.5);
	z-index: 999;
	display: flex;
	align-items: center;
	justify-content: center;
}

/* 弹窗主体 */
.popup-container {
	width: 355px;
	/* 固定宽度 */
	background-color: #FFFFFF;
	border-radius: 10px;
	opacity: 1;
	display: flex;
	flex-direction: column;
	overflow: hidden;
}

/* --- 顶部 --- */
.pop-title {
	margin-top: 24px;
	font-size: 17px;
	font-weight: 700;
	letter-spacing: 0px;
	line-height: 17px;
	color: rgba(56, 56, 56, 1);
	text-align: center;
	/* 标题始终居中 */
}

/* --- 中间内容区 --- */
.pop-content {
	padding: 0 40px;
	/* 左右40px内边距 */
	box-sizing: border-box;
	font-size: 15px;
	/* 默认字号 */
}

/* 第一行文字：通用样式 */
.text-main {
	color: rgba(128, 128, 128, 1);
	line-height: 1.5;
	word-wrap: break-word;
}

/* 样式1：只有一行文字时，30px 上下边距 */
.text-main-single {
	margin-top: 30px;
	margin-bottom: 30px;
}

.text-main-compact {
	margin-top: 30px;
	margin-bottom: 12px;
}

/* 第二行文字：琥珀色/金黄色 */
.text-desc {
	font-size: 15px;
	line-height: 17px;
	/* 题目要求 */
	color: $uni-color-amber;
	margin-bottom: 12px;
	/* 保持间距 */
}

/* 第三行：操作部分插槽容器 */
.content-extra {
	margin-top: 7px;
	margin-bottom: 12px;
	min-height: 25px;
	display: flex;
	align-items: center;
	justify-content: center;
}

/* --- 底部 --- */
.pop-footer {
	height: 50px;
	display: flex;
	border-top: 1px solid rgba(0, 0, 0, 0.1);
	/* 细边框 */
}

.btn {
	flex: 1;
	height: 50px;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 17px;
	background-color: #fff;
}

/* 取消按钮 */
.cancel {
	color: rgba(128, 128, 128, 1);
	border-bottom-left-radius: 10px;
}

/* 确认按钮 */
.confirm {
	color: $uni-color-amber;
	/* 琥珀色/金黄色 */
	font-weight: 500;
	border-bottom-right-radius: 10px;
}

/* 中间分割线 */
.line {
	width: 1px;
	height: 50px;
	background-color: rgba(0, 0, 0, 0.1);
}

/* 点击态反馈 (可选) */
.btn:active {
	background-color: #f9f9f9;
}
</style>