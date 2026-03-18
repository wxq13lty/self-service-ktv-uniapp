<script setup lang="ts">
	defineProps({
		info: { type: Object, default: () => ({}) }
	})
</script>

<template>
	<!-- 余额流水 -->
	<view class="balance-item">
		<view class="bill-main">
			<view class="row row-1">
				<view class="left">
					<image src="@/static/image/my/point/store_icon.png" class="icon" mode="aspectFit" />
					<text class="text">门店：{{ info.storeName }}</text>
				</view>
				<text class="rightmoney" :class="info.amount > 0 ? 'text-green' : 'text-red'">
					{{ info.amount > 0 ? '+' : '' }}{{ info.amount }}元
				</text>
			</view>

			<view class="row row-2">
				<text class="left">时间：{{ info.time }}</text>
				<text class="right type">{{ info.balanceType }}</text>
			</view>

			<view class="row row-3">
				<text class="left">类型：{{ info.type }}</text>
			</view>

			<view class="row row-4">
				<text class="left ellipsis">备注：{{ info.remark }}</text>
			</view>
		</view>

		<view class="bill-footer">
			<text class="balance-text">当前余额：{{ info.currentBalance }}元</text>
		</view>
	</view>
</template>

<style lang="scss" scoped>
	.balance-item {
		background-color: #FFFFFF;
		border-radius: 8px;
		margin-bottom: 10px;
		padding: 12px 12px 8px 12px;
		box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);

		.bill-main {
			.row {
				display: flex;
				justify-content: space-between;
				align-items: center;
				margin-bottom: 6px;
				line-height: 1;

				.left {
					font-size: 14px;
					color: #333;
					display: flex;
					align-items: center;
				}

				&.row-1 {
					margin-bottom: 8px;

					.icon {
						width: 18px;
						height: 18px;
						margin-right: 4px;
					}

					.rightmoney {
						font-size: 16px;
						font-weight: 700;

						&.text-red {
							color: #FC4848;
						}

						&.text-green {
							color: #A5D63F;
						}
					}
				}

				&.row-2 {
					.left {
						font-size: 12px;
						color: #999;
					}

					.type {
						font-size: 12px;
						color: #999;
					}
				}

				&.row-3,
				&.row-4 {
					.left {
						font-size: 12px;
						color: #666;
					}
				}

				.ellipsis {
					max-width: 80%;
					white-space: nowrap;
					overflow: hidden;
					text-overflow: ellipsis;
					display: block;
				}
			}
		}

		.bill-footer {
			border-top: 1px solid #f5f5f5;
			padding-top: 8px;
			margin-top: 4px;
			text-align: right;

			.balance-text {
				font-size: 12px;
				color: #999;
			}
		}
	}
</style>