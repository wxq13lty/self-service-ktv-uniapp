<script setup lang="ts">
import MBaseColumn from '@/components/base/m-base-column.vue'
import MBaseRow from '@/components/base/m-base-row.vue'
import { MColor } from '@/utils/MColor'
import {ImageInfo} from "@/utils/ImageInfo";
</script>

<template>
  <m-base-row :height="108" :border-radius="16">
    <m-base-row :background="MColor.Yellow" border-radius="16rpx 0 0 16rpx" :height="108" padding="0 10rpx">
      <image :src="ImageInfo.icon_weixin" style="width: 37rpx;height: 37rpx;" />
      <view style="width: 8rpx" />
      <text :style="`font-size: 28rpx;color: ${MColor.Green}`">微信支付</text>
    </m-base-row>
    <m-base-column :height="108" :background="MColor.BlackGray" border-radius="0 16rpx 16rpx 0">
      <m-base-row style="height: 100%" padding="0 10rpx">
        <image :src="ImageInfo.icon_yue" style="width: 37rpx;height: 37rpx;" />
        <view style="width: 8rpx" />
        <text :style="`font-size: 28rpx;color: ${MColor.Orange}`">余额支付</text>
      </m-base-row>
      <text style="font-size: 18rpx;color: white">（账户余额¥20233）</text>
    </m-base-column>
  </m-base-row>
</template>