<script setup lang="ts">
import type { ShouFeiModel } from '@/pages/home/store/ShouFeiModel'
import LookPop from '@/components/look-pop/look-pop.vue'
import YaJinTag from '@/components/ya-jin-tag/ya-jin-tag.vue'

import { MColor } from '@/utils/MColor'
import {ImageInfo} from "@/utils/ImageInfo";

defineProps<IProps>()

const emits = defineEmits(['onDismiss'])

function onDismiss() {
  emits('onDismiss')
}

interface IProps {
  dataList: ShouFeiModel[]
}

function iconVip(index: number) {
  if (index === 0) {
    return ImageInfo.icon_vip1
  } else if (index === 1) {
    return ImageInfo.icon_vip2
  } else if (index === 2) {
    return ImageInfo.icon_vip3
  } else if (index === 3) {
    return ImageInfo.icon_vip4
  }
}
</script>

<template>
  <look-pop :show-click="true" title="收费标准" @on-dismiss="onDismiss">
    <view class="shou-fei-pop">
      <view v-for="(item, index) in dataList" :key="index" class="shou-fei-pop-item">
        <view class="shou-fei-pop-item-top">
          <view :style="`width: 6rpx;height: 71rpx;borderRadius:8rpx;background:${MColor.RedLinearGradient}`" />
          <text style="font-size: 36rpx;margin-left: 12rpx">{{ item.time }}</text>
          <ya-jin-tag>60</ya-jin-tag>
          <text :style="`marginLeft:auto;color: ${MColor.Red}`">¥{{ 666 }}/时</text>
        </view>

        <view class="shou-fei-pop-item-bottom">
          <view v-for="_, m in item.vipPriceList" :key="m" class="shou-fei-pop-item-bottom-item">
            <image :src="iconVip(index)" style="width: 156rpx;height: 45rpx" />
          </view>
        </view>
      </view>
    </view>
  </look-pop>
</template>

<style scoped lang="scss">
.shou-fei-pop {
  display: flex;
  flex-direction: column;
  gap: 41rpx 0;
}

.shou-fei-pop-item {
  width: 100%;
  padding: 12px;
  box-sizing: border-box;
  border-radius: 18rpx;
  background-color: white;

  .shou-fei-pop-item-top {
    display: flex;
    flex-direction: row;
    align-items: center;
  }

  .shou-fei-pop-item-bottom {
    height: 71rpx;
    display: flex;
    flex-direction: row;
    align-items: center;
    box-sizing: border-box;
    justify-content: space-between;
    margin-top: 20rpx;

    .shou-fei-pop-item-bottom-item {}
  }
}
</style>