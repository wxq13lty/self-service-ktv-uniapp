<script setup lang="ts">
import LookPop from '@/components/look-pop/look-pop.vue'

const emit = defineEmits(['onDismiss'])
function onDismiss() {
  emit('onDismiss')
}
</script>

<template>
  <look-pop title="选择优惠券" :show-click="false" :z-index="1000" @on-dismiss="onDismiss">
    <view class="selector-coupon-pop" @tap="onDismiss">
      <image src="@/static/image/test/man_jian_quan.png" />
      <image src="@/static/image/test/shang_pin_quan.png" />
      <image src="@/static/image/test/jia_shi_quan.png" />
    </view>
  </look-pop>
</template>

<style scoped lang="scss">
.selector-coupon-pop {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20rpx 0;

  image {
    width: 100%;
    height: 34vw;
  }
}
</style>