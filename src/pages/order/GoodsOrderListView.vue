<script setup lang="ts">
import type { GoodsOrderModel } from '@/model/GoodsOrderModel'
import { ref } from 'vue'
import OrderItem from '@/components/order-item/order-item.vue'
import TabSelectorBg from '@/components/tab-selector/tab-selector-bg.vue'
import BottomLogoItem from '@/components/tabbar/bottom-logo-item.vue'
import { roomOrderStatusList } from '@/model/OrderStatusModel'
import { ImageInfo } from '@/utils/ImageInfo'
import { MColor } from '@/utils/MColor'

interface Props {
  list: GoodsOrderModel[]
}

withDefaults(defineProps<Props>(), {})

const orderStatusNameList = roomOrderStatusList().map((item) => {
  return item.name
})

const orderStatusIndex = ref(0)
function clickOrderStatusIndex(index: number) {
  orderStatusIndex.value = index
}
</script>

<template>
  <view class="GoodsOrderView">
    <tab-selector-bg :list="orderStatusNameList" :background="MColor.White" :padding="11" :selector-index="0"
      @on-change="clickOrderStatusIndex" />
    <scroll-view scroll-y style="flex: 1;height: 1rpx" :style="`background:${MColor.Background}`">
      <view class="GoodsOrderView-list">
        <order-item v-for="(item, index) in list" :key="index" :status="item.orderStatus ?? 0"
          :status-list="roomOrderStatusList()" :store-name="item.storeName ?? '-'"
          :place-order-time="item.createTime ?? '-'" order-number="11" :all-price="11">
          <text>
            <text
              :style="`padding: 3rpx 8rpx;border-radius: 16rpx;marginRight:5rpx;color:white;background${MColor.BlackGray}`">
              大包
            </text>
            {{ item.storeName }}
          </text>
          <view style="box-sizing: border-box;display: flex;flex-direction: column;gap: 12rpx;padding: 12rpx;">
            <view style="display: flex;flex-direction: row;align-items: center">
              <image :src="ImageInfo.NormalPicture" style="width: 40rpx;height: 40rpx" />
              <view style="width: 10rpx" />
              <view>百威啤酒330ml(规格1)(规格2)</view>
              <view style="flex:1" />
              <view>x2</view>
            </view>
          </view>
        </order-item>
        <bottom-logo-item />
      </view>
    </scroll-view>
  </view>
</template>

<style scoped lang="scss">
.GoodsOrderView {
  box-sizing: border-box;
  width: 100%;
  //height: 100%;
  display: flex;
  flex-direction: column;

  .GoodsOrderView-list {
    box-sizing: border-box;
    padding: 12rpx;
    gap: 12rpx;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
}
</style>