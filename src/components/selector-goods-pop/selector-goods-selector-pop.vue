<script setup lang="ts">
import type { RoomOrderRequest } from '@/model/RoomOrderRequest'
import type { TaoCanModel } from '@/model/TaoCanModel'
import { ref } from 'vue'
import MBaseColumn from '@/components/base/m-base-column.vue'
import MButton from '@/components/button/m-button.vue'
import { MButtonDisplay } from '@/components/button/MButtonDisplay'
import LookPop from '@/components/look-pop/look-pop.vue'
import { MColor } from '@/utils/MColor'
import SelectorPackageZixuan from '../selector-package-zixuan/selector-package-zixuan.vue'

const props = withDefaults(defineProps<Props>(), {})
const emit = defineEmits(['onDismiss', 'clickOk'])
function onDismiss() {
	emit('onDismiss')
}

interface Props {
	data: TaoCanModel
}

const requestChange = ref<RoomOrderRequest | null>(null)
function clickOk() {
	if (requestChange.value === null || requestChange.value.goods === null || requestChange.value.goods.length === 0) {
		uni.showToast({
			title: '请选择商品',
			icon: 'none'
		})
		return
	}
	const notHasSpecId = requestChange.value.goods?.some((item) => {
		return item.specId === null || item.specId.length < 2
	})
	if (notHasSpecId) {
		uni.showToast({
			title: '请选择规格',
			icon: 'none'
		})
		return
	}
	emit('clickOk', requestChange.value)
}
</script>

<template>
	<look-pop title="自选商品" @on-dismiss="onDismiss">
		<m-base-column>
			<selector-package-zixuan :data="props.data" @on-change="(request) => { requestChange = request }" />
			<view style="height: 46rpx" />
			<view style="box-sizing: border-box;padding: 0 28rpx">
				<m-button :height="80" :display="MButtonDisplay.Flex" :background="MColor.Yellow"
					@tap.stop="clickOk">
确定购买
</m-button>
			</view>
		</m-base-column>
	</look-pop>
</template>

<style scoped lang="scss">
.selector-goods-selector-pop {
	box-sizing: border-box;
	padding: 12rpx;
	display: flex;
	flex-direction: column;
}

.speStyle {
	box-sizing: border-box;
	padding: 4rpx 14rpx;
	border-radius: 50rpx;
	border: 0.98rpx solid rgba(0, 0, 0, 1);
}
</style>