<!-- 底部触底组件 -->
<script setup lang="ts">
</script>

<template>
	<view class="main">
		<view class="content">
			<view class="ktvName">
				唛氪KTV
				<text>|</text>
			</view>
			<image src="/src/static/image/my/AI.png" class="ai" mode="" />
		</view>
	</view>
</template>

<style lang="scss" scoped>
	.main {

		.content {
			margin-top: 12px;
			height: 15px;
			display: flex;
			justify-content: center;
			align-items: center;
			.ktvName {
				width: 60px;
				height: 17px;
				opacity: 0.5;
				font-size: 12px;
				font-weight: 400;
				letter-spacing: 0px;
				line-height: 15px;
				color: rgba(0, 0, 0, 1);
				font-family: '阿里妈妈数黑体';

				>text {
					margin-left: 2px;
					font-family: '阿里巴巴普惠体';
				}
			}
			.ai {
				margin-left: 2px;
				width: 75px;
				height: 12px;
			}
		}
	}
</style>