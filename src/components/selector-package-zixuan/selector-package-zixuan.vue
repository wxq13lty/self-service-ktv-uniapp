<script lang="ts" setup>
import type { RoomOrderGoodsRequest, RoomOrderRequest } from '@/model/RoomOrderRequest'
import type { TaoCanGoodsInfoModel, TaoCanModel } from '@/model/TaoCanModel'
import { computed, ref } from 'vue'
import NumberSelector from '@/components/number-selector/index.vue'
import { MColor } from '@/utils/MColor'
import { listToString, numberToChinese } from '@/utils/MUtils'
import mBaseColumn from '../base/m-base-column.vue'
import MChecked from '../checked/m-checked.vue'
import selectorRowRadius from '../selector-row/selector-row-radius.vue'

const props = withDefaults(defineProps<{ data: TaoCanModel }>(), {})
const emit = defineEmits(['onChange'])

const ziXuanModelList = (props.data.detailVOS || [])?.filter(item => item.chooseType === 2)
const selectedList = ref<any[]>([])

interface SelectorModel {
  index: number
  index1: number
  index2?: number
}

const selectorIndexList = ref<SelectorModel[]>([])

// 点击勾选自选商品
function clickSelectorGoods(index: number, index1: number, index2?: number) {
  const idx = selectorIndexList.value.findIndex(item => item.index === index && item.index1 === index1)
  if (idx === -1) {
    selectorIndexList.value.push({ index, index1 })
  } else {
    selectorIndexList.value.splice(idx, 1)
  }
  // selectorIndexList.value = selectorIndexList.value.filter(item => item.index === index)

  // if (index2 === null) {
  //   let hasIndex1 = false
  //   for (let i = 0; i < selectorIndexList.value.length; i++) {
  //     if (selectorIndexList.value[i].index1 === index1) {
  //       hasIndex1 = true
  //       selectorIndexList.value.splice(i)
  //       break
  //     }
  //   }
  //   if (!hasIndex1) {
  //     const maxNumber = ziXuanModelList[index].optionalNum
  //     if (selectorIndexList.value.length === maxNumber) {
  //       uni.showToast({
  //         title: `最多选择${maxNumber}样商品`,
  //         icon: 'none'
  //       })
  //       return
  //     }
  //     selectorIndexList.value.push({
  //       index,
  //       index1
  //     })
  //   }
  // } else {
  //   for (let i = 0; i < selectorIndexList.value.length; i++) {
  //     const index1Model = selectorIndexList.value[i]
  //     if (index1Model.index1 === index1) {
  //       if (index1Model.index2 === index2) {
  //         selectorIndexList.value[i] = {
  //           index,
  //           index1
  //         }
  //       } else {
  //         selectorIndexList.value[i] = {
  //           index,
  //           index1,
  //           index2
  //         }
  //       }
  //       break
  //     }
  //   }
  // }
  onChange()
}

// 套餐商品列表
const taoCanModelList = props.data.detailVOS?.filter((item) => {
  return item.chooseType === 1
}) ?? []

const dataList = computed(() => {
  const arr = []
  if (ziXuanModelList.length) {
    const hint = ziXuanModelList.length > 1 ? `（${numberToChinese(ziXuanModelList.length)}组商品任选一组）` : ''
    arr.push({ content: '自选商品', hint, status: 1 })
  }
  if (taoCanModelList.length) arr.push({ content: '套餐商品', status: 2 })
  return arr
})

// 自选套餐和套餐商品tab索引
const tabIndex = ref(0)

function isNowItem(index: number, index1: number): boolean {
  const idx = selectorIndexList.value.findIndex(item => item.index === index && item.index1 === index1)
  return idx === -1
}

function index2Of(index: number, index2: number) {
  return selectorIndexList.value.find(item => item.index === index && item.index2 === index2)?.index2 ?? -1
}

function speStyle(isChecked: boolean) {
  return {
    // boxSizing: 'border-box',
    padding: '4rpx 24rpx',
    borderRadius: '50rpx',
    border: `1rpx solid ${isChecked ? MColor.Transparent : MColor.DarkGray}`,
    background: isChecked ? MColor.Yellow : MColor.Transparent
  }
}

function taoCanContent(model: TaoCanGoodsInfoModel) {
  return `${model.goodsName
    }（${listToString(model.specNames ?? [], '、')})(${listToString(model.specifications?.map(item => item.name) ?? [], '、')}）x${model.num}`
}

