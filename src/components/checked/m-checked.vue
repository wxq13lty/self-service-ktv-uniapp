<script setup lang="ts">
import {ImageInfo} from "@/utils/ImageInfo";

const props = defineProps<{ checked: boolean }>()
</script>

<template>
  <image class="m-checked" :src="props.checked ? ImageInfo.icon_checked_true : ImageInfo.icon_checked_false" />
</template>

<style scoped lang="scss">
.m-checked {
  width: 30rpx;
  height: 30rpx;
}
</style>