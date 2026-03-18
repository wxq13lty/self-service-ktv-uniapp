<script setup lang="ts">
import type { GoodsOrderModel } from '@/model/GoodsOrderModel'
import { onLoad } from '@dcloudio/uni-app'
import { ref } from 'vue'
import { getGoodsOrderDetails } from '@/api/home/order'
import MBaseColumn from '@/components/base/m-base-column.vue'
import MBaseRow from '@/components/base/m-base-row.vue'
import MoneyAllDiscount from '@/components/money-all-discount/money-all-discount.vue'
import ShoppingCartIcon from '@/components/shopping-cart-icon/shopping-cart-icon.vue'
import TabSelectorBg from '@/components/tab-selector/tab-selector-bg.vue'
import MTopbarContent from '@/components/topbar/m-topbar-content.vue'
import ZhiFuButton from '@/components/zhi-fu-button/zhi-fu-button.vue'
import ZhiFuDetails from '@/components/zhi-fu-details/zhi-fu-details.vue'
import { MColor } from '@/utils/MColor'
import { fileUrl } from '@/utils/request'

const model = ref<GoodsOrderModel>()

onLoad(async (options) => {
  const orderId = options?.orderId
  const res = await getGoodsOrderDetails(Number(orderId))
  if (res.code === 0) {
    model.value = res.data
  } else {
    uni.showToast({
      title: res.msg,
      icon: 'none'
    })
  }
})
</script>

<template>
  <view class="PageGoodsCheckout">
    <m-topbar-content :visible-back-src="true" title="商品结算" :background="MColor.Yellow" background-size="50%">
      <view style="height: 39rpx" />
      <m-base-column style="margin-left: 12rpx;margin-right: 12rpx;">
        <view class="row-center" style="font-size: 28rpx">
          <text>门店名</text>
          <text>{{ model?.storeName }}</text>
        </view>
        <view class="row-center" style="font-size: 28rpx;margin-top: 24rpx">
          <text>场地号</text>
          <text style="font-size: 40rpx;font-weight: bold">{{ model?.storeName }}</text>
        </view>
        <view :style="`height: 2rpx;marginTop:24rpx;marginBottom:24rpx;background:${MColor.Divider}`" />
        <view class="row-center" style="font-size: 28rpx">
          <text>领取方式</text>
          <tab-selector-bg :list="['送至房间', '前台自提']" :item-border-radius="16" padding="10rpx 14rpx" :spacing="4" />
        </view>
      </m-base-column>
    </m-topbar-content>
    <scroll-view scroll-y style="flex: 1">
      <view>
        <m-base-column :gap="1" :border-radius="0" :background="MColor.Transparent" :padding="0">
          <m-base-column v-for="(item, index) in model?.goodsVOS" :key="index" :border-radius="0">
            <m-base-row>
              <image :src="`${fileUrl}normal_goods.png`" style="width: 132rpx;height: 132rpx" />
              <view style="display: flex;flex-direction: column;height: 100%;flex: 1;justify-content: space-between">
                <view>{{ item.goodsName }}</view>
                <view style="display: flex;flex-direction: row;gap: 20rpx">
                  <view v-for="(item1, m) in item.specName" :key="m" class="PageGoodsCheckout-tag"
                    :style="`background:${MColor.DarkGray}`">
                    {{ item1 }}
                  </view>
                </view>
                <view style="display: flex;flex-direction: row;align-items: center">
                  <text :style="`font-size: 32rpx;color:${MColor.Red}`">¥20.9</text>
                  <text style="font-size: 20rpx;margin-left: 16rpx">原价</text>
                  <text style="font-size: 20rpx;margin-left: 4rpx">¥22.9</text>
                </view>
              </view>
              <view>X2</view>
            </m-base-row>
            <!-- 商品详情 -->
            <view />
          </m-base-column>
        </m-base-column>
        <text style="padding: 24rpx 32rpx;background: white;font-size: 34rpx;margin-top: 12rpx">支付详情</text>
        <zhi-fu-details />
        <view style="height: 82rpx" />
      </view>
    </scroll-view>
    <view class="row-center" style="background: white;height: 170rpx;padding: 12rpx">
      <shopping-cart-icon />
      <view style="width: 36rpx" />
      <money-all-discount />
      <view style="flex: 1" />
      <zhi-fu-button />
    </view>
  </view>
</template>

<style scoped lang="scss">
.PageGoodsCheckout {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;

  .PageGoodsCheckout-tag {
    box-sizing: border-box;
    font-size: 20rpx;
    border-radius: 16rpx;
    padding: 2rpx 6rpx;
  }
}

.row-center {
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}

.row {
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  align-items: center;
}
</style>