function onChange() {
  const request: RoomOrderRequest = {
    userId: 1,
    packageId: props.data.id
  }
  const goodsList: RoomOrderGoodsRequest[] = []
  selectorIndexList.value?.forEach((model) => {
    const goodsModel = JSON.parse(JSON.stringify(ziXuanModelList[model.index].goodsList?.[model.index1])) as TaoCanGoodsInfoModel
    const specIdList = goodsModel.specId ?? []
    const index2 = model.index2
    const id = goodsModel.specifications?.[index2]?.id
    if (index2 != null && id) specIdList.push(id)
    goodsList.push({
      goodsId: goodsModel.id!,
      num: goodsModel.num!,
      specId: specIdList
    })
  })
  request.goods = goodsList
  emit('onChange', request)
}

function handleChange(ev: 'minus' | 'add' | 'spec', { item, m, n, specId }: any) {
  const idx = selectedList.value.findIndex((x: any) => x.id === item.id)
  item.m = m // tab分类
  item.n = n // 商品组分类
  if (idx === -1) {
    if (ev === 'spec') {
      selectedList.value.push({ ...item, num: 1, specId })
    } else {
      selectedList.value.push({ ...item, num: 1 })
    }
  } else {
    if (ev === 'spec') {
      selectedList.value[idx].specId = specId
    } else {
      const num = selectedList.value[idx].num || 0
      selectedList.value[idx].num = ev === 'add' ? num + 1 : num - 1
    }
  }
  console.log(selectedList.value)
}

function getNum(item: any) {
  const idx = selectedList.value.findIndex((x: any) => x.id === item.id)
  return selectedList.value[idx]?.num || 0
}

defineExpose({
  selectedList,
  tabIndex
})
</script>

<template>
  <view class="selector-package-zixuan">
    <selector-row-radius :list="dataList" :idx="tabIndex" @on-selector="(page) => { tabIndex = page }" />
    <view style="height: 28rpx" />
    <swiper style="width: 100%;" :current="tabIndex" :indicator-dots="false" :circular="false"
      :scroll-with-animation="true" @change="(e: any) => { tabIndex = e.detail.current; }">
      <swiper-item v-for="(item, tabIndex1) in dataList" :key="tabIndex1" style="height: 100%;">
        <view style="width: 100%;height: 100%;display: flex;flex-direction: column;gap: 12rpx;overflow: scroll;">
          <template v-if="tabIndex1 === 0">
            <m-base-column v-for="(ziXuanItem, index) in ziXuanModelList" :key="index" :background="MColor.LightGray"
              :gap="14">
              <view class="u-between">
                <m-button :font-size="24">
                  第{{ numberToChinese(index + 1) }}组商品（任选{{ ziXuanItem.optionalNum }}件）
                </m-button>
                <m-checked :checked="isNowItem(index)" @tap.stop="() => { clickSelectorGoods(index) }" />
              </view>
              <m-base-column v-for="(goodsInfoItem, index1) in ziXuanItem.goodsList" :key="index1" :gap="16">
                <view style="display: flex;flex-direction: row;justify-content: space-between;align-items: center">
                  <text>
                    {{ goodsInfoItem.goodsName }}（{{ listToString(goodsInfoItem.specNames ?? [], "，") }}）x{{
                      goodsInfoItem.num }}
                  </text>
                  <NumberSelector :number="getNum(goodsInfoItem)"
                    @change="handleChange($event, { item: goodsInfoItem, m: index, n: index1 })" />
                </view>
                <view v-if="isNowItem(index, index1)"
                  style="display: inline-flex;flex-direction: row;white-space: nowrap;gap: 8rpx;">
                  <text v-for="(speItem, index2) in goodsInfoItem.specifications ?? []" :key="index2"
                    :style="speStyle(selectedList.find(x => x.goodsId === goodsInfoItem.goodsId)?.specId === speItem.id)"
                    @tap.stop="handleChange('spec', { item: goodsInfoItem, m: index, n: index1, specId: speItem.id })">
                    {{ speItem.name }}
                  </text>
                </view>
              </m-base-column>
            </m-base-column>
          </template>
          <template v-if="tabIndex1 === 1">
            <m-base-column v-for="(taoCanItem, index) in taoCanModelList" :key="index" :background="MColor.LightGray"
              :gap="14">
              <text v-for="(taoCanInfoItem, m) in taoCanItem.goodsList ?? []" :key="m">
                {{ taoCanContent(taoCanInfoItem) }}
              </text>
            </m-base-column>
          </template>
        </view>
      </swiper-item>
    </swiper>
  </view>
</template>

<style lang="scss" scoped>
.selector-package-zixuan {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}
</style>