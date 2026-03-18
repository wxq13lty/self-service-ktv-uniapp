<script setup lang="ts">
import EmptyState from '@/components/emptyState/emptyState.vue'

defineProps({
	visible: { type: Boolean, default: false },
	title: { type: String, default: '标题' },
	// 修改2：默认左对齐 'left'
	titleAlign: { type: String, default: 'left' },
	cancelText: { type: String, default: '取消' },
	confirmText: { type: String, default: '确定' },
	showFooter: { type: Boolean, default: true },
	// 修改3：接收空状态判断
	isEmpty: { type: Boolean, default: false },
	// 默认空状态文字，外部可不传
	emptyText: { type: String, default: '暂无数据' }
})

const emits = defineEmits(['update:visible', 'confirm', 'close'])

function close() {
	emits('update:visible', false)
	emits('close')
}

function confirm() {
	emits('confirm')
}
</script>

<template>
	<view v-if="visible" class="popup-mask" @click="close" @touchmove.stop.prevent>
		<view class="popup-content" :class="{ show: visible }" @click.stop>
			<view class="popup-header" :class="{ 'custom-header': $slots.header }">
				<template v-if="$slots.header">
					<slot name="header" />
				</template>
				<template v-else>
					<view class="title-box" :class="[`align-${titleAlign}`]">
						<text class="title">{{ title }}</text>
					</view>
				</template>

				<view class="close-btn" @click="close">×</view>
			</view>

			<scroll-view scroll-y class="popup-body">
				<view v-if="isEmpty" class="internal-empty-wrap">
					<EmptyState :text="emptyText" />
				</view>
				<slot v-else />
			</scroll-view>

			<view v-if="showFooter && !isEmpty" class="footer-btns">
				<view v-if="cancelText" class="btn cancel-btn" @click="close">{{ cancelText }}</view>
				<view class="btn confirm-btn" :class="{ 'full-width': !cancelText }" @click="confirm">
					{{ confirmText }}
				</view>
			</view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
.popup-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.5);
	z-index: 999;
	display: flex;
	align-items: flex-end;
	justify-content: center;
}

.popup-content {
	width: 100%;
	background: linear-gradient(0deg, rgba(245, 245, 245, 1) 50%, rgba(253, 241, 0, 1) 100%);
	border-radius: 16px 16px 0 0;
	padding: 0 12px 16px 12px;
	padding-bottom: calc(16px + constant(safe-area-inset-bottom));
	padding-bottom: calc(16px + env(safe-area-inset-bottom));
	box-sizing: border-box;
	display: flex;
	flex-direction: column;

	.popup-header {
		position: relative;
		flex-shrink: 0;
		height: 56px;
		display: flex;
		align-items: center;
		margin-top: 30px;

		.title-box {
			flex: 1;
			display: flex;
			align-items: center;
			height: 100%;

			// 修改4：左对齐样式
			&.align-left {
				justify-content: flex-start;
				padding-left: 4px;
			}

			&.align-center {
				justify-content: center;
			}

			// 修改5：字体大小固定为 24px
			.title {
				font-size: 24px;
				font-weight: 700;
				color: rgba(56, 56, 56, 1);
			}
		}

		.close-btn {
			position: absolute;
			right: 0;
			top: 50%;
			transform: translateY(-50%);
			font-size: 24px;
			color: #666;
			padding: 10px;
			line-height: 1;
			z-index: 10;
		}
	}

	.popup-body {
		max-height: 60vh;
		min-height: 150px;
		margin-bottom: 12px;

		.internal-empty-wrap {
			height: 100%;
			min-height: 200px;
			display: flex;
			align-items: center;
			justify-content: center;
		}
	}

	.footer-btns {
		display: flex;
		justify-content: space-between;
		margin-top: 10px;

		.btn {
			width: 46%;
			height: 44px;
			line-height: 44px;
			text-align: center;
			border-radius: 8px;
			font-size: 15px;
			color: #383838;

			&.cancel-btn {
				background: linear-gradient(90deg, rgba(232, 232, 232, 1) 0%, rgba(212, 212, 212, 1) 100%);
			}

			&.confirm-btn {
				background: linear-gradient(90deg, rgba(255, 242, 128, 1) 0%, rgba(255, 230, 0, 1) 100%);
				font-weight: 700;

				&.full-width {
					width: 100%;
				}
			}
		}
	}
}
</style>