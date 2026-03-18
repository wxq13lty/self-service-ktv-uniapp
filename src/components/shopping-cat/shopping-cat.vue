<script setup lang="ts">
import { ref } from 'vue'
import MAddSub from '@/components/add-sub/m-add-sub.vue'
import LookPop from '@/components/look-pop/look-pop.vue'
import IconCheckedFalse from '@/static/image/order/icon_checked_false.png'
import IconCheckedTrue from '@/static/image/order/icon_checked_true.png'
import { MColor } from '@/utils/MColor'
import { fileUrl } from '@/utils/request'

withDefaults(defineProps<Props>(), {})
const emit = defineEmits(['onDismiss'])
function onDismiss() {
  emit('onDismiss')
}

interface Props {
  // list: Array<TaoCanModel>
}

const checkedList = ref<number[]>([])
function clickCheckedBox(index: number) {
  if (checkedList.value.includes(index)) {
    checkedList.value = checkedList.value.filter(item => item !== index)
  } else {
    checkedList.value.push(index)
  }
}
</script>

<template>
  <look-pop title="购物车" padding="0 0 154rpx 0" @on-dismiss="onDismiss">
    <view class="shopping-cat">
      <view class="shopping-cat-list">
        <view v-for="(item, index) in 7" :key="index" class="shopping-cat-list-item">
          <image style="width: 36rpx;height: 36rpx"
            :src="checkedList.includes(index) ? IconCheckedTrue : IconCheckedFalse"
            @tap.stop="clickCheckedBox(index)" />
          <image :src="`${fileUrl}normal_goods.png`" style="width: 100rpx;height: 100rpx;margin-left: 24rpx" />
          <view class="shopping-cat-list-item-center">
            <view style="font-size: 28rpx">百威铝罐</view>
            <view style="box-sizing: border-box;display: flex;flex-direction: row;align-items: center;gap: 20rpx">
              <view v-for="() in 2" :key="index" class="shopping-cat-list-item-center-guige"
                :style="`background:${MColor.DarkGray}`">
                规格{{ index + 1 }}
              </view>
            </view>
            <view
              style="box-sizing: border-box;display: flex;flex-direction: row;align-items: center;justify-content: space-between">
              <view :style="`font-size: 32rpx;color: ${MColor.Red}`">¥20.9</view>
              <view style="font-size: 20rpx;margin-left: 12rpx">原价</view>
              <view :style="`font-size: 20rpx;marginLeft:4rpx;color: ${MColor.Red}`">¥22.9</view>
              <view style="flex: 1" />
              <m-add-sub :now="0" />
            </view>
          </view>
        </view>
      </view>
      <!--      <order-settlement/> -->
    </view>
  </look-pop>
</template>

<style scoped lang="scss">
.shopping-cat {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  //border: 3px solid red;

  .shopping-cat-list {
    box-sizing: border-box;
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 12rpx;
    padding: 12rpx;

    .shopping-cat-list-item {
      box-sizing: border-box;
      width: 100%;
      display: flex;
      flex-direction: row;
      background: white;
      border-radius: 16rpx;
      padding: 12rpx;
      align-items: center;

      .shopping-cat-list-item-center {
        box-sizing: border-box;
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        margin-left: 44rpx;
        min-height: 100rpx;

        .shopping-cat-list-item-center-guige {
          box-sizing: border-box;
          font-size: 20rpx;
          padding: 2rpx 6rpx;
          color: white;
          border-radius: 16rpx;
        }
      }
    }
  }
}
</style>