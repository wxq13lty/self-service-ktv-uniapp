<script setup lang="ts">
import { ref } from 'vue'
import Navbar from '@/components/navbar/navbar.vue'
import dsfIcon from '@/static/image/merchantPortal/venues/dsf.png'
// --- 顶部平台数据 ---
const currentPlatform = ref('mtdp') // 默认选中美团点评
const verifyCode = ref('')
// 平台配置
const platforms = [
	{ key: 'douyin', icon: 'https://img.js.design/assets/img/69165c6337bf0cc7b9c85c64.png#a600498b3de173e3344ac48d3f47d43a' },
	{ key: 'jd', icon: 'https://img.js.design/assets/img/6487cfbd410bf7bc5968b833.png#23a4efee35a26952af7ae409af486e2c' },
	{ key: 'kuaishou', icon: 'https://img.js.design/assets/img/66179b4f68c6f7fe02665e6e.png#18c0f23bd78f7b042aae5f87a4486df1' },
	{ key: 'map', icon: 'https://img.js.design/assets/img/69169815d56431f9d60f98a0.png#31ccba0fde56de613e58b32fd3252066' },
	{ key: 'xhs', icon: 'https://img.js.design/assets/img/6285e395ef78de3fbc857a92.png#b5aa59637f82c05e8d9af769f25ada2a' },
	{ key: 'third', icon: dsfIcon }
]

// --- 日期选择 ---
const startDate = ref('2025-10-17')
const endDate = ref('2025-11-17')

function bindStartDateChange(e: any) {
	startDate.value = e.detail.value
}
function bindEndDateChange(e: any) {
	endDate.value = e.detail.value
}

// --- 列表数据 ---
// statusKey: pending | completed | cancelled | settled
const recordList = ref([
	{
		platform: 'mtdp',
		name: '团购券名称团购券名称团购券名称',
		statusText: '待完成',
		statusKey: 'pending',
		productId: '126545645687898978',
		code: '656589123156456564',
		time: '2025-12-11 12:30'
	},
	{
		platform: 'douyin',
		name: '团购券名称团购券名称团购券名称',
		statusText: '已完成',
		statusKey: 'completed',
		productId: '126545645687898978',
		code: '656589123156456564',
		time: '2025-12-11 12:30'
	},
	{
		platform: 'douyin',
		name: '团购券名称团购券名称团购券名称',
		statusText: '已取消',
		statusKey: 'cancelled',
		productId: '126545645687898978',
		code: '656589123156456564',
		time: '2025-12-11 12:30'
	},
	{
		platform: 'map',
		name: '团购券名称团购券名称团购券名称',
		statusText: '已结算',
		statusKey: 'settled',
		productId: '126545645687898978',
		code: '656589123156456564',
		time: '2025-12-11 12:30'
	}
])

// 辅助函数：根据key获取列表图标
function getPlatformIcon(key: string) {
	if (key === 'mtdp') return 'https://img.js.design/assets/img/69165c52b5e8b987e5dcee74.png#19143fb0eced85783813bd5fc344dcb3' // 简单用美团图标代替组合图用于列表
	const item = platforms.find(p => p.key === key)
	return item ? item.icon : ''
}

function handleVerify() {
	uni.showToast({ title: '点击核销', icon: 'none' })
}
</script>

