<script setup lang="ts">
import MAddSub from '@/components/add-sub/m-add-sub.vue'
import MButton from '@/components/button/m-button.vue'
import LookPop from '@/components/look-pop/look-pop.vue'
import TabSelectorBg from '@/components/tab-selector/tab-selector-bg.vue'
import { ImageInfo } from '@/utils/ImageInfo'
import { MColor } from '@/utils/MColor'

const emit = defineEmits(['onDismiss'])
function onDismiss() {
  emit('onDismiss')
}
</script>

<template>
  <look-pop @on-dismiss="onDismiss">
    <view class="selector-goods-pop">
      <view class="selector-goods-pop-top">
        <image :src="ImageInfo.NormalPicture" style="width: 188rpx;height: 188rpx" />
        <view style="width: 16rpx" />
        <view class="selector-goods-pop-top-right">
          <view>啤酒XXXXXXXXXXXX</view>
          <view class="selector-goods-pop-top">
            <text :style="`color:${MColor.Red}`">¥173/瓶</text>
            <view style="flex: 1" />
            <m-add-sub :now="1" />
          </view>
        </view>
      </view>

      <text style="font-size: 24rpx;margin-top: 50rpx">规格一</text>
      <view style="height: 16rpx" />
      <tab-selector-bg :list="['220ml', '300ml', '550ml', '800ml', '1000ml', '1500ml', '2000ml']"
                       item-padding="16rpx 33rpx" :spacing="29" :is-wrap="true" />
      <view style="height: 40rpx" />
      <text style="font-size: 24rpx;margin-top: 50rpx">规格二</text>
      <view style="height: 16rpx" />
      <tab-selector-bg :list="['常温', '冷藏']"
                       item-padding="16rpx 33rpx" :spacing="29" :is-wrap="true" />
      <view style="height: 64rpx" />
      <view style="display: flex;flex-direction: row;">
        <view style="flex: 1" />
        <m-button :width="330" :height="88" :background-color="MColor.Yellow">确定</m-button>
      </view>
    </view>
  </look-pop>
</template>

<style scoped lang="scss">
.selector-goods-pop {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;

  .selector-goods-pop-top {
    width: 100%;
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    align-items: center;

    .selector-goods-pop-top-right {
      height: 188rpx;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      font-size: 40rpx;
    }
  }
}
</style>