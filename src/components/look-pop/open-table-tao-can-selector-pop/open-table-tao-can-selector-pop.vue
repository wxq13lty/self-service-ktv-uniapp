<script setup lang="ts">
import type { TaoCanModel } from '@/model/TaoCanModel'
import MBaseColumn from '@/components/base/m-base-column.vue'
import LookPop from '@/components/look-pop/look-pop.vue'
import TaoCan from '@/components/taocan/tao-can.vue'
import { MColor } from '@/utils/MColor'

const props = defineProps<{ list: TaoCanModel[] }>()

const emit = defineEmits(['onDismiss', 'onClickBuy'])
function onDismiss() {
  emit('onDismiss')
}
console.log(props.list)
</script>

<template>
  <look-pop title="套餐选择" :z-index="1000" @on-dismiss="onDismiss">
    <m-base-column :background="MColor.Transparent" :gap="20">
      <tao-can v-for="(item, index) in list" :key="index" :data="item"
        @on-click-buy="() => { emit('onClickBuy', item) }" />
    </m-base-column>
  </look-pop>
</template>