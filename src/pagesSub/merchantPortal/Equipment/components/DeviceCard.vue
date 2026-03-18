<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
	info: {
		type: Object,
		default: () => ({})
	},
	isShared: {
		type: Boolean,
		default: false
	},
	showRoomList: {
		type: Boolean,
		default: false
	}
})

const emits = defineEmits(['toggle', 'delete', 'more', 'toggle-disabled'])

// 判断是否显示更多按钮（智能门锁、摄像头、云喇叭、红外控制）
const showMore = computed(() => {
	const type = props.info.type || ''
	return type.includes('智能门锁') || type.includes('摄像') || type.includes('喇叭') || type.includes('红外')
})

// 判断是否显示开关
const showSwitch = computed(() => {
	const type = props.info.type || ''
	// 不显示的设备类型：摄像头、云喇叭、红外控制、扫码机、倒计时
	const noSwitchTypes = ['摄像', '喇叭', '红外', '扫码', '倒计时']
	return !noSwitchTypes.some(t => type.includes(t))
})

// 判断是否使用按钮代替开关（一次性动作类设备）
const useButton = computed(() => {
	const type = props.info.type || ''
	return type.includes('小票机')
})

// 获取开关按钮文字
const switchText = computed(() => {
	const type = props.info.type || ''
	// 智能锁 → 开锁
	if (type.includes('智能门锁')) return '开锁'
	// 磁力锁 → 开门
	if (type.includes('磁力锁')) return '开门'
	// 人脸识别 → 开门
	if (type.includes('人脸识别')) return '开门'
	// 网关 → 开放入网
	if (type.includes('网关')) return '开放入网'
	// 小票机 → 测试
	if (type.includes('小票机')) return '测试'
	// 电控、灯孔 → 开关
	if (type.includes('电控') || type.includes('灯孔')) return '开关'
	// 默认 → 开关
	return '开关'
})

function handleButtonClick() {
	if (!props.info.isOnline) {
		emits('toggle-disabled', props.info)
		return
	}
	emits('toggle', props.info)
}

function toggleSwitch(e: { detail: { value: boolean } }) {
	emits('toggle', { ...props.info, isOpen: e.detail.value })
}

function handleSwitchAreaClick() {
	if (!props.info.isOnline) {
		emits('toggle-disabled', props.info)
	}
}

function onDelete() {
	emits('delete', props.info)
}

function onMore() {
	emits('more', props.info)
}
</script>

<template>
	<!-- 设备卡片 -->
	<view class="device-card" :class="{ 'is-shared': isShared }">
		<view v-if="isShared" class="ribbon-wrapper">
			<view class="ribbon-content">共用</view>
		</view>

		<view class="card-main">
			<view class="left-box">
				<image class="device-img" src="https://img.js.design/assets/img/647327676bd57be525ac8e80.png"
					mode="aspectFill" />

				<view class="status-tag" :class="{ offline: !info.isOnline }">
					{{ info.isOnline ? '在线' : '离线' }}
				</view>

				<view class="type-tag">{{ info.type }}</view>
			</view>

			<view class="center-info">
				<view class="code-row">
					<text class="code">{{ info.code || '--' }}</text>
					<view v-if="info.tag" class="tag-pill">{{ info.tag }}</view>
				</view>
				<view class="name-row">
					{{ info.name }}
				</view>
			</view>

			<view v-if="showSwitch && useButton" class="mid-action-btn" @click.stop="handleButtonClick">
				<view class="action-btn-inner" :class="{ disabled: !info.isOnline }">{{ switchText }}</view>
			</view>

			<view v-else-if="showSwitch" class="mid-switch" @click.stop="handleSwitchAreaClick">
				<switch
					:checked="info.isOpen"
					color="#43CF7C"
					:disabled="!info.isOnline"
					@change="toggleSwitch"
				/>
				<text>{{ switchText }}</text>
			</view>

			<view class="right-action">
				<view class="close-icon" @click.stop="onDelete" />
				<view v-if="showMore" class="bottom-slot">
					<slot name="action-bottom">
						<text class="more-text" @click.stop="onMore">更多</text>
					</slot>
				</view>
			</view>
		</view>

		<!-- 场地列表 -->
		<view v-if="showRoomList && info.rooms && info.rooms.length" class="room-list">
			<view v-for="(room, index) in info.rooms" :key="index" class="room-tag">
				{{ room }}
			</view>
		</view>
		<!-- 场地列表下方操作按钮 -->
		<view v-if="showRoomList" class="action-after-rooms">
			<slot name="action-after-rooms">
				<text v-if="showMore" class="more-text" @click.stop="onMore">更多</text>
			</slot>
		</view>
	</view>
</template>

