<script setup>
	import {
		computed
	} from 'vue'

	const props = defineProps({
		type: {
			type: String,
			default: 'money'
		},
		status: {
			type: Number,
			default: 1
		}, // 1:可使用, 2:已使用, 3:已过期
		value: {
			type: [Number, String],
			default: ''
		},
		unit: {
			type: String,
			default: ''
		},
		unitPosition: {
			type: String,
			default: 'left'
		},
		imageUrl: {
			type: String,
			default: ''
		},
		condition: {
			type: String,
			default: ''
		},
		title: {
			type: String,
			default: ''
		},
		subtitle: {
			type: String,
			default: ''
		},
		limitRule: {
			type: String,
			default: ''
		},
		validDate: {
			type: String,
			default: ''
		},
		rule: {
			type: String,
			default: ''
		},
		tagText: {
			type: String,
			default: ''
		}
	})

	const cardBackground = computed(() => {
		// 1. 已过期 (灰色) -> 透明度 0.5
		if (props.status === 3) {
			return 'linear-gradient(180deg, rgba(56, 56, 56, 0.5) 0%, rgba(128, 128, 128, 0.5) 100%)'
		}

		// 2. 满减券
		if (props.type === 'money') {
			if (props.status === 2) // 已使用 -> 透明度 0.5
				return 'linear-gradient(180deg, rgba(214, 162, 242, 0.5) 0%, rgba(160, 135, 199, 0.5) 100%)'
			return 'linear-gradient(270deg, rgba(214, 162, 242, 1) 0%, rgba(194, 161, 247, 1) 100%)'
		}

		// 3. 商品券
		if (props.type === 'product') {
			if (props.status === 2)
				return 'linear-gradient(180deg, rgba(252, 185, 69, 0.5) 0%, rgba(250, 181, 132, 0.5) 100%)'
			return 'linear-gradient(180deg, rgba(252, 185, 69, 1) 0%, rgba(250, 181, 132, 1) 100%)'
		}

		// 4. 加时券
		if (props.type === 'time') {
			if (props.status === 2)
				return 'linear-gradient(180deg, rgba(90, 200, 215, 0.5) 0%, rgba(40, 170, 190, 0.5) 100%)'
			return 'linear-gradient(180deg, rgba(107, 226, 242, 1) 0%, rgba(50, 197, 215, 1) 100%)'
		}

		return '#ccc'
	})
</script>

<template>
	<view class="coupon-container">
		<view class="coupon-card" :class="[`status-${status}`, { 'gray-tag': status === 3 }]"
			:style="{ background: cardBackground }">
<view class="card-left" :class="{ 'has-img': !!imageUrl }">
				<image v-if="imageUrl" :src="imageUrl" mode="aspectFill" class="left-bg-img" />

				<view v-else class="left-content">
					<view class="value-row">
						<text v-if="unit && unitPosition === 'left'" class="unit">{{ unit }}</text>
						<text class="num">{{ value }}</text>
						<text v-if="unit && unitPosition === 'right'" class="unit">{{ unit }}</text>
					</view>
					<text class="condition">{{ condition }}</text>
				</view>
			</view>

			<view class="card-dashed-line" />

			<view class="card-right">
				<view class="info-top">
					<view class="title">{{ title }}</view>
					<view class="subtitle">{{ subtitle }}</view>
				</view>

				<view v-if="limitRule" class="info-middle">
					<text>{{ limitRule }}</text>
				</view>

				<view class="info-bottom">
					<text class="date">有效期至{{ validDate }}</text>

					<view v-if="status === 2" class="bottom-right-tip">
						<text>使用规则</text>
						<text class="arrow">></text>
					</view>
					<text v-else class="rule-text">{{ rule }}</text>
				</view>

				<view v-if="status !== 1" class="status-stamp">
					<view class="stamp-circle">
						<text class="stamp-text">{{ status === 2 ? '已使用' : '已过期' }}</text>
					</view>
				</view>
			</view>

			<view v-if="tagText" class="tag-wrapper">
				<image src="@/static/image/my/voucher.png" class="tag-img" />
				<text class="tag-font">{{ tagText }}</text>
			</view>
</view>
	</view>
</template>

