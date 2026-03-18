<script setup lang="ts">
import { weiXinBottomHeight } from '@/utils/MUtils'
import { fileUrl } from '@/utils/request'

interface IProps {
  hasTabBar?: boolean
}

withDefaults(defineProps<IProps>(), {
  hasTabBar: true
})

const mBottomHeight = {
  height: `${weiXinBottomHeight()}px`
}
</script>

<template>
  <view class="bottom-logo-item">
    <view style="height: 150rpx" />
    <image :src="`${fileUrl}icon_list_bottom.png`" style="width: 267rpx;height: 30rpx" />
    <view style="height: 60rpx" />
    <view v-if="hasTabBar" style="height: 150rpx" />
    <view :style="mBottomHeight" />
  </view>
</template>

<style scoped lang="scss">
.bottom-logo-item {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}
</style>