<template>
	<view class="container">
		<Navbar title="团购核销" :back="true" />
		<view class="page-wrapper">
			<view class="content">
				<view class="verify-card">
					<view class="platform-row">
						<view class="platform-item mt-dp" :class="{ active: currentPlatform === 'mtdp' }"
							@click="currentPlatform = 'mtdp'">
							<view class="icon-group">
								<view class="icon mt" />
								<view class="icon dp" />
							</view>
							<view v-if="currentPlatform === 'mtdp'" class="check-badge">
								<view class="checkmark" />
							</view>
						</view>

						<view v-for="(item, index) in platforms" :key="index" class="platform-item circle"
							:class="{ active: currentPlatform === item.key }" @click="currentPlatform = item.key">
							<image :src="item.icon" class="circle-icon" />
						</view>
					</view>

					<view class="input-section">
						<input v-model="verifyCode" type="text" class="code-input" placeholder="点击输入/粘贴团购券码"
							placeholder-class="placeholder-style">
						<image class="scan-icon" src="@/static/image/merchantPortal/venues/scans.png" mode="" />
					</view>

					<view class="helper-text">本功能为辅助门店核销团购券，并不产生实际订单。</view>

					<view class="verify-btn" @click="handleVerify">核销验券</view>
				</view>

				<view class="filter-header">
					<view class="title-box">
						<view class="highlighter" />
						<text class="title-text">操作记录</text>
					</view>

					<view class="date-picker-row">
						<picker class="pickerBox" mode="date" :value="startDate" @change="bindStartDateChange">
							<view class="date-display">
								{{ startDate }}
								<image class="calendar-icon-css" src="@/static/image/merchantPortal/commencement/date.png" />
							</view>
						</picker>
						<text class="separator">—</text>
						<picker class="pickerBox" mode="date" :value="endDate" @change="bindEndDateChange">
							<view class="date-display">
								{{ endDate }}
								<image class="calendar-icon-css" src="@/static/image/merchantPortal/commencement/date.png" />
							</view>
						</picker>
					</view>
				</view>

				<view class="record-list">
					<view v-for="(item, index) in recordList" :key="index" class="record-card">
						<view class="card-header">
							<view class="left">
								<image :src="getPlatformIcon(item.platform)" class="p-icon" />
								<text class="p-name">{{ item.name }}</text>
							</view>
							<view class="status-tag" :class="item.statusKey">
								{{ item.statusText }}
							</view>
						</view>

						<view class="card-body">
							<view class="info-row">
								<text class="label">商品ID</text>
								<text class="val">{{ item.productId }}</text>
							</view>
							<view class="info-row">
								<text class="label">券码</text>
								<text class="val">{{ item.code }}</text>
							</view>
							<view class="info-row">
								<text class="label">核销时间</text>
								<text class="val">{{ item.time }}</text>
							</view>
						</view>
					</view>
				</view>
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
.page-wrapper {
	padding: 12px;
	padding-bottom: 40px;
}

// 1. 顶部核销卡片
.verify-card {
	height: 224px;
	background: $uni-color-bg-write;
	border-radius: 8px;
	padding: 16px 13px;
	box-sizing: border-box;
	margin-bottom: 20px;

	.platform-row {
		display: flex;
		align-items: center;
		gap: 7px;
		overflow-x: auto;

		// 美团/点评 组合按钮
		.platform-item.mt-dp {
			width: 56px;
			height: 40px;
			border-radius: 5px;
			background: transparent; // 默认透明
			position: relative;
			display: flex;
			align-items: center;
			justify-content: center;
			transition: all 0.2s;
			flex-shrink: 0;

			.icon-group {
				position: relative;
				width: 100%;
				height: 100%;

				.icon {
					position: absolute;
					width: 30px;
					height: 30px;
					border-radius: 50%;
					border: 0.5px solid $uni-color-bg-write;
					background-size: cover;
				}

				.mt {
					background-image: url('https://img.js.design/assets/img/69165c52b5e8b987e5dcee74.png#19143fb0eced85783813bd5fc344dcb3');
					z-index: 2;
					top: 5px;
					left: 4px;
				}

				.dp {
					background-image: url('https://img.js.design/assets/img/69165c59bad414f8190423ff.png#17eeec2024a0d90d9b0ab29ff9ddc2d9');
					z-index: 1;
					bottom: 5px;
					right: 4px;
				}
			}

			// 选中状态
			&.active {
				background: $uni-color-yellow;

				.check-badge {
					position: absolute;
					bottom: 0;
					right: 0;
					width: 11px;
					height: 10px;
					background: rgba(31, 154, 79, 1);
					border-radius: 3px 0px 5px 0px;
					z-index: 3;
					display: flex;
					align-items: center;
					justify-content: center;

					.checkmark {
						width: 6px;
						height: 3px; // 模拟勾选形状
						border-left: 1px solid $uni-color-bg-write;
						border-bottom: 1px solid $uni-color-bg-write;
						transform: rotate(-45deg) translate(1px, -1px);
					}
				}
			}
		}

		// 圆形图标
		.platform-item.circle {
			width: 40px;
			height: 40px;
			display: flex;
			align-items: center;
			justify-content: center;
			border-radius: 5px;
			flex-shrink: 0;

			.circle-icon {
				width: 30px;
				height: 30px;
				border-radius: 50%;
			}

			&.active {
				background: rgba(253, 241, 0, 0.3); // 简单的选中反馈
			}
		}
	}

	// 输入框
	.input-section {
		margin-top: 23px;
		height: 37px;
		background: rgba(242, 242, 242, 1);
		border-radius: 60px;
		padding: 0 17px;
		display: flex;
		align-items: center;
		justify-content: space-between;

		.code-input {
			flex: 1;
			font-size: 14px;
			height: 100%;
		}

		.scan-icon {
			width: 16px;
			height: 15px;
			// border-radius: 2px;
			position: relative;

			&::after {
				content: '';
				position: absolute;
				top: 50%;
				left: 0;
				right: 0;
				height: 1px;
				background: $uni-color-midulle-gray;
			}
		}
	}

	::v-deep .placeholder-style {
		color: rgba(0, 0, 0, 0.4);
		font-size: 14px;
	}

	.helper-text {
		margin-top: 11px;
		font-size: 12px;
		color: rgba(0, 0, 0, 0.5);
		margin-bottom: 20px;
		text-align: center;
	}

	.verify-btn {
		height: 40px;
		background: $uni-color-yellow;
		border-radius: 8px;
		font-size: 16px;
		font-weight: 400;
		color: #000;
		display: flex;
		align-items: center;
		justify-content: center;
	}
}

