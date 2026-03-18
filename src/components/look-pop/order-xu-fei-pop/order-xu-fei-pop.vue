<script setup lang="ts">
import type { SelectorRowRadiusModel } from '@/components/selector-row/SelectorRowRadiusModel'
import type { TaoCanModel } from '@/model/TaoCanModel'
import { ref } from 'vue'
import MAddSub from '@/components/add-sub/m-add-sub.vue'
import MBaseColumn from '@/components/base/m-base-column.vue'
import MButton from '@/components/button/m-button.vue'
import CouponItem from '@/components/coupon-item/coupon-item.vue'
import LookPop from '@/components/look-pop/look-pop.vue'
import SelectorRowRadius from '@/components/selector-row/selector-row-radius.vue'
import TaoCan from '@/components/taocan/tao-can.vue'
import ZhiFuItem from '@/components/zhi-fu-item/zhi-fu-item.vue'
import IconCoupon from '@/static/image/home/icon_discount_coupon.png'
import IconDaZhongDianPing from '@/static/image/third/icon_dazhongdianping.png'
import IconDouYin from '@/static/image/third/icon_douyin.png'
import IconGaoDe from '@/static/image/third/icon_gaode.png'
import IconJingDong from '@/static/image/third/icon_jingdong.png'
import IconKuaiShou from '@/static/image/third/icon_kuaishou.png'
import IconMeiTuan from '@/static/image/third/icon_meituan.png'
import IconOther from '@/static/image/third/icon_other.png'
import IconXiaoHongShu from '@/static/image/third/icon_xiaohongshu.png'
import { MColor } from '@/utils/MColor'
import { fileUrl } from '@/utils/request'
import {ImageInfo} from "@/utils/ImageInfo";

const emit = defineEmits(['onDismiss'])
function onDismiss() {
  emit('onDismiss')
}

const tabList: SelectorRowRadiusModel[] = [
  {
    content: '小时续费'
  },
  {
    content: '套餐续费'
  },
  {
    content: '团购续费'
  }
]

const tabIndex = ref(0)
function selectorTab(index: number) {
  tabIndex.value = index
}

const taoCanList: TaoCanModel[] = [
  {
    name: '套餐名称套餐名称套餐名称1',
    price: 22.22
  },
  {
    name: '套餐名称套餐名称套餐名称2',
    price: 33.33
  }
]
const thirdList: string[] = []
thirdList.push(IconMeiTuan)
thirdList.push(IconDaZhongDianPing)
thirdList.push(IconDouYin)
thirdList.push(IconJingDong)
thirdList.push(IconKuaiShou)
thirdList.push(IconGaoDe)
thirdList.push(IconXiaoHongShu)
thirdList.push(IconOther)
</script>

<template>
  <look-pop title="订单续费" @on-dismiss="onDismiss">
    <view style="height: 38rpx" />
    <m-base-column>
      <m-button :font-size="28" text-end="2025-10-20  10：11" :font-size-end="39">原结束时间</m-button>
      <view style="height: 10rpx" />
      <m-button :font-size="28" text-end="2025-10-20  10：11" :font-size-end="39">原结束时间</m-button>
      <view style="height: 10rpx" />
      <m-button :font-size="28" text-end="2025-10-20  10：11" :font-size-end="39">原结束时间</m-button>
      <coupon-item :icon="ImageInfo.icon_discount_coupon" name="优惠券" :all-count="5" :selector-count="1" content="¥-11.00" />
    </m-base-column>
    <view style="height: 28rpx" />
    <m-base-column>
      <selector-row-radius :list="tabList" :idx="0" @on-selector="selectorTab" />
      <view style="height: 18rpx" />
      <view v-if="tabIndex === 0">
        <view class="order-xu-fei-pop-item-row">
          <text>续费单价</text>
          <text style="margin-left: auto">¥19.99</text>
        </view>
        <view class="order-xu-fei-pop-item-row">
          <text>续费时长</text>
          <view style="flex: 1" />
          <m-add-sub :now="1" />
          <text>小时</text>
        </view>
      </view>

      <view v-if="tabIndex === 1" class="order-xu-fei-pop-item2-list">
        <tao-can v-for="(item, index) in taoCanList" :key="index" :data="item" />
      </view>

      <view v-if="tabIndex === 2" class="order-xu-fei-pop-item2-list">
        <image class="open-table-group-buy-pop-process" :src="`${fileUrl}image_open_table_group_buy_process.png`" />

        <view class="open-table-group-buy-pop-content" style="margin-top: 30rpx">
          <scroll-view scroll-x style="display: flex;flex-direction: row;gap: 0 27rpx;white-space: nowrap">
            <image v-for="(path, index) in thirdList" :key="index" :src="path"
              style="width: 62rpx;height: 61rpx;margin-right: 27rpx" />
          </scroll-view>
          <view class="open-table-group-buy-pop-content-input" :style="`background:${MColor.LightGray}`">
            <input placeholder="点击输入/粘贴团购券码" style="flex: 1">
            <image style="width: 32rpx;height: 31rpx" :src="ImageInfo.icon_sao_gray" />
          </view>
        </view>
      </view>
    </m-base-column>
    <view style="height: 18rpx" />
    <zhi-fu-item />
  </look-pop>
</template>

<style scoped lang="scss">
.order-xu-fei-pop {
  .order-xu-fei-pop-item-row {
    display: flex;
    flex-direction: row;
    align-items: center;
    font-size: 28rpx;
  }

  .order-xu-fei-pop-item2-list {
    display: flex;
    flex-direction: column;
    gap: 20rpx;
  }

  .open-table-group-buy-pop-process {
    box-sizing: border-box;
    aspect-ratio: 703/274;
    width: 703rpx;
    height: 274rpx;
  }

  .open-table-group-buy-pop-content {
    width: 100%;
    box-sizing: border-box;
    border-radius: 16rpx;
    background-color: white;
    padding: 12rpx;
    display: flex;
    flex-direction: column;
  }
}
</style>