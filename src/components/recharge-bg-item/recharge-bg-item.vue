<script setup lang="ts">
import MButton from '@/components/button/m-button.vue'
import { MColor } from '@/utils/MColor'
import { fileUrl } from '@/utils/request'
import {ImageInfo} from "@/utils/ImageInfo";

interface Props {
  price: number
  allPrice?: number
  name?: string
  content?: string[]
}

const props = defineProps<Props>()
const emit = defineEmits(['onClickRecharge', 'onClickZengSong'])
function onClickRecharge() {
  emit('onClickRecharge')
}
function onClickZengSong() {
  emit('onClickZengSong')
}
</script>

<template>
  <view class="recharge-bg-item" :style="`background:${MColor.Yellow}`">
    <image class="recharge-bg-item-bg" :src="`${fileUrl}image_recharge.png`" />
    <view v-if="allPrice != null" class="recharge-bg-item-price" :style="`background:${MColor.Yellow}`">
      充值 ¥{{ props.price }}
      <image v-for="(item, index) in 4" :key="index"
             :src="ImageInfo.icon_arrow_right_black" style="width: 17rpx;height: 28rpx" />
    </view>
    <image v-if="allPrice === null" style="width: 65rpx;height: 224rpx;position: absolute;left: 0;bottom: 0"
           :src="ImageInfo.icon_micktv" />
    <view v-if="allPrice != null" style="position: absolute;top: 80rpx;left: 25rpx">
      <view style="display: inline-flex;flex-direction: row;align-items: center;margin-left: 13rpx;">
        <text class="recharge-bg-item-text-recharge-daoshou" :style="`color:${MColor.Orange}`">
          到手
        </text>
        <view style="width: 8rpx" />
        <text class="recharge-bg-item-text-recharge-price">¥{{ props.allPrice }}</text>
      </view>
      <view v-if="props.content != null" class="recharge-bg-item-zengsong">
        <text style="background: white;padding: 2rpx 5rpx;color: black">赠送</text>
        <text style="margin-left: 12rpx;flex: 1">{{ content?.[0] }}</text>
        <text>等商品</text>
        <view style="width: 8rpx" />
        <text style="margin-left: 32rpx;font-size: 16rpx" @tap.stop="onClickZengSong">查看详情</text>
      </view>
    </view>
    <view v-if="allPrice === null" style="position: absolute;display: flex;flex-direction:column;top: 26rpx;left: 88rpx">
      <view
          style="display: inline-flex;flex-direction: column;">
        <text class="recharge-bg-item-text-taocan-name">{{ name }}</text>
        <view style="height: 8rpx" />
        <text class="recharge-bg-item-text-taocan-price">¥{{ props.price }}</text>
      </view>
      <view v-if="props.content != null" class="recharge-bg-item-kaquan" style="margin-left: 8rpx">
        <view style="margin-left: 12rpx;flex: 1;">
          <view v-for="(item, index) in content" :key="index">{{ item }}</view>
        </view>
        <view style="width: 8rpx" />
        <text style="margin-left: 32rpx;font-size: 16rpx" @tap.stop="onClickZengSong">查看详情</text>
      </view>
    </view>
    <m-button :font-size="24" :background-color="MColor.Yellow" :border-radius-circle="true"
              :padding-vertical="4"
              :padding-horizontal="26"
              style="right: 28rpx;bottom: 30rpx;position: absolute" @tap.stop="onClickRecharge">
      去充值
    </m-button>
  </view>
</template>

<style scoped lang="scss">
.recharge-bg-item {
  box-sizing: border-box;
  border-radius: 24rpx;
  padding: 12rpx;
  position: relative;
  overflow: clip;

  .recharge-bg-item-bg {
    //position: absolute;
    width: 100%;
    height: auto;
    border-radius: 24rpx;
    aspect-ratio: 309/145
  }

  .recharge-bg-item-price {
    box-sizing: border-box;
    padding: 10rpx 17rpx;
    border-radius: 0 0 34rpx 0;
    position: absolute;
    top: 0;
    left: 0;
    font-size: 40rpx;
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 10rpx;
  }

  .recharge-bg-item-zengsong {
    width: 360rpx;
    border-radius: 14rpx;
    background: linear-gradient(90deg, rgba(252, 62, 171, 1) 0%, rgba(247, 63, 172, 0) 100%);
    display: inline-flex;
    align-items: center;
    flex-direction: row;
    padding: 10rpx 20rpx;
    font-size: 20rpx;
    color: white;
    margin-top: 8rpx;
  }

  .recharge-bg-item-kaquan {
    width: 330rpx;
    border-radius: 14rpx;
    background: linear-gradient(90deg, rgba(252, 62, 171, 1) 0%, rgba(247, 63, 172, 0) 100%);
    display: inline-flex;
    align-items: center;
    flex-direction: row;
    padding: 10rpx 20rpx;
    font-size: 20rpx;
    color: white;
    margin-top: 8rpx;
  }

  .recharge-bg-item-text-recharge-daoshou {
    font-size: 64rpx;
    font-weight: 400;
    letter-spacing: 0;
    line-height: 44rpx;
    text-align: left;
    vertical-align: top;
    writing-mode: vertical-lr;
    text-orientation: upright;
  }

  .recharge-bg-item-text-recharge-price {
    font-size: 120rpx;
    font-weight: 400;
    letter-spacing: 0;
    line-height: 120.12rpx;
    color: white;
    text-align: left;
    vertical-align: top;
  }

  .recharge-bg-item-text-taocan-name {
    font-size: 90rpx;
    font-weight: 400;
    letter-spacing: 0;
    line-height: 90.08rpx;
    color: white;
    text-align: left;
    vertical-align: top;
  }

  .recharge-bg-item-text-taocan-price {
    font-size: 110rpx;
    font-weight: 400;
    letter-spacing: 0;
    line-height: 110.12rpx;
    color: white;
    text-align: left;
    vertical-align: top;
    margin-left: 8rpx;
  }
}
</style>