<style lang="scss" scoped>
	.coupon-container {
		padding-top: 8px;
		margin-bottom: 4px;
		box-sizing: border-box;
		width: 100%;
	}

	.coupon-card {
		width: 100%;
		height: 110px;
		border-radius: 8px;
		display: flex;
		position: relative;
		overflow: hidden;
		color: #fff;
		box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.15);

		/* --- 凹陷真透明修复版 --- 
		   原理：分别画两个圆，分别放置在顶部和底部
		   126px 必须严格对应 .card-left 的宽度
		*/
		-webkit-mask-image:
			radial-gradient(circle at 126px 0, transparent 6px, #000 6.5px),
			radial-gradient(circle at 126px 100%, transparent 6px, #000 6.5px);
		-webkit-mask-size: 100% 51%;
		-webkit-mask-repeat: no-repeat;
		-webkit-mask-position: top, bottom;

		/* 兼容标准写法 */
		mask-image:
			radial-gradient(circle at 126px 0, transparent 6px, #000 6.5px),
			radial-gradient(circle at 126px 100%, transparent 6px, #000 6.5px);
		mask-size: 100% 51%;
		mask-repeat: no-repeat;
		mask-position: top, bottom;
	}

	/* --- 左侧区域 --- */
	.card-left {
		width: 126px;
		/* 宽度固定，对应 mask 坐标 */
		height: 100%;
		flex-shrink: 0;
		/* 禁止被压缩，这很重要 */
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		box-sizing: border-box;
		padding: 11px;

		&.has-img {
			padding: 0;
		}

		.left-bg-img {
			border-radius: 8px 0 0 8px;
			width: 100%;
			height: 100%;
		}

		.left-content {
			display: flex;
			flex-direction: column;
			align-items: center;

			.value-row {
				display: flex;
				align-items: baseline;
				font-weight: 700;

				.num {
					font-size: 39px;
					line-height: 1;
				}

				.unit {
					font-size: 32px;
					margin-right: 4px;
				}
			}

			.condition {
				font-size: 10px;
				font-weight: 400;
				opacity: 0.9;
				margin-top: 4px;
				text-align: center;
				line-height: 1.4;
			}
		}
	}

	/* --- 虚线 --- */
	.card-dashed-line {
		position: relative;
		width: 1px;
		height: 100%;
		border-left: 1px dashed rgba(255, 255, 255, 0.6);
	}

	/* --- 右侧区域 --- */
	.card-right {
		flex: 1;
		padding: 17px 12px 12px 17px;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		align-items: flex-start;
		position: relative;

		.info-top {
			text-align: left;
			margin-top: 5px;
			width: 100%;

			.title {
				font-size: 16px;
				font-weight: 700;
				line-height: 1.2;
			}

			.subtitle {
				font-size: 10px;
				font-weight: 400;
				opacity: 0.9;
				margin-top: 4px;
			}
		}

		.info-middle {
			width: 100%;
			font-size: 10px;
			opacity: 0.9;
			margin-bottom: 2px;
		}

		.info-bottom {
			display: flex;
			justify-content: space-between;
			align-items: flex-end;
			font-size: 10px;
			font-weight: 400;
			opacity: 0.8;
			line-height: 1;
			width: 100%;

			.bottom-right-tip {
				display: flex;
				align-items: center;

				.arrow {
					margin-left: 2px;
					font-family: monospace;
				}
			}
		}
	}

	/* --- 右上角角标 --- */
	.tag-wrapper {
		position: absolute;
		top: -2px;
		right: -4px;
		width: 48px;
		height: 52px;
		z-index: 2;

		.tag-img {
			width: 100%;
			height: 100%;
			display: block;
			/* 默认正常显示 */
		}

		.tag-font {
			position: absolute;
			top: 10px;
			right: -6px;
			width: 100%;
			text-align: center;
			font-size: 11px;
			font-weight: 500;
			color: rgb(254, 88, 64);
			/* 默认红色文字 */
			transform: rotate(49deg);
			transform-origin: center center;
		}
	}

	/* --- 状态 2(已使用) & 3(已过期) 的特殊样式 --- */
	.gray-tag {
		.tag-img {
			/* 图片变黑白 + 0.5 透明度 */
			filter: grayscale(100%);
			opacity: 0.5;
		}

		.tag-font {
			/* 文字变白 + 不透明(看得清) */
			color: #fff !important;
			opacity: 1;
		}
	}

	/* --- 状态印章 --- */
	.status-stamp {
		position: absolute;
		right: 20px;
		top: 50%;
		transform: translateY(-50%);
		z-index: 1;
		opacity: 0.8;

		.stamp-circle {
			width: 50px;
			height: 50px;
			border: 2px solid #fff;
			border-radius: 50%;
			display: flex;
			align-items: center;
			justify-content: center;
			transform: rotate(-30deg);

			.stamp-text {
				font-size: 12px;
				font-weight: bold;
				color: #fff;
			}
		}
	}
</style>