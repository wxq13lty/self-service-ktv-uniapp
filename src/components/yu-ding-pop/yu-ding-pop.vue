<script setup lang="ts">
import type { YuDingModel } from '@/components/yu-ding-pop/YuDingModel'
import LookPop from '@/components/look-pop/look-pop.vue'
import { MColor } from '@/utils/MColor'

interface Props {
  list?: YuDingModel[]
}

withDefaults(defineProps<Props>(), {
  list: () => [
    {
      time: '12月12日 13:00-19:00',
      status: 1
    },
    {
      time: '12月15日 09:00-12:00',
      status: 2
    },
    {
      time: '12月16日 14:00-18:00',
      status: 2
    },
    {
      time: '12月17日 14:00-18:00',
      status: 1
    }
  ]
})

const emits = defineEmits(['onDismiss'])

function onDismiss() {
  emits('onDismiss')
}

function tagColor(status: number) {
  if (status === 1) {
    return MColor.GreenLinearGradient
  } else if (status === 2) {
    return MColor.RedLinearGradient
  }
}
function bgColor(status: number) {
  if (status === 1) {
    return MColor.Green
  } else if (status === 2) {
    return MColor.Yellow
  }
}
</script>

<template>
  <look-pop :show-click="true" title="预定时间" @on-dismiss="onDismiss">
    <view class="yu-ding-pop-content-list">
      <view v-for="(item, index) in list" :key="index" class="yu-ding-pop-content-list-item"
        :style="`background:${bgColor(item.status)}`">
        <view :style="`width:6rpx;height:71rpx;background:${tagColor(item.status)}`" />
        <text style="margin-left: 12rpx">{{ item.time }}</text>
        <text style="margin-left: auto">{{ item.status === 1 ? "已预订" : "消费中" }}</text>
      </view>
    </view>
  </look-pop>
</template>

<style scoped lang="scss">
.yu-ding-pop-content-list {
  margin-top: 27rpx;
  box-sizing: border-box;
  padding: 12rpx 12rpx 45rpx;
  background: white;
  width: 100%;
  border-radius: 15rpx;
  display: flex;
  flex-direction: column;
  gap: 49rpx;

  .yu-ding-pop-content-list-item {
    display: flex;
    flex-direction: row;
    align-items: center;
    border-radius: 18rpx;
    box-sizing: border-box;
    padding: 12rpx;
    font-size: 32rpx;
  }
}
</style>