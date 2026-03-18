<script setup lang="ts">
import MButton from '@/components/button/m-button.vue'
import CouponItem from '@/components/coupon-item/coupon-item.vue'
import LookPop from '@/components/look-pop/look-pop.vue'
import OpenTableGroupBuyPopTime from '@/components/look-pop/open-table-group-buy-pop/open-table-group-buy-pop-time.vue'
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

const emits = defineEmits(['onDismiss', 'clickOpen', 'selectorCoupon'])
function onDismiss() {
  emits('onDismiss')
}

function clickOpen() {
  emits('clickOpen')
}

function clickSelectorCoupon() {
  emits('selectorCoupon')
}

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
  <look-pop title="团购开台" :show-click="false" @on-dismiss="onDismiss">
    <view class="open-table-group-buy-pop">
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
      <view class="open-table-group-buy-pop-content" style="margin-top: 30rpx">
        <view style="display: flex;flex-direction: row;align-items: center">
          <open-table-group-buy-pop-time title="开始时间" time="19:00" :enabled="true" style="flex: 1" />
          <view style="width: 187rpx;display: flex;flex-direction: column;align-items: center">
            <text>共4小时</text>
            <view>----------</view>
          </view>
          <open-table-group-buy-pop-time title="结束时间" time="21:00" :enabled="false" style="flex: 1" />
        </view>
      </view>
      <view class="open-table-group-buy-pop-content" style="margin-top: 12rpx;gap: 12rpx">
        <coupon-item :icon="ImageInfo.icon_goods_coupon" name="商品券" @tap="clickSelectorCoupon" />
        <coupon-item :icon="ImageInfo.icon_discount_coupon" name="商品券" :all-count="5" />
        <coupon-item :icon="ImageInfo.icon_discount_coupon" name="其他券" :all-count="5" :selector-count="2" content="优惠了东西" />
      </view>
      <m-button :background-color="MColor.Yellow" :margin-top="93" width="100%" :height="81" :font-size="32"
        @tap="clickOpen">
        团购开台
      </m-button>
    </view>
  </look-pop>
</template>

<style scoped lang="scss">
.open-table-group-buy-pop {
  box-sizing: border-box;
  padding: 30rpx;

  .open-table-group-buy-pop-process {
    box-sizing: border-box;
    aspect-ratio: 703/274;
    width: 703rpx;
    height: 274rpx;
  }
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

.open-table-group-buy-pop-content-input {
  width: 100%;
  height: 75rpx;
  display: flex;
  flex-direction: row;
  align-items: center;
  border-radius: 50rpx;
  box-sizing: border-box;
  padding: 0 35rpx;
  margin-top: 37rpx;
  font-size: 28rpx;
}
</style>