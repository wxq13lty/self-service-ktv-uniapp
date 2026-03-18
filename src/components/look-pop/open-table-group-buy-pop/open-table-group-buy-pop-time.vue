<script setup lang="ts">
import MButton from '@/components/button/m-button.vue'
import { MColor } from '@/utils/MColor'
import {ImageInfo} from "@/utils/ImageInfo";

interface Props {
  title: string
  time: string
  date?: string
  enabled: boolean
}

defineProps<Props>()
</script>

<template>
  <view class="open-table-group-buy-pop-time">
    <text style="font-size: 32rpx;font-weight: bold">{{ title }}</text>
    <m-button
        :width="230"
        :height="96"
        :border-color="enabled ? MColor.Orange : MColor.Transparent"
        :border-width="2"
        style="font-weight: bold"
        :font-size="57"
        :border-radius="50"
        :text-color="enabled ? MColor.Orange : MColor.BlackGray" :src-left="ImageInfo.icon_edit" :src-left-size="enabled ? 61 : 0">
      {{ time }}
    </m-button>
    <view style="font-size: 28rpx">2025-09-11</view>
  </view>
</template>

<style scoped lang="scss">
.open-table-group-buy-pop-time {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  box-sizing: border-box;
}
</style>