// 2. 筛选栏
.filter-header {
	box-sizing: border-box;
	padding: 0 12px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 12px;

	.title-box {
		position: relative;
		height: 26px;

		.title-text {
			position: relative;
			z-index: 2;
			font-size: 18px;
			font-weight: 700;
			color: rgba(0, 0, 0, 1);
		}

		.highlighter {
			position: absolute;
			bottom: 2px;
			left: 0;
			width: 100%;
			height: 8px;
			background: linear-gradient(0deg, rgba(255, 235, 59, 1) 0%, rgba(255, 235, 59, 0) 100%);
			border-radius: 20px;
			z-index: 1;
		}
	}

	.date-picker-row {
		display: flex;
		align-items: center;
		widows: 110px;
		// background: $uni-color-bg-write;
		border-radius: 15px;

		.pickerBox {
			height: 30px;
			opacity: 1;
			border-radius: 8px;
			background: rgba(255, 255, 255, 1);
			box-sizing: border-box;
			padding: 4px 5px;
		}

		.date-display {
			margin-left: auto;
			font-size: 14px;
			font-weight: 400;
			color: rgba(0, 0, 0, 0.7);
			display: flex;
			align-items: center;

			.calendar-icon-css {
				width: 18px;
				height: 18px;
				margin-left: 4px;
			}
		}

		.separator {
			margin: 0 4px;
			color: #999;
			font-size: 12px;
		}
	}
}

// 3. 记录列表
.record-card {
	background: $uni-color-bg-write;
	border-radius: 8px;
	padding: 10px 15px;
	margin-bottom: 12px;
	box-sizing: border-box;

	.card-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;

		.left {
			display: flex;
			align-items: center;

			.p-icon {
				width: 30px;
				height: 30px;
				border-radius: 50%;
			}

			.p-name {
				font-size: 14px;
				font-weight: 500;
				color: rgba(0, 0, 0, 1);
				margin-left: 7px;
				max-width: 180px;
				overflow: hidden;
				white-space: nowrap;
				text-overflow: ellipsis;
			}
		}

		.status-tag {
			width: 70px;
			height: 24px;
			border-radius: 0px 8px 0px 8px;
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 14px;
			font-weight: 400;
			color: #000;

			&.pending {
				background: $uni-color-yellow;
			}

			// 待完成-黄
			&.completed {
				background: rgba(175, 224, 92, 1);
			}

			// 已完成-绿
			&.cancelled {
				background: rgba(166, 166, 166, 1);
				color: $uni-color-bg-write;
			}

			// 已取消-灰
			&.settled {
				background: rgba(224, 224, 224, 1);
			}

			// 已结算-浅灰
		}
	}

	.card-body {
		margin-top: 11px;
		padding-right: 15px; // 补回右间距

		.info-row {
			display: flex;
			justify-content: space-between;
			height: 18px;
			line-height: 18px;
			font-size: 12px;
			color: rgba(0, 0, 0, 0.7);
			margin-bottom: 4px;

			.val {
				font-weight: 400;
			}
		}
	}
}
</style>