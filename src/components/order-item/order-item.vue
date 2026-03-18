<script setup lang="ts">
import type { OrderStatusModel } from '@/model/OrderStatusModel'
import { roomOrderStatusList } from '@/model/OrderStatusModel'
import { MColor } from '@/utils/MColor'

interface Props {
  storeName: string
  statusList: OrderStatusModel[]
  status: number
  placeOrderTime: string// 下单时间
  orderNumber: string// 订单编号
  allPrice: number
}

const props = withDefaults(defineProps<Props>(), {})

const orderStatusList1 = roomOrderStatusList()

function statusStyle() {
  return {
    ...props.statusList.find((item) => {
      return item.status === props.status
    })?.color
  }
}
</script>

<template>
  <view class="order-item">
    <view class="order-item-top">
      <view class="order-item-top-name">
        {{ props.storeName }}
      </view>
      <view v-if="statusStyle != null" class="order-item-top-status" :style="statusStyle()">
        <text>
          {{
            orderStatusList1.find((value, index, obj) => {
              return value.status === props.status
            })?.name
          }}
        </text>
      </view>
    </view>
    <view :style="`width: 100%;height: 2rpx;margin:11rpx 0;background:${MColor.Divider}`" />
    <slot />
    <view :style="`width: 100%;height: 2rpx;margin:11rpx 0;background:${MColor.Divider}`" />
    <view class="order-item-info-item">
      <view>下单时间</view>
      <view class="order-item-info-item-flex" />
      <view>{{ placeOrderTime }}</view>
    </view>
    <view style="height: 12rpx" />
    <view class="order-item-info-item">
      <view>订单编号</view>
      <view class="order-item-info-item-flex" />
      <view>{{ orderNumber }}</view>
    </view>
    <view style="height: 12rpx" />
    <view class="order-item-info-item">
      <view>下单总价</view>
      <view class="order-item-info-item-flex" />
      <view :style="`color:${MColor.Red}`">{{ allPrice.toString().padEnd(2, "0") }}元</view>
      <view style="width: 5rpx" />
      <view style="font-size: 24rpx">明细
			<uni-icons type="right" size="15" color="#A6A6A6"></uni-icons>
			</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.order-item {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  border-radius: 16rpx;
  background: white;
  padding: 12rpx;
  box-shadow: 0 4rpx 8rpx rgba(0, 0, 0, 0.25);

  .order-item-top {
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;

    .order-item-top-name {
      font-size: 32rpx;
      font-weight: bold;
    }

    .order-item-top-status {
      box-sizing: border-box;
      border-radius: 50rpx;
      padding: 11rpx 22rpx;
      font-size: 26rpx;
    }
  }

  .order-item-info-item {
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    align-items: center;
    font-size: 28rpx;

    .order-item-info-item-flex {
      flex: 1;
    }
  }
}
</style>