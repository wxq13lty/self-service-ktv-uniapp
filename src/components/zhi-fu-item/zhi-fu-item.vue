<script setup lang="ts">
import { ref } from 'vue'
import MBaseColumn from '@/components/base/m-base-column.vue'
import MBaseRow from '@/components/base/m-base-row.vue'
import MButton from '@/components/button/m-button.vue'
import ZhiFuButton from '@/components/zhi-fu-button/zhi-fu-button.vue'
import { MColor } from '@/utils/MColor'
import {ImageInfo} from "@/utils/ImageInfo";

const showInfo = ref(true)
function clickShowInfo() {
  showInfo.value = !showInfo.value
}
</script>

<template>
  <view>
    <m-base-column class="bottom" :border-radius="0">
      <m-base-column v-if="showInfo" :padding="0">
        <m-base-row>
          <text>场地费</text>
          <view style="flex: 1" />
          <text>¥17398</text>
        </m-base-row>
        <m-base-row>
          <text>押金</text>
          <view style="flex: 1" />
          <text :style="`font-size: 20rpx;color:${MColor.DarkGray}`">（剩余押金可退）</text>
          <text>¥17398</text>
        </m-base-row>
        <m-base-row>
          <text>优惠券折扣</text>
          <view style="flex: 1" />
          <text :style="`color:${MColor.Red}`">-¥ 0.00</text>
        </m-base-row>
        <m-base-row>
          <text>会员折扣</text>
          <view style="flex: 1" />
          <text :style="`color:${MColor.Red}`">-¥ 0.00</text>
        </m-base-row>
        <view :style="`width: 100%;height: 2rpx;background: ${MColor.Divider}`" />
      </m-base-column>
      <m-base-row>
        <m-base-column :padding="0" style="flex: 1">
          <m-base-row>
            <view :style="`color:${MColor.Red}`">¥ 0元</view>
            <view :style="`fontSize:20rpx;color:${MColor.DarkGray}`">¥ 0元</view>
            <view style="flex: 1" />
            <m-button :font-size="28" :text-color="MColor.DarkGray" :src-right="showInfo ? ImageInfo.icon_arrow_top : ImageInfo.icon_arrow_bottom"
                      :src-right-size="14" @tap="clickShowInfo()">
明细
            </m-button>
          </m-base-row>
          <view style="font-size: 24rpx;margin-top: 16rpx">09月11日 18:15-22:15</view>
        </m-base-column>
        <view style="width: 20rpx" />
        <zhi-fu-button />
      </m-base-row>
    </m-base-column>
  </view>
</template>

<style scoped lang="scss">
.zhi-fu-item {

}
</style>