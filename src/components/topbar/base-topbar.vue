<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, onMounted, ref } from 'vue'
import { MColor } from '@/utils/MColor'
import { numberElseString } from '@/utils/MUtils'

interface Props {
  background?: MColor
  bottomHeight?: number | string
}

const props = withDefaults(defineProps<Props>(), {
  background: MColor.Yellow
})

const mStyle = {
  background: props.background
}

const mButtomStyle = {
  height: numberElseString(props.bottomHeight)
}

const instance = getCurrentInstance()
const contentHeight = ref(0)

async function fetchDataAndGetHeight() {
  await nextTick()
  const query = uni.createSelectorQuery().in(instance)
  query.select('#idContent').boundingClientRect((rect) => {
    if (rect && !Array.isArray(rect) && rect.height) {
      contentHeight.value = rect.height
    }
  }).exec();
};

onMounted(() => {
  fetchDataAndGetHeight()
})

// 获取胶囊按钮位置（仅小程序有效，H5返回默认值）
let rect = { top: 0, height: 0 }
try {
  if (typeof uni.getMenuButtonBoundingClientRect === 'function') {
    rect = uni.getMenuButtonBoundingClientRect()
  }
} catch (e) {
  // H5环境忽略
}
const centerY = rect.top + rect.height / 2

const statusStyle = computed(() => ({
  height: `${centerY - contentHeight.value / 2}px`
}))
</script>

<template>
  <view class="base-topbar" :style="mStyle">
    <view :style="statusStyle" />
    <view id="idContent">
      <slot />
    </view>
    <view :style="mButtomStyle" />
  </view>
</template>

<style scoped lang="scss">
.base-topbar {
  width: 100%;
}
</style>