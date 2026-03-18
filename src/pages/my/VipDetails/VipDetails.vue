<script setup lang="ts">
	import { ref } from 'vue'
	import MemberCard from '@/components/my/memberCard/memberCard.vue'
	import Navbar from '@/components/navbar/navbar.vue'
	import {ImageInfo} from "@/utils/ImageInfo";
	// 模拟用户数据
	const userInfo = ref({
		phone: '18888888888'
	})

	// 当前用户的会员等级 (用于高亮显示)
	// 0:非会员, 1:白银, 2:黄金, 3:钻石, 4:黑钻
	const currentLevel = ref(1)
	// 权益列表数据
	const rightsList = ref([
		{
			level: 0,
			name: '非会员',
			discount: '无折扣',
			storage: '30天有效',
			vipIcon: false,
			color: 'rgba(102, 102, 102, 1)',
			image: ImageInfo.ImageVip1
		},
		{
			level: 1,
			name: '白银',
			discount: '9.8折',
			storage: '延后5天',
			vipIcon: true,
			color: 'rgba(42, 116, 141, 1)',
			image: ImageInfo.ImageVip2
		},
		{
			level: 2,
			name: '黄金',
			discount: '9.5折',
			storage: '延后10天',
			vipIcon: true,
			color: 'rgba(159, 83, 0, 1)',
			image: ImageInfo.ImageVip3
		},
		{
			level: 3,
			name: '钻石',
			discount: '9.2折',
			storage: '延后20天',
			vipIcon: true,
			color: 'rgba(85, 75, 249, 1)',
			image: ImageInfo.ImageVip4
		},
		{
			level: 4,
			name: '黑钻',
			discount: '9折',
			storage: '延后30天',
			vipIcon: true,
			color: 'rgba(56, 56, 56, 1)',
			image: ImageInfo.ImageVip5
		}
	])
</script>

<template>
	<Navbar title="会员详情" :back="true" />
	<view class="yellowBg" />
	<view class="page-wrapper">
		<view class="content">
			<view class="memberDetails">
				<image class="menberPhoto"
					src="https://img.js.design/assets/img/68da4145c16bba9bcc4e84bc.jpg#d229de94acb7512994dd56d114b1777c"
					mode="" />
				<view class="menberContend">
					<view class="contentTitle">
						唛氪KTV.成都天府店
					</view>
					<view class="memberInfo">
						<image class="loaction" src="@/static/image/my/aboutMy/location.png" mode="" />
						<text>四川省成都市郫都区红光街道徐独路626附201...</text>
					</view>
				</view>
				<view class="changeMember">
					<text>切换门店</text>
				</view>
			</view>

			<view class="card-container-wrapper">
				<MemberCard :user-id="userInfo ? userInfo.phone : null" />
			</view>

			<view class="rights-card">
				<view class="rights-title">
					<text>会员权益</text>
				</view>

				<view class="rights-table">
					<view class="header-row table-row">
						<text class="col col-1">会员等级</text>
						<text class="col col-2">专属折扣</text>
						<text class="col col-3">商品存取</text>
						<text class="col col-4">尊享VIP标识</text>
					</view>

					<view v-for="(item, index) in rightsList" :key="index" class="body-row table-row"
						:class="{ 'active-row': currentLevel === item.level }">
