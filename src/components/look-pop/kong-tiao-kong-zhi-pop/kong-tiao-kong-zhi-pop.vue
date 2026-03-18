<script setup lang="ts">
import { ref } from 'vue'
import MButton from '@/components/button/m-button.vue'
import LookPop from '@/components/look-pop/look-pop.vue'
import { MColor } from '@/utils/MColor'
import {ImageInfo} from "@/utils/ImageInfo";

const emit = defineEmits(['onDismiss'])
function onDismiss() {
  emit('onDismiss')
}

const wenDu = ref(26)
function clickWenDu(addSub: number) {
  wenDu.value += addSub
}

const fengSuList = ['低风速', '中风速', '高风速', '自动']
const selectorFengSu = ref(3)
function clickSelectorFengSu(index: number) {
  selectorFengSu.value = index
}
function fengSuColor(index: number) {
  return selectorFengSu.value === index ? MColor.Yellow : MColor.LightGray
}

const typeList = [{
  src: ImageInfo.icon_kongtiao_black,
  name: '自动'
}, {
  src: ImageInfo.icon_zhileng_black,
  name: '制冷'
}, {
  src: ImageInfo.icon_zhileng_black,
  name: '制热'
}, {
  src: ImageInfo.icon_sun_black,
  name: '送风'
}]
const selectorType = ref(0)
function clickSelectorType(index: number) {
  selectorType.value = index
}
function typeColor(index: number) {
  return selectorType.value === index ? MColor.Yellow : MColor.LightGray
}

const saoFengList = ['上下扫风', '左右扫风', '停止扫风']
const selectorSaoFeng = ref(0)
function clickSelectorSaoFeng(index: number) {
  selectorSaoFeng.value = index
}
function saoFengColor(index: number) {
  return selectorSaoFeng.value === index ? MColor.Yellow : MColor.LightGray
}
</script>

<template>
  <look-pop title="空调控制" @on-dismiss="onDismiss">
    <view style="width: 100%;box-sizing: border-box;margin-top: 51rpx;display: flex;flex-direction: row">
      <view style="width: 47rpx" />
      <view class="add-sub">
        <image style="width: 81rpx;height: 81rpx" :src="ImageInfo.icon_sub_gray"
               @tap.stop="clickWenDu(-1)" />
        <view class="ColumnCenter" style="width: 50%">
          <view style="font-size: 48rpx">{{ wenDu }}℃</view>
          <view style="font-size: 20rpx;margin-top: 18rpx">空调温度</view>
        </view>
        <image style="width: 81rpx;height: 81rpx" :src="ImageInfo.icon_add_yellow"
               @tap.stop="clickWenDu(1)" />
      </view>
      <view style="width: 47rpx" />
    </view>
    <view style="height: 23rpx" />
    <view class="ColumnCenter" style="padding:0 12rpx;font-size: 28rpx;gap: 23rpx;background: transparent">
      <view class="ItemColumnCenter">
        <text>风速</text>
        <view class="RowCenter" style="gap: 27rpx">
          <View v-for="(item, index) in fengSuList" :key="index" class="Tag"
                :style="`background:${fengSuColor(index)}`" @tap.stop="clickSelectorFengSu(index)">
{{ item }}
          </View>
        </view>
      </view>
      <view class="ItemColumnCenter">
        <text>模式</text>
        <view class="RowCenter" style="gap: 27rpx">
          <view v-for="(item, index) in typeList" :key="index" class="ColumnCenter"
                style="flex: 1;gap: 4rpx" @tap.stop="clickSelectorType(index)">
            <view class="CenterCircle"
                  :style="`width: 81rpx;height: 81rpx;background:${typeColor(index)}`">
              <image style="width: 51rpx;height: 51rpx" :src="item.src" />
            </view>
            <text>{{ item.name }}</text>
          </view>
        </view>
      </view>
      <view class="ItemColumnCenter">
        <text>扫风</text>
        <view class="RowCenter" style="gap:27rpx">
          <View v-for="(item, index) in saoFengList" :key="index" class="Tag"
                :style="`background:${saoFengColor(index)}`" @tap.stop="clickSelectorSaoFeng(index)">
{{ item }}
          </View>
        </view>
      </view>
    </view>
    <view class="RowCenter" style="margin-top: 32rpx;width: 100%;padding: 30rpx 0;border-radius: 16rpx;gap: 81rpx">
      <m-button :background-color="MColor.LightGray" :width="206" :height="79">关机</m-button>
      <m-button :background-color="MColor.Yellow" :width="206" :height="79">开机</m-button>
    </view>
  </look-pop>
</template>

<style scoped lang="scss">
.Center {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.CenterCircle {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 50rpx;
}

.ColumnCenter {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  background: white;
}

.RowCenter {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  align-items: center;
  background: white;
}

.add-sub {
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  align-items: center;
  //margin-top: 51rpx;
  //margin-left: 47rpx;
  //margin-right: 47rpx;
  padding: 4rpx 26rpx;
  justify-content: space-between;
  background: white;
  border-radius: 50rpx;
  flex: 1;
}

.ItemColumnCenter {
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  border-radius: 16rpx;
  background: white;
  padding: 12rpx 30rpx;
  gap: 35rpx;
}

.Tag {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  height: 71rpx;
  text-align: center;
  border-radius: 50rpx;
}
</style>