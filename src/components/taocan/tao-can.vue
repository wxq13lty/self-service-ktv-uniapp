<script setup lang="ts">
import type { TaoCanGoodsInfoModel, TaoCanGoodsModel, TaoCanModel } from '@/model/TaoCanModel'
import MButton from '@/components/button/m-button.vue'
import { MColor } from '@/utils/MColor'
import { listToString, numberElseString } from '@/utils/MUtils'
import {computed,ref} from "vue";
import {ImageInfo} from "@/utils/ImageInfo";

const props = defineProps<{ data: TaoCanModel;isSelect?: boolean }>()

const emits = defineEmits(['onClickBuy','changeChecked'])
const select = computed(()=> String(props.isSelect) === 'true')
function clickBuy(model: TaoCanModel) {
  emits('onClickBuy', model)
}

const useDayList = (props.data.useDay ?? []).map((item) => {
  return numberElseString(item)
})
const useDayString = listToString(useDayList, '、')

function goodsType(number?: number) {
  switch (number) {
    case 1:
      return '商品'
    case 2:
      return '自选'
    default:
      return ''
  }
}

function goodsName(number?: number, taoCanGoodsModel?: TaoCanGoodsModel) {
  if (taoCanGoodsModel === null) {
    return ''
  }
  switch (number) {
    case 1:
      const list = taoCanGoodsModel.goodsList?.map((item: TaoCanGoodsInfoModel) => {
        return `${item.goodsName ?? ''}*${item.num ?? 0}`
      }) ?? []
      return listToString(list, '+')
    case 2:
      return `特色商品${taoCanGoodsModel.num ?? 0}选${taoCanGoodsModel.optionalNum ?? 0}（购买查看详情）`
    default:
      return ''
  }
}

function goodsTagStyle(isYellow: boolean) {
  let background
  if (isYellow) {
    background = MColor.Yellow
  } else {
    background = MColor.LightGray
  }
  return {
    background,
    // boxSizing: "border-box",
    borderRadius: '50rpx',
    padding: '2rpx 20rpx',
    // height: "33rpx",
    fontSize: '18rpx'
  }
}
const checked = ref(false)
function changeChecked(data: TaoCanModel){
	checked.value = !checked.value
	console.log('子组件触发 changeChecked', data)  // 添加日志
	emits('changeChecked', data)
}
</script>

<template>
  <view
    :style="`border-radius: 15rpx;box-shadow: 0rpx 4.06rpx 8.13rpx  rgba(0, 0, 0, 0.25);overflow: hidden;background: ${MColor.BackgroundItem}`"
    @tap.stop>
    <view
      :style="`display: flex;flex-direction: row;justify-content: space-between;font-size: 32rpx;fontWeight:bold;padding: 10rpx 24rpx;color:white;background: ${MColor.BlackGray}`">
      <text>{{ data.name }}</text>
      <text style="margin-left: 6rpx;font-weight: bold;color: red">¥{{ data.price }}</text>
    </view>
    <view style="padding: 20rpx">
      <view style="display: flex;flex-direction: row;align-items: center">
        <image :src="ImageInfo.icon_business_hours" style="width: 28rpx;height: 28rpx" />
        <text style="margin-left: 6rpx">{{ data.hours }}小时</text>
        <text style="margin-left: 20rpx">可用时间：{{ data.startHour }}-{{ data.endHour }}</text>
        <text v-if="data.limitQuantity != null" :style="`margin-left: auto;color: ${MColor.DarkGray}`">
          限购{{ data.limitQuantity }}份
        </text>
      </view>
      <view style="display: flex;flex-direction: row;flex-wrap: wrap;gap: 12rpx;margin-top: 12rpx">
        <view v-if="data.isHoliday === 0" :style="goodsTagStyle(false)">节假日不可用</view>
        <view v-if="data.isHoliday === 1" :style="goodsTagStyle(true)">节假日可用</view>
        <view v-if="data.balancePay === 1" :style="goodsTagStyle(true)">可余额支付</view>
        <view v-if="data.balancePay === 1" :style="goodsTagStyle(true)">{{ useDayString }}</view>
        <view v-if="data.isRenewal === 0" :style="goodsTagStyle(true)">不可续时</view>
      </view>

      <view style="display: flex;flex-direction: column;margin-top: 12rpx;gap: 12rpx">
        <view v-for="(item1, index) in data.detailVOS" :key="index" :text="item1"
          style="display: flex;flex-direction: row;">
          <m-button :background-color="MColor.Green" :font-size="18" :padding-vertical="3" :padding-horizontal="8">
            {{ goodsType(item1.chooseType) }}
          </m-button>
          <text style="margin-left: 18rpx;flex: 1">{{ goodsName(item1.chooseType, item1) }}</text>
        </view>
				<template v-if="!select">
					<m-button :width="144" :height="55" :text-color="MColor.Yellow" :background-color="MColor.BlackGray"
										style="margin-left:auto;" @tap.stop="clickBuy(data)">
						购买
					</m-button>
				</template>
				<template v-else>
					<view class="checked-box" @click="changeChecked(data)">
						<slot name="radio" :changeChecked="changeChecked" :data="data">
							<uni-icons type="checkmarkempty" size="24" color="#ffffff"></uni-icons>
						</slot>
					</view>
				</template>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.tao-can {
  display: flex;
  flex-direction: column;
  font-size: 24rpx;
  gap: 20rpx;

  .tao-can-tag {
    box-sizing: border-box;
    border-radius: 50rpx;
    padding: 2rpx 20rpx;
    height: 33rpx;
    font-size: 18rpx;
  }

}
.checked-box {
	margin-left: auto;
}
</style>