<script setup lang="ts">
	import { ref } from 'vue'
	import Navbar from '@/components/navbar/navbar.vue'

	// 模拟数据
	const detailsList = ref([
		{
			title: '百威啤酒',
			desc: '积分兑换',
			time: '2025-12-14 19:03',
			points: -668
		},
		{
			title: '咦氪KTV-天府店',
			desc: '小包 (6-10人)',
			time: '2025-12-14 19:03',
			points: 668
		},
		{
			title: '百威啤酒',
			desc: '积分兑换',
			time: '2025-12-14 19:03',
			points: -668
		},
		{
			title: '百威啤酒',
			desc: '积分兑换',
			time: '2025-12-14 19:03',
			points: -668
		}
	])
</script>

<template>
	<Navbar title="使用明细" :back="true" />
	<view class="page-wrapper">
		<view class="content">
			<view class="detailsList">
				<view v-for="(item, index) in detailsList" :key="index" class="list-card">
					<view class="card-left">
						<text class="left-top">{{ item.title }}</text>
						<text class="card-type">{{ item.desc }}</text>
						<text class="card-time">{{ item.time }}</text>
					</view>
					
					<view class="card-right" :class="item.points > 0 ? 'text-green' : 'text-red'">
						<text class="num">
							{{ item.points > 0 ? '+' : '' }}{{ item.points }}分
						</text>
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
		background-color: transparent;
		box-sizing: border-box;
		padding-bottom: calc(env(safe-area-inset-bottom) + 15px);
		position: relative;
		z-index: 2;
		display: flex;
		flex-direction: column;

		.content {
			box-sizing: border-box;
			padding: 12px;
			margin-top: 7px; // 修复空格错误

			.detailsList {
				.list-card {
					height: 80px;
					background: $uni-color-bg-write;
					border-radius: 4px;
					display: flex;
					flex-wrap: nowrap;
					justify-content: space-between;
					// align-items: center;
					box-sizing: border-box;
					padding: 6px 12px;
					margin-bottom: 10px;

					.card-left {
						display: flex;
						flex-direction: column;
						justify-content: center;
						line-height: 1.4; 
						font-size: 14px;
						color: rgba(166, 166, 166, 1); 
						font-weight: 400;

						.left-top {
							font-size: 16px;
							color: $uni-color-black;
							margin-bottom: 2px;
						}
						
						.card-type {
							margin-bottom: 2px;
						}
					}

					.card-right {
						font-size: 16px;
						font-weight: 700;
						&.text-red {
							color: $uni-color-red; 
						}
						
						&.text-green {
							color: rgba(165, 214, 63, 1); 
						}
					}
				}
			}
		}
	}
</style>