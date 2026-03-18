<script lang="ts" setup>
import type { SelectorTaocanOrderTimeModel } from './SelectorTaocanOrderTimeModel'
import { ref } from 'vue'
import { MColor } from '@/utils/MColor'
import LookPop from '../look-pop.vue'
import { SelectorTaocanOrderStatus } from './SelectorTaocanOrderTimeModel'

interface Props {
    toDayTimeModel: SelectorTaocanOrderTimeModel// 选择的套餐时间
    orderTimeList: SelectorTaocanOrderTimeModel[]// 订单占用时间列表
}
const props = withDefaults(defineProps<Props>(), {})

const emit = defineEmits(['onDismiss', 'onSelectTime'])
function onDismiss() {
    emit('onDismiss')
}

interface TimeModel {
    time: number
    list: TimeModel[]
    status: SelectorTaocanOrderStatus
}

function getTimeList(startTime: number, endTime: number) {
    const list: TimeModel[] = []
    const getAddTime = () => {
        const lastTime = list[list.length - 1]?.time
        if (lastTime === null) {
            return startTime
        } else {
            return startTime + 30 * 60 * 1000
        }
    }
    while (getAddTime() < endTime) {
        const addTime = getAddTime()

        const status = SelectorTaocanOrderStatus.None
        props.orderTimeList.forEach((item) => {
            if (status === SelectorTaocanOrderStatus.None && addTime > item.startTime && addTime < item.endTime) {
                // status = item.status
            }
        })
        list.push({
            time: addTime,
            list: [],
            status
        })
    }
    return list
}

const currentDate = new Date()
const dateList = ref<TimeModel[]>([])
for (let i = 0; i < 5; i++) {
    const startTime = props.toDayTimeModel.startTime + (24 * 60 * 60 * 1000 * i)
    const endTime = props.toDayTimeModel.endTime + (24 * 60 * 60 * 1000 * i)
    let currentTime = currentDate.getTime()
    if (currentTime < startTime) {
        currentTime = startTime
    }
    if (i === 0) {
        dateList.value.push({
            time: currentTime,
            list: getTimeList(currentTime, endTime),
            status: SelectorTaocanOrderStatus.None
        })
    } else {
        dateList.value.push({
            time: startTime,
            list: getTimeList(startTime, endTime),
            status: SelectorTaocanOrderStatus.None
        })
    }
}

const tabIndex = ref(0)
function tabStyle(index: number) {
    if (tabIndex.value === index) {
        return {
            border: `2rpx solid ${MColor.BlackGray}`,
            background: MColor.Yellow
        }
    } else {
        return {
            background: MColor.White
        }
    }
}
</script>

<template>
    <LookPop title="选择时间" :z-index="1001" @on-dismiss="onDismiss">
        <view class="selector-taocan-time">
            <view class="selector-taocan-time-top">
                <view v-for="(item, index) in dateList" :key="index" :style="tabStyle(1)">
                    <view style="font-size: 36rpx;font-weight: bold;">{{ item.time }}</view>
                    <view>今日</view>
                </view>
            </view>
        </view>
    </LookPop>
</template>

<style lang="scss" scoped>
.selector-taocan-time {
    box-sizing: border-box;
    width: 100%;
    display: flex;
    flex-direction: column;

    .selector-taocan-time-top {
        box-sizing: border-box;
        width: 100%;
        display: flex;
        flex-direction: row;
        background: white;
        padding: 24rpx 0;
        overflow: scroll;
        border-radius: 16rpx;
        gap: 16rpx;

        .selector-taocan-time-top-item {
            box-sizing: border-box;
            box-shadow: 0rpx 4.06rpx 8.13rpx rgba(0, 0, 0, 0.25);
            padding: 4rpx;
            border-radius: 16rpx;
            display: flex;
            flex-direction: column;
            align-items: center;
        }
    }
}
</style>