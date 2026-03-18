<script setup lang="ts">
import MBaseColumn from '@/components/base/m-base-column.vue'
import MBaseRow from '@/components/base/m-base-row.vue'
import MButton from '@/components/button/m-button.vue'
import LookPop from '@/components/look-pop/look-pop.vue'
import OpenTable from '@/components/open-table/open-table.vue'
import TimeScope from '@/components/time-scope/time-scope.vue'
import { ImageInfo } from '@/utils/ImageInfo'
import { MColor } from '@/utils/MColor'

const emit = defineEmits(['onDismiss'])
function onDismiss() {
  emit('onDismiss')
}
</script>

<template>
  <look-pop title="更换场地" @on-dismiss="onDismiss">
    <view class="change-venue-pop">
      <view style="height: 44rpx" />
      <time-scope />
      <view style="height: 33rpx" />
      <m-base-row style="height: 200rpx">
        <image style="width: 200rpx;height: 200rpx;" :src="ImageInfo.NormalPicture" />
        <view
            style="flex: 1;height: 200rpx;margin-left: 24rpx;display: flex;flex-direction: column;justify-content: center;">
          <text class="change-venue-pop-Name">
            <text
                :style="`font-size: 24rpx;color: white;padding: 6rpx 16rpx;border-radius: 16rpx;background:${MColor.BlackGray}`">
              大包
            </text>
            <text style="font-size: 32rpx;margin-left: 12rpx;font-weight: bold">
              V777【大玻璃窗、沙发】占位占位占位占位占位
            </text>
          </text>
          <m-button :src-left="ImageInfo.IconShare" :src-left-spacing="6" :src-left-size="37" :font-size="24"
                    :border-radius-circle="true"
                    :border-color="MColor.BlackGray"
                    :padding-vertical="14" :padding-horizontal="50">
            分享好友
          </m-button>
        </view>
      </m-base-row>
      <view style="height: 28rpx" />
      <open-table title="全部场地" :show-open-click="false">
        <view style="height: 41rpx" />
        <view class="change-venue-pop-venue">
          <m-base-column>
            <text class="change-venue-pop-venue-item-tag" :style="`background:${MColor.BlackGray}`">大包</text>
            <text style="width: 10rpx" />
            <text>场地名称</text>
          </m-base-column>
        </view>
        <view style="height: 14rpx" />
        <m-base-row>
          <image style="width: 52rpx;height: 52rpx;border-radius: 50rpx" :src="ImageInfo.Home" />
          <view style="width: 8rpx" />
          <m-button :background-color="MColor.Yellow" :padding-horizontal="12" :padding-vertical="2">微信昵称</m-button>
        </m-base-row>
        <m-button :padding-horizontal="20" :padding-vertical="6">空闲中</m-button>
      </open-table>
    </view>
  </look-pop>
</template>

<style scoped lang="scss">
.change-venue-pop {
  box-sizing: border-box;
  width: 100%;
  padding: 0 12rpx;

  .change-venue-pop-Name {
    flex: 1;
    display: -webkit-box; /* 将对象作为伸缩盒子模型显示 */
    -webkit-box-orient: vertical; /* 设置伸缩盒子子元素的排列方式 */
    -webkit-line-clamp: 2; /* 最多显示两行 */
    overflow: hidden; /* 超出隐藏 */
    text-overflow: ellipsis; /* 超出显示省略号 */
    word-break: break-word; /* 长英文/数字可断行，避免溢出 */
  }

  .change-venue-pop-venue {
    box-sizing: border-box;
    width: 100%;
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  .change-venue-pop-venue-item-tag {
    padding: 4rpx 7rpx;
    border-radius: 16rpx;
    font-size: 24rpx;
  }
}
</style>