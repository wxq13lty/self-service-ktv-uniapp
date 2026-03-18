<script setup lang="ts">
import OpenTableGroupBuyPopTime from '@/components/look-pop/open-table-group-buy-pop/open-table-group-buy-pop-time.vue'

interface Props {
  startTime?: string
  startDate?: string
  endTime?: string
  endDate?: string
  enabled?: boolean
}

withDefaults(defineProps<Props>(), {
  startTime: '19:00',
  startDate: '2025-12-15',
  endTime: '21:00',
  endDate: '2025-12-15',
  enabled: false
})

// const startTime = ref(props.startTime)
</script>

<template>
  <view class="time-scope">
    <view style="display: flex;flex-direction: row;align-items: center;justify-content: center;">
      <open-table-group-buy-pop-time class="time-scope-Item" title="开始时间" :time="startTime" :date="startDate"
        :enabled="true" />
      <view style="display: flex;flex-direction: column;align-items: center;margin: 0 34rpx">
        <text>共4小时</text>
        <text class="time-scope-center">---------------------------</text>
      </view>
      <open-table-group-buy-pop-time class="time-scope-Item" title="结束时间" :time="endTime" :date="endDate"
        :enabled="false" />
    </view>
  </view>
</template>

<style scoped lang="scss">
.time-scope {
  .time-scope-Item {
    display: flex;
    //flex: 1;
  }

  .time-scope-center {
    width: 200rpx;
    white-space: nowrap;
    overflow: hidden;
  }
}
</style>