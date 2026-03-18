<script setup lang="ts">
import MBaseRow from '@/components/base/m-base-row.vue'
import MButton from '@/components/button/m-button.vue'
import { ImageInfo } from '@/utils/ImageInfo'
import { MColor } from '@/utils/MColor'
</script>

<template>
  <m-base-row style="height: 200rpx">
    <image style="width: 200rpx;height: 200rpx;" :src="ImageInfo.NormalPicture" />
    <view
        style="flex: 1;height: 200rpx;margin-left: 24rpx;display: flex;flex-direction: column;justify-content: space-between;">
      <text class="room-share-item-name">
        <text
            :style="`font-size: 24rpx;color: white;padding: 6rpx 16rpx;border-radius: 16rpx;background:${MColor.BlackGray}`">
          大包
        </text>
        <text style="font-size: 32rpx;margin-left: 12rpx;font-weight: bold">
          V777【大玻璃窗、沙发】占位占位占位占位占位
        </text>
      </text>
      <m-button :src-left="ImageInfo.icon_share" :src-left-spacing="6" :src-left-size="37" :font-size="24"
                :border-radius-circle="true"
                :border-color="MColor.BlackGray"
                :padding-vertical="14" :padding-horizontal="50">
        分享好友
      </m-button>
    </view>
  </m-base-row>
</template>

<style scoped lang="scss">
.room-share-item {
  width: 100%;
  border-radius: 16rpx;
  background: white;

  .room-share-item-name {
    flex: 1;
    display: -webkit-box; /* 将对象作为伸缩盒子模型显示 */
    -webkit-box-orient: vertical; /* 设置伸缩盒子子元素的排列方式 */
    -webkit-line-clamp: 2; /* 最多显示两行 */
    overflow: hidden; /* 超出隐藏 */
    text-overflow: ellipsis; /* 超出显示省略号 */
    word-break: break-word; /* 长英文/数字可断行，避免溢出 */
  }
}
</style>