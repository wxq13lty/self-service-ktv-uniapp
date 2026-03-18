<script setup lang="ts">
import MButton from '@/components/button/m-button.vue'
import { MColor } from '@/utils/MColor'

interface Props {
  title: string
  content?: string
  showOpenClick?: boolean
}

withDefaults(defineProps<Props>(), {
  showOpenClick: true
})

const emits = defineEmits(['clickOpen'])

function clickOpen() {
  emits('clickOpen')
}

const titleStyle = {
  fontSize: '36rpx',
  fontWeight: 'bold'
  // background: MColor.BackgroundText,
}
</script>

<template>
  <view class="open-table">
    <view class="open-table-left">
      <view :style="titleStyle">{{ title }}</view>
      <view :style="`font-size: 28rpx;color:${MColor.DarkGray}`">{{ content }}</view>
      <view class="open-table-text">
        <slot />
      </view>
    </view>
    <m-button v-if="showOpenClick"
              :width="158"
              :height="67"
              :border-radius-circle="true"
              :background-color="MColor.Yellow"
              :font-size="24"
              @tap="clickOpen">
去开启
    </m-button>
  </view>
</template>

<style scoped lang="scss">
.open-table {
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  border-radius: 16rpx;
  padding: 24rpx 30rpx;
  align-items: center;
  background-color: white;

  .open-table-left {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    flex: 1;

    .open-table-text {
      box-sizing: border-box;
      width: 100%;
      white-space: normal;
      display: block;
      word-break: break-word;
    }
  }
}
</style>