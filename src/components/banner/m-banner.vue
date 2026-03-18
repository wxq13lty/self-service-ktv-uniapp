<script setup lang="ts">
interface Pros {
	bannerList: string[]
}
const pros = defineProps<Pros>()
</script>

<template>
	<view>
		<swiper style="width: 100vw;height: 46vw;" :indicator-dots="true" :autoplay="true" :interval="2000" :duration="1000"
			:circular="true">
			<swiper-item v-for="(item, index) in pros.bannerList" :key="index">
				<image :src="item" style="width: 100vw;" />
			</swiper-item>
		</swiper>
	</view>
</template>

<style lang="scss"></style>