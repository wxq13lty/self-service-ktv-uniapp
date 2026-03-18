<script setup>

import {ImageInfo} from "@/utils/ImageInfo";
</script>

<template>
	<view class="content">
		<!-- <image class="container-card" src="https://api.micktv.cn/files/background.png" style="width: 100%;height: 100%;"></image> -->
		<view class="page-center-flex">
			<image :src="ImageInfo.icon_logo" style="width: 40vw;height: 40vw;" />
			<view style="height:  49rpx;" />
			<image :src="ImageInfo.icon_logo_title" style="width: 50%;height: 5%;" mode="aspectFit" />
		</view>
	</view>
</template>

<style lang="scss">
.content {
	position: relative;
	width: 100%;
	height: 100vh;
	background-image: url("https://api.micktv.cn/files/background.png");
	background-size: cover;
	background-position: center;
}

.container-card {
	position: absolute;
}

.page-center-flex {
	position: absolute;
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	width: 100vw;
	height: 100vh;
}
</style>