<style lang="scss" scoped>
.device-card {
	position: relative;
	background: #FFFFFF;
	border-radius: 8px;
	/* 默认内边距 */
	padding: 8px;
	margin-bottom: 8px;
	overflow: hidden;

	&.is-shared {
		padding: 8px;
	}

	.card-main {
		display: flex;
		height: 70px;
		align-items: center;
	}

	/* 左侧图片区域 */
	.left-box {
		width: 70px;
		height: 70px;
		border-radius: 8px;
		position: relative;
		overflow: hidden;
		flex-shrink: 0;

		.device-img {
			width: 100%;
			height: 100%;
		}

		.status-tag {
			position: absolute;
			top: 0;
			right: 0;
			width: 35px;
			height: 15px;
			background: rgba(175, 224, 92, 1);
			border-radius: 0px 8px 0px 8px;
			font-size: 8px;
			color: #000;
			display: flex;
			align-items: center;
			justify-content: center;
			z-index: 2;

			&.offline {
				background: rgba(255, 128, 128, 1);
			}
		}

		.type-tag {
			position: absolute;
			bottom: 0;
			left: 0;
			width: 100%;
			height: 17px;
			background: rgba(128, 128, 128, 1);
			color: #FFF;
			font-size: 10px;
			display: flex;
			align-items: center;
			justify-content: center;
			border-radius: 0 0 8px 8px;
		}
	}

	/* 中间信息 */
	.center-info {
		flex: 1;
		padding-left: 12px;
		display: flex;
		flex-direction: column;
		justify-content: center;
		margin-right: 4px;
		overflow: hidden;
		min-width: 0;

		.code-row {
			display: flex;
			align-items: center;
			margin-bottom: 4px;

			.code {
				font-size: 14px;
				color: rgba(56, 56, 56, 1);
				margin-right: 6px;
				white-space: nowrap;
			}

			.tag-pill {
				background: rgba(255, 235, 59, 1);
				border-radius: 42px;
				padding: 2px 8px;
				font-size: 10px;
				color: #333;
				white-space: nowrap;
				flex-shrink: 0;
			}
		}

		.name-row {
			font-size: 12px;
			color: rgba(56, 56, 56, 1);
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
	}

	/* 中间按钮（小票机等一次性动作） */
	.mid-action-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 60px;
		flex-shrink: 0;
		margin-right: 10px;

		.action-btn-inner {
			padding: 6px 14px;
			background: #FFF100;
			border-radius: 14px;
			font-size: 12px;
			color: #333;
			white-space: nowrap;

			&.disabled {
				opacity: 0.5;
			}
		}
	}

	/* 中间开关 */
	.mid-switch {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		width: 60px;
		flex-shrink: 0;
		margin-right: 10px;
		position: relative;
		z-index: 2;

		switch {
			transform: scale(0.9);
		}

		>text {
			font-size: 12px;
			color: rgba(56, 56, 56, 1);
			margin-top: 4px;
		}
	}

	/* 右侧操作 */
	.right-action {
		width: 39px;
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		justify-content: space-between;
		padding-top: 2px;
		padding-bottom: 2px;
		flex-shrink: 0;

		.close-icon {
			width: 20px;
			height: 20px;
			background: url('https://img.js.design/assets/img/68fb3d18bad414f8197a7f45.png#2d4a7860a93203106881aa6fb7369b10') no-repeat center / contain;
		}

		.bottom-slot {
			.more-text {
				font-size: 12px;
				color: rgba(128, 128, 128, 1);
			}
		}
	}

	/* 场地列表 - 两列布局 */
	.room-list {
		margin-top: 8px;
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 7px;

		.room-tag {
			height: 20px;
			line-height: 18px;
			padding: 0 4px;
			background: #FFFFFF;
			border: 1px solid rgba(255, 195, 0, 1);
			border-radius: 4px;
			font-size: 12px;
			color: rgba(51, 51, 51, 1);
			text-align: center;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}
	}

	/* 场地列表下方操作按钮 */
	.action-after-rooms {
		display: flex;
		justify-content: flex-end;
		margin-top: 8px;
		padding-right: 2px;
	}

	/* 修改点：角标容器与样式 */
	.ribbon-wrapper {
		position: absolute;
		top: 0;
		left: 0;
		width: 40px; // 容器限制显示区域
		height: 40px;
		overflow: hidden; // 切割出三角形效果
		z-index: 2;
	}

	.ribbon-content {
		position: absolute;
		top: 5px;
		left: -20px;
		width: 70px;
		height: 15px; // 约等于 14.85px
		line-height: 15px;
		background: rgba(166, 166, 166, 1);
		transform: rotate(-45deg);
		color: #FFF;
		font-size: 10px;
		font-weight: 700;
		text-align: center;
		box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
	}
}
</style>