<view class="col col-1 icon-col">
							<image class="tier-icon" :src="item.image" mode="aspectFit"
								:style="{ opacity: item.level === 0 ? 0.5 : 1 }" />

							<text :style="{ color: item.color }">{{ item.name }}</text>
						</view>
						<text class="col col-2" :style="{ color: item.color }">{{ item.discount }}</text>
						<text class="col col-3" :style="{ color: item.color }">{{ item.storage }}</text>
						<text class="col col-4" :style="{ color: item.color }">{{ item.vipIcon ? '有' : '无' }}</text>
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
	.yellowBg {
		height: 100px;
		opacity: 1;
		background: #FDF100;
	}

	.page-wrapper {
		background-color: transparent;
		box-sizing: border-box;
		padding: 12px;
		padding-bottom: calc(env(safe-area-inset-bottom) + 15px);
		position: relative;
		z-index: 2;
		display: flex;
		flex-direction: column;
		justify-items: center;

		.content {
			// background-color: red; // 调试用，已移除
			// height: 100px;
			margin-top: -100px;

			/* 门店信息头部 */
			.memberDetails {
				height: 68px;
				border-radius: 8px;
				background-color: $uni-color-bg-write;
				box-sizing: border-box;
				padding: 8px;
				display: flex;
				align-items: center;
				margin-bottom: 10px; // 稍微有点间距

				.menberPhoto {
					width: 50px;
					height: 50px;
					border-radius: 4px;
				}

				.menberContend {
					flex: 1;
					margin-left: 12px; // 稍微调整间距适配
					display: flex;
					flex-direction: column;

					.contentTitle {
						font-size: 14px;
						font-weight: 700;
						color: $uni-color-text-black;
					}

					.memberInfo {
						display: flex;
						align-items: center;
						margin-top: 4px;

						.loaction {
							width: 14px;
							height: 14px;
							flex-shrink: 0;
						}

						>text {
							margin-left: 3px;
							line-height: 14px;
							font-size: 10px;
							font-weight: 400;
							color: $uni-color-dark-gray;
							// 增加文字截断
							overflow: hidden;
							text-overflow: ellipsis;
							white-space: nowrap;
							max-width: 180px;
						}
					}
				}

				.changeMember {
					width: 80px; // 稍微调小一点宽度适配
					height: 30px;
					background-color: $uni-color-yellow;
					border-radius: 154px;
					display: flex;
					justify-content: center;
					align-items: center;
					flex-shrink: 0;

					>text {
						font-size: 12px;
						font-weight: 500;
						color: $uni-color-black;
					}
				}
			}

			/* 会员卡片容器 */
			.card-container-wrapper {
				width: 100%;
				// MemberCard 组件内部可能有 margin，这里微调
			}

			/* 会员权益表格卡片 */
			.rights-card {
				margin-top: 15px; // 上边距 30px (设计稿) -> 这里的相对距离调整
				min-height: 283px;
				border-radius: 8px;
				background: rgba(255, 255, 255, 1);
				box-shadow: 0px 0px 8px rgba(0, 0, 0, 0.05); // 稍微淡一点的阴影
				display: flex;
				flex-direction: column;

				.rights-title {
					height: 42px;
					border-radius: 8px 8px 0px 0px;
					background: rgba(253, 241, 0, 1);
					box-sizing: border-box;
					padding: 9px 16px;
					display: flex;
					align-items: center;

					>text {
						font-size: 18px;
						font-weight: 700;
						line-height: 24.7px;
						color: rgba(18, 18, 18, 1);
					}
				}

				.rights-table {
					padding: 10px 0; // 表格上下的内边距
					display: flex;
					flex-direction: column;
					align-items: center;

					.table-row {
						width: 100%;
						height: 34px;
						display: flex;
						align-items: center;
						justify-content: space-around;
						box-sizing: border-box;
						padding: 0 10px;

						/* 列宽分配 */
						.col {
							text-align: center;
							font-size: 12px;
							flex: 1;

							&.col-1 {
								// flex: 1.2; // 第一列稍宽
								display: flex;
								align-items: center;
								justify-content: center;
							}
						}

						&.header-row {
							margin-bottom: 5px;

							.col {
								font-size: 14px;
								font-weight: 700;
								color: rgba(51, 51, 51, 1);
							}
						}

						.icon-col {
							.tier-icon {
								width: 18.69px;
								height: 19.37px;
								margin-right: 4px;
								background-color: #eee; // 占位灰底，有图后可去掉
								border-radius: 50%;
							}
						}

						/* --- 特殊的高亮样式 (当前等级) --- */
						&.active-row {
							height: 48px; // 高度增加
							width: 106%; // 宽度增加，超出父容器 (100% + 左右延伸)
							margin: 5px -3%; // 负边距实现向外延伸

							border-radius: 50px;
							background: linear-gradient(270deg, rgba(237, 242, 243, 1) 0%, rgba(203, 226, 232, 1) 100%);
							border-bottom: 1px solid rgba(238, 238, 238, 1);
							box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.25);

							position: relative;
							z-index: 1; // 确保浮在其他行上面

							// 高亮行文字稍微加大一点点可选
							.col {
								font-weight: 500;
							}
						}
					}
				}
			}
		}
	}
</style>