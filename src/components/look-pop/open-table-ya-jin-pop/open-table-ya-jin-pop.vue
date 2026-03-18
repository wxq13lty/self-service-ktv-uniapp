<script setup lang="ts">
import MBaseColumn from '@/components/base/m-base-column.vue'
import MButton from '@/components/button/m-button.vue'
import LookPop from '@/components/look-pop/look-pop.vue'
import ZhiFuItem from '@/components/zhi-fu-item/zhi-fu-item.vue'
import { MColor } from '@/utils/MColor'
import {ImageInfo} from "@/utils/ImageInfo";

const emits = defineEmits(['onDismiss'])
function onDismiss() {
  emits('onDismiss')
}
</script>

<template>
  <look-pop title="押金开台" @on-dismiss="onDismiss">
    <view class="content">
      <m-base-column>
        <m-button width="100%" :font-size="28" :
                  :font-size-end="40" :text-end-color="MColor.Orange" text-end="2025-12-12 11:11"
                  :src-end="ImageInfo.icon_edit" :src-end-size="39">
开始时间
        </m-button>
        <m-button width="100%" :font-size="28" :
                  :font-size-end="28" text-end="￥125.56元">
预付费用
        </m-button>
        <m-button width="100%" :font-size="28" :
                  :font-size-end="28" text-end="￥100元">
最低费用
        </m-button>
        <m-button width="100%" :font-size="28" :
                  :font-size-end="28" text-end="￥0.01元 /分钟">
计费价格
        </m-button>
      </m-base-column>
      <view style="height: 44rpx" />
      <m-base-column :style="`font-size: 24rpx;color:${MColor.DarkGray}`">
        <text style="white-space: normal;width: 100%;display: block">
          押金在您订单结束5分钟内自动原路退还，提前结束订单，需要归还所有设备
        </text>
      </m-base-column>
    </view>
    <view style="height: 181rpx" />
    <zhi-fu-item />
  </look-pop>
</template>

<style scoped lang="scss">
.open-table-ya-jin-pop {
  .content {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
  }
}
</style>