<script setup lang="ts">
import { reactive, ref } from 'vue'
import SectionTitle from '@/components/SectionTitle/SectionTitle.vue'
import bf from '@/static/image/requestSong/bf.png'
import zt from '@/static/image/requestSong/zt.png'
import { fileUrl } from '@/utils/request'
import { playControl } from '@/api/requestSong/index'
import { userRommId } from '@/stores/app'
import { debounce } from '@/utils/debounce'
import { throttle } from '@/utils/throttle'
import {ImageInfo} from "@/utils/ImageInfo";

const emit = defineEmits(['close'])

function close() {
  emit('close')
}
const roomId = userRommId()

// 歌曲控制状态
const isPlaying = ref(true)
const togglePlay = () => {
  if (isPlaying.value) {
    playControl({ type: '4', roomId: roomId.roomId })
    isPlaying.value = !isPlaying.value
  } else {
    playControl({ type: '4', roomId: roomId.roomId })
    isPlaying.value = !isPlaying.value
  }
  
}
let throttledSend: ReturnType<typeof throttle> | null = null;
function toggleOriginal() { /* 切换原唱逻辑 */
  // 关键：只在第一次调用时创建节流函数，复用实例
  if (!throttledSend) {
    throttledSend = throttle(() => playControl({ type: '2', roomId: roomId.roomId }), 500);
    
  }
  throttledSend()
}
//重唱
function toggleReplay() {
  // 关键：只在第一次调用时创建节流函数，复用实例
  if (!throttledSend) {
    throttledSend = throttle(() => playControl({ type: '1', roomId: roomId.roomId }), 500);
  }
  throttledSend()
}
//切歌
function toggleCut() {
  // 关键：只在第一次调用时创建节流函数，复用实例
  if (!throttledSend) {
    throttledSend = throttle(() => playControl({ type: '3', roomId: roomId.roomId }), 500);
  }
  throttledSend()
}
//评分
function setControlCommand() {
  //18开 41关
  //判断当前是否是评分状态
  if(switchState.score) {
    playControl({ type: '41', roomId: roomId.roomId })
    switchState.score = false
  }else {
    playControl({ type: '18', roomId: roomId.roomId })
    switchState.score = true
  }
}


//全开灯光
function toggleAllLight() {
  // 关键：只在第一次调用时创建节流函数，复用实例
  if (!throttledSend) {
    throttledSend = throttle(() => playControl({ type: '36', roomId: roomId.roomId }), 500);
  }
  throttledSend()
}
//控制音效
let debouncedSendEffect: ReturnType<typeof debounce> | null = null;
function toggleEffect(index: any) {
  const maps = {
    0: '11',//标准
    1: '10',//专业
    2: '12',//K歌
    3: '13'//剧院
  }
  currentEffect.value = index 
  // 关键：只在第一次调用时创建防抖函数，复用实例
  if (!debouncedSendEffect) {
    debouncedSendEffect = debounce(() => playControl({ type: maps[index as keyof typeof maps], roomId: roomId.roomId }), 1000);
  }
  debouncedSendEffect()
}
// 切换灯光
// 提前定义防抖函数实例（setup内全局，只创建一次）
let debouncedSend: ReturnType<typeof debounce> | null = null;
// 4. 切换灯光核心函数（setup内定义）
const toggleLight = (index: 0 | 1 | 2 | 3 | 4) => {
  const maps = {
    0: '31', // 柔和
    1: '32', // 明亮
    2: '33', // 动感
    3: '34', // 浪漫
    4: '35'  // 抒情
  };

  // 更新响应式变量
  currentLight.value = index;

  // 关键：只在第一次调用时创建防抖函数，复用实例
  if (!debouncedSend) {
    debouncedSend = debounce((clickIndex: number) => {
      // 这里能正确获取最新的maps和playControl，因为是参数传递
      playControl({
        type: maps[clickIndex as keyof typeof maps],
        roomId: '43'
      });
    }, 1000);
  }

  // 调用防抖函数，传入当前索引（避免闭包捕获旧值）
  debouncedSend(index);
};
// 音频数值
const audioValues = reactive<any>({
  banzou: 1,
  mic: 1,
  reverb: 1,
  pitch: 1
})

function updateValue(type: string, delta: any) {
  const newVal = audioValues[type] + delta
  if (newVal >= 0 && newVal <= 10) {
    // 发送控制命令   
    audioValues[type] = newVal
  }
}

// 开关状态
const switchState = reactive({
  ai: true,
  score: true
})

// 音效配置
const currentEffect = ref(3) // 默认剧院
const soundEffects = [
  { name: '标准', bg: 'rgba(209, 162, 140, 1)', icon: '/static/image/requestSong/bz.png' },
  { name: '专业', bg: 'rgba(110, 181, 212, 1)', icon: '/static/image/requestSong/zy.png' },
  { name: 'K歌', bg: 'rgba(209, 172, 230, 1)', icon: '/static/image/requestSong/yy.png' },
  {
    name: '剧院',
    bg: 'linear-gradient(90deg, rgba(123, 149, 253, 1) 0%, rgba(172, 51, 193, 1) 100%)',
    icon: '/static/image/requestSong/jy.png'
  }
]

// 灯光配置
const currentLight = ref(0)
const lightModes = [
  { name: '柔和', bg: 'rgba(230, 253, 255, 1)' },
  { name: '明亮', bg: 'rgba(29, 138, 72, 1,0.5)' },
  { name: '动感', bg: 'linear-gradient(90deg, rgba(255, 157, 127, 1) 0%, rgba(249, 108, 92, 1) 100%)' },
  { name: '浪漫', bg: 'rgba(252, 237, 255, 1)' },
  { name: '抒情', bg: 'rgba(172, 51, 193, 1)' }
]

// 空调状态
const acTemp = ref(26)
const acWindSpeed = ref('auto') // 'low', 'medium', 'high', 'auto'
const acMode = ref('auto') // 'auto', 'cool', 'heat', 'fan'
const acSwing = ref('updown') // 'updown', 'leftright', 'stop'
const acPower = ref(true) // true: 开机, false: 关机

const windSpeeds = [
  { label: '低风速', value: 'low' },
  { label: '中风速', value: 'medium' },
  { label: '高风速', value: 'high' },
  { label: '自动', value: 'auto' }
]

const acModes = [
  { label: '自动', value: 'auto', icon: 'A' },
  { label: '制冷', value: 'cool', icon: 'C' },
  { label: '制热', value: 'heat', icon: 'H' },
  { label: '送风', value: 'fan', icon: 'F' }
]

const swingModes = [
  { label: '上下扫风', value: 'updown' },
  { label: '左右扫风', value: 'leftright' },
  { label: '停止扫风', value: 'stop' }
]




// 发送控制命令
 function sendControlCommand(type: string, delta: any, name: string) {
  // 节流处理，避免频繁点击
  const newVal = audioValues[name] + delta
  if (newVal >= 0 && newVal <= 10) {
    // 发送控制命令   
    audioValues[name] = newVal
  }
  const throttledSend = throttle(() => playControl({ type, roomId: roomId.roomId }), 500)
  throttledSend()
}
// 跳转互动
function JumpIn(type: string) {
  uni.navigateTo({
    url: '/pages/requestSong/Interaction/interaction?type=' + type
  })
}
</script>

<template>
  <view class="control-popup-mask" @click="close" @touchmove.stop.prevent>
    <view class="control-popup-content" @click.stop>
      <view class="popup-header">
        <image src="@/static/image/requestSong/down.png" class="close-icon" @click="close" />
      </view>

      <scroll-view class="popup-scroll" scroll-y :show-scrollbar="false">
        <view class="scroll-inner">
          <view class="section-block">
            <view class="song-control-row">
              <view class="control-circle-item" @click="toggleOriginal">
                <view class="circle-btn">
                  <image src="@/static/image/requestSong/yc.png" class="icon" />
                </view>
                <text class="label">原唱</text>
              </view>
              <view class="control-circle-item" @click="togglePlay">
                <view class="circle-btn">
                  <image :src="isPlaying ? bf : zt" class="icon" />
                </view>
                <text class="label">{{ isPlaying ? '暂停' : '播放' }}</text>
              </view>
              <view class="control-circle-item" @click="toggleReplay">
                <view class="circle-btn">
                  <image src="@/static/image/requestSong/cc.png" class="icon" />
                </view>
                <text class="label">重唱</text>
              </view>
              <view class="control-circle-item" @click="toggleCut">
                <view class="circle-btn">
                  <image src="@/static/image/requestSong/qg.png" class="icon" />
                </view>
                <text class="label">切歌</text>
              </view>
              <view class="control-circle-item" @click="setControlCommand" 
                
              >
                <view class="circle-btn" :style="{ background: switchState.score ? 'rgba(253, 241, 0, 1)' : 'rgba(237, 237, 237, 1);' }">
                  <image src="@/static/image/requestSong/sz.png" class="icon" />
                </view>
                <text class="label">
                  {{ switchState.score?'评分开':'评分关' }}
                </text>
              </view>
            </view>

            <view class="audio-adjust-grid">
              <view class="adjust-item">
                <view class="adjust-pill">
                  <view class="round-btn minus" @click="sendControlCommand('5', -1, 'banzou')">
                    <image
                      src="https://img.js.design/assets/img/68ec90d6d56431f9d6569ddc.png#3a067ab5a36196e082203a20c9689040"
                      mode="aspectFit" />
                  </view>
                  <view class="center-info">
                    <text class="val">{{ audioValues.banzou }}</text>
                    <text class="name">伴奏</text>
                  </view>
                  <view class="round-btn plus" @click=" sendControlCommand('6', 1, 'banzou')">
                    <image
                      src="https://img.js.design/assets/img/68ec903b3f22157da675ddab.png#c9885a3d3f4247829a0d9bfc4cbd2cd3"
                      mode="aspectFit" />
                  </view>
                </view>
              </view>
              <view class="adjust-item">
                <view class="adjust-pill">
                  <view class="round-btn minus" @click=" sendControlCommand('8', -1, 'mic')">
                    <image
                      src="https://img.js.design/assets/img/68ec90d6d56431f9d6569ddc.png#3a067ab5a36196e082203a20c9689040"
                      mode="aspectFit" />
                  </view>
                  <view class="center-info">
                    <text class="val">{{ audioValues.mic }}</text>
                    <text class="name">麦克风</text>
                  </view>
                  <view class="round-btn plus" @click=" sendControlCommand('7', 1, 'mic')">
                    <image
                      src="https://img.js.design/assets/img/68ec903b3f22157da675ddab.png#c9885a3d3f4247829a0d9bfc4cbd2cd3"
                      mode="aspectFit" />
                  </view>
                </view>
              </view>
              <!-- <view class="adjust-item">
                <view class="adjust-pill">
                  <view class="round-btn minus" @click=" sendControlCommand('22', -1, 'reverb')">
                    <image
                      src="https://img.js.design/assets/img/68ec90d6d56431f9d6569ddc.png#3a067ab5a36196e082203a20c9689040"
                      mode="aspectFit" />
                  </view>
                  <view class="center-info">
                    <text class="val">{{ audioValues.reverb }}</text>
                    <text class="name">混响</text>
                  </view>
                  <view class="round-btn plus" @click=" sendControlCommand('21', 1, 'reverb')">
                    <image
                      src="https://img.js.design/assets/img/68ec903b3f22157da675ddab.png#c9885a3d3f4247829a0d9bfc4cbd2cd3"
                      mode="aspectFit" />
                  </view>
                </view>
              </view>
              <view class="adjust-item">
                <view class="adjust-pill">
                  <view class="round-btn minus" @click=" sendControlCommand('17', -1, 'pitch')">
                    <image
                      src="https://img.js.design/assets/img/68ec90d6d56431f9d6569ddc.png#3a067ab5a36196e082203a20c9689040"
                      mode="aspectFit" />
                  </view>
                  <view class="center-info">
                    <text class="val">{{ audioValues.pitch }}</text>
                    <text class="name">升降调</text>
                  </view>
                  <view class="round-btn plus" @click=" sendControlCommand('16', 1, 'pitch')">
                    <image
                      src="https://img.js.design/assets/img/68ec903b3f22157da675ddab.png#c9885a3d3f4247829a0d9bfc4cbd2cd3"
                      mode="aspectFit" />
                  </view>
                </view>
              </view> -->
            </view>

            <!-- <view class="switch-row">
              <view class="switch-item">
                <view class="custom-switch" :class="{ active: switchState.ai }"
                  @click="switchState.ai = !switchState.ai">
                  <view class="switch-track" />
                  <view class="switch-thumb" />
                </view>
                <text class="switch-label">AI辅唱</text>
              </view>
              <view class="switch-item">
                <view class="custom-switch" :class="{ active: switchState.score }"
                  @click="setControlCommand">
                  <view class="switch-track" />
                  <view class="switch-thumb" />
                </view>
                <text class="switch-label">评分</text>
              </view>
            </view> -->
          </view>

          <view class="section-block" style="padding-bottom: 0;">
            <view class="interaction-row">
              <view class="inter-card"  @click="JumpIn('photo')">
                <image :src="ImageInfo.ImageSzf" class="inter-icon" mode="aspectFit" />
                <!-- <text class="inter-text">送祝福</text> -->
              </view>
              <view class="inter-card"  @click="JumpIn('barrage')">
                <image :src="ImageInfo.ImageFdm" class="inter-icon" mode="aspectFit" />
                <!-- <text class="inter-text">发弹幕</text> -->
              </view>
              <view class="inter-card"  @click="JumpIn('photo')">
                <image :src="ImageInfo.ImageFzp" class="inter-icon" mode="aspectFit" />
                <!-- <text class="inter-text">发照片</text> -->
              </view>
              <view class="inter-card"  @click="JumpIn('emoji')">
                <image :src="ImageInfo.ImageFbq" class="inter-icon" mode="aspectFit" />
                <!-- <text class="inter-text">发表情</text> -->
              </view>
            </view>
          </view>

          <view class="section-block">
            <view style="height: 25px; margin-bottom: 15px;">
              <SectionTitle title="音效" :size="16" :weight="700" />
            </view>
            <view class="sound-effect-row">
              <view v-for="(item, index) in soundEffects" :key="index" class="effect-item"
                :class="{ active: currentEffect === index }" @click="toggleEffect(index)">
                <view class="effect-circle" :style="{ background: item.bg }">
                  <image :src="item.icon" class="ef-icon" mode="aspectFit" />
                  <text class="ef-text">{{ item.name }}</text>
                  <view v-if="currentEffect === index" class="active-border" />
                </view>
              </view>
            </view>
          </view>

          <view class="section-block">
            <view class="header-row">
              <view style="height: 25px;">
                <SectionTitle title="灯光" :size="16" :weight="700" />
              </view>
              <view class="all-on-btn" @click="toggleAllLight">全开</view>
            </view>
            <view class="light-row">
              <view v-for="(item, index) in lightModes" :key="index" class="light-item"
                :class="{ active: currentLight === index }" @click="toggleLight(index)">
                <view class="light-circle" :style="{ background: item.bg }">
                  <text class="light-name">{{ item.name }}</text>
                  <view v-if="currentLight === index" class="active-border" />
                </view>
              </view>
            </view>
          </view>

          <view class="section-block ac-section">
            <view style="height: 30px;">
              <SectionTitle title="空调控制" :size="20" weight="700" />
            </view>
            <view class="ac-temp-card">
              <view class="icon-btn minus" @click="acTemp--">
                <image
                  src="https://img.js.design/assets/img/68ec90d6d56431f9d6569ddc.png#3a067ab5a36196e082203a20c9689040"
                  mode="widthFix" />
              </view>
              <view class="temp-display">
                <text class="val">{{ acTemp }}℃</text>
                <text class="label">空调温度</text>
              </view>
              <view class="icon-btn plus" @click="acTemp++">
                <image
                  src="https://img.js.design/assets/img/68ec903b3f22157da675ddab.png#c9885a3d3f4247829a0d9bfc4cbd2cd3"
                  mode="widthFix" />
              </view>
            </view>

            <view class="ac-control-card">
              <view class="card-title">风速</view>
              <view class="card-content">
                <view v-for="speed in windSpeeds" :key="speed.value" 
                  class="pill-btn" 
                  :class="acWindSpeed === speed.value ? 'yellow active' : 'gray'"
                  @click="acWindSpeed = speed.value">
                  {{ speed.label }}
                </view>
              </view>
            </view>

            <view class="ac-control-card">
              <view class="card-content mode-row">
                <view v-for="mode in acModes" :key="mode.value" 
                  class="mode-item" 
                  :class="{ active: acMode === mode.value }"
                  @click="acMode = mode.value">
                  <view class="circle-icon" :class="{ 'yellow-bg': acMode === mode.value }">
                    <text class="iconfont" :class="`icon-${mode.value}`">{{ mode.icon }}</text>
                  </view>
                  <text>{{ mode.label }}</text>
                </view>
              </view>
            </view>

            <view class="ac-control-card">
              <view class="card-title">扫风</view>
              <view class="card-content">
                <view v-for="swing in swingModes" :key="swing.value" 
                  class="pill-btn" 
                  :class="acSwing === swing.value ? 'yellow active' : 'gray'"
                  @click="acSwing = swing.value">
                  {{ swing.label }}
                </view>
              </view>
            </view>
          </view>

          <view style="height: 100px;" />
        </view>
      </scroll-view>

      <view class="ac-footer">
        <view class="power-btn off" :class="{ active: !acPower }" @click="acPower = false">关机</view>
        <view class="power-btn on" :class="{ active: acPower }" @click="acPower = true">开机</view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.control-popup-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  background: rgba(0, 0, 0, 0.6);
  z-index: 1000;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;

  .control-popup-content {
    width: 100%;
    height: 85vh;
    // 渐变背景
    background: linear-gradient(0deg, rgba(245, 245, 245, 1) 0%, rgba(253, 241, 0, 1) 100%);
    border-radius: 20px 20px 0px 0px;
    display: flex;
    flex-direction: column;
    position: relative;

    .popup-header {
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      .close-icon {
        width: 27px;
        height: 28px;
      }
    }

    .popup-scroll {
      flex: 1;
      height: 0;

      .scroll-inner {
        padding: 0 12px;
      }
    }

    // 1. 歌曲控制
    .song-control-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 20px;
      padding: 0 10px;

      .control-circle-item {
        display: flex;
        flex-direction: column;
        align-items: center;

        .circle-btn {
          width: 57px;
          height: 57px;
          background: rgba(237, 237, 237, 1);
          box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 8px;

          .icon {
            width: 40px;
            height: 40px;
          }
        }

        .label {
          font-size: 14px;
          font-weight: 400;
          color: rgba(51, 51, 51, 1);
          line-height: 20px;
        }
      }
    }

    // 2. 音频调节
    .audio-adjust-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      margin-bottom: 20px;

      .adjust-item {
        display: flex;
        justify-content: center;

        .adjust-pill {
          width: 150px;
          height: 50px;
          background: rgba(255, 255, 255, 1);
          border: 2px solid rgba(51, 51, 51, 1);
          box-shadow: 0px 2px 10px rgba(0, 0, 0, 0.1);
          border-radius: 30px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 4px;
          box-sizing: border-box;

          .round-btn {
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;

            image {
              width: 25px;
              height: 25px;
            }

            &.minus {
              background: rgba(229, 229, 229, 1);
            }

            &.plus {
              background: rgba(253, 241, 0, 1);
            }
          }

          .center-info {
            display: flex;
            flex-direction: column;
            align-items: center;

            .val {
              font-size: 14px;
              font-weight: 700;
              color: rgba(51, 51, 51, 1);
              line-height: 20px;
            }

            .name {
              font-size: 10px; // 设计稿说16，但空间不够，建议10-12
              font-weight: 400;
              color: rgba(51, 51, 51, 1);
              transform: scale(0.9);
            }
          }
        }
      }
    }

    // 3. 开关
    .switch-row {
      display: flex;
      justify-content: space-around;
      margin-bottom: 25px;

      .switch-item {
        display: flex;
        flex-direction: column;
        align-items: center;

        .custom-switch {
          position: relative;
          width: 112px;
          height: 35px;
          background: rgba(229, 229, 229, 1);
          border-radius: 20px;
          margin-bottom: 8px;
          transition: all 0.3s;

          .switch-track {
            width: 100%;
            height: 100%;
          }

          .switch-thumb {
            position: absolute;
            top: -7px; // (50 - 35)/2 负值向上偏移以居中
            left: 0;
            width: 48px;
            height: 50px;
            background: #fff; // 默认灰色时
            border-radius: 25px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
            transition: all 0.3s;
          }

          &.active {
            // 激活时灰色条变成背景色（这里简单处理为灰色，如果需要和thumb一样变绿可以改）

            .switch-thumb {
              left: 64px; // 112 - 48
              background: rgba(140, 213, 72, 1);
              border: 1px solid rgba(235, 255, 217, 1);
            }
          }
        }

        .switch-label {
          font-size: 16px;
          font-weight: 400;
          color: rgba(51, 51, 51, 1);
        }
      }
    }

    // 4. 互动
    .interaction-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 20px;

      .inter-card {
        width: 22%;
        height: 80px;
        border-radius: 12px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-end;
        padding-bottom: 10px;
        box-sizing: border-box;

        .inter-icon {
          width: 130rpx;
          height: 160rpx;
          margin-bottom: 4px;
        }

        .inter-text {
          font-size: 12px;
          font-weight: 700;
          color: #fff;
        }
      }
    }

    // 通用块
    .section-block {
      background: transparent;
      margin-bottom: 20px;
      background: $uni-color-bg-write;
      box-sizing: border-box;
      border-radius: 15px;
      padding: 12px;

      .header-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .all-on-btn {
        width: 53px;
        height: 28px;
        background: rgba(255, 195, 0, 1);
        border-radius: 20px;
        font-size: 12px;
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
      }
    }

    // 5. 音效
    .sound-effect-row {
      display: flex;
      justify-content: space-between;
      margin-top: 15px;

      .effect-item {
        display: flex;
        flex-direction: column;
        align-items: center;

        .effect-circle {
          position: relative;
          width: 68px;
          height: 68px;
          border-radius: 50%;
          border: 2px solid #fff;
          box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 8px;

          .ef-icon {
            width: 40px;
            height: 40px;
          }

          .ef-text {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 18px;
            font-weight: 700;
            color: rgba(51, 51, 51, 1);
            z-index: 2;
            white-space: nowrap;
          }

          // 激活时的渐变边框模拟 (使用伪元素或绝对定位层)
          .active-border {
            position: absolute;
            top: -6px;
            left: -6px;
            right: -6px;
            bottom: -6px;
            border-radius: 50%;
            border: 6px solid transparent;
            background: linear-gradient(90deg, rgba(255, 141, 26, 1) 0%, rgba(255, 195, 0, 1) 100%) border-box;
            -webkit-mask: linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0);
            -webkit-mask-composite: xor;
            mask-composite: exclude;
            pointer-events: none;
          }
        }
      }
    }

    // 6. 灯光
    .light-row {
      display: flex;
      justify-content: space-between;
      margin-top: 15px;

      .light-item {
        .light-circle {
          position: relative;
          width: 50px;
          height: 50px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);

          .light-name {
            font-size: 12px;
            font-weight: 700;
            color: rgba(51, 51, 51, 1);
          }

          .active-border {
            position: absolute;
            top: -6px;
            left: -6px;
            right: -6px;
            bottom: -6px;
            border-radius: 50%;
            border: 6px solid transparent;
            background: linear-gradient(270deg, rgba(255, 230, 0, 1) 0%, rgba(255, 141, 26, 1) 100%) border-box;
            -webkit-mask: linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0);
            -webkit-mask-composite: xor;
            mask-composite: exclude;
            pointer-events: none;
          }
        }
      }
    }

    // 7. 空调 (样式复刻)
    .ac-section {
      margin-top: 10px;
    }

    .ac-temp-card {
      background: rgba(245, 245, 245, 1);
      border-radius: 36px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 10px;
      margin-top: 15px;
      margin-bottom: 12px;

      .icon-btn {
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;

        >image {
          width: 20px;
          height: 20px;
        }

        &.minus {
          background: rgba(229, 229, 229, 1);
        }

        &.plus {
          background: rgba(255, 235, 59, 1);
        }
      }

      .temp-display {
        display: flex;
        flex-direction: column;
        align-items: center;

        .val {
          font-size: 24px;
          font-weight: 700;
          color: #000;
        }

        .label {
          font-size: 10px;
          color: #999;
        }
      }
    }

    .ac-control-card {
      background: rgba(245, 245, 245, 1);
      border-radius: 7px;
      min-height: 73px;
      margin-top: 12px;
      padding: 10px 15px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: center;

      .card-title {
        font-size: 14px;
        color: rgba(56, 56, 56, 1);
        margin-bottom: 10px;
      }

      .card-content {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .pill-btn {
          width: 80px;
          height: 35px;
          line-height: 35px;
          border-radius: 15px;
          font-size: 12px;
          color: $uni-color-black;
          text-align: center;

          &.gray {
            background: rgba(240, 240, 240, 1);
          }

          &.yellow {
            background: $uni-color-yellow;
            font-weight: 500;
          }
        }

        &.mode-row {
          justify-content: space-around;

          .mode-item {
            display: flex;
            flex-direction: column;
            align-items: center;

            .circle-icon {
              width: 40px;
              height: 40px;
              border-radius: 50%;
              background: #F5F5F5;
              display: flex;
              align-items: center;
              justify-content: center;
              margin-bottom: 4px;

              &.yellow-bg {
                background: $uni-color-yellow;
              }
            }

            text {
              font-size: 12px;
              color: $uni-color-black;
            }
          }
        }
      }
    }

    // 底部 Footer
    .ac-footer {
      height: 75px;
      background: rgba(255, 255, 255, 1);
      box-shadow: 0px 2px 10px rgba(0, 0, 0, 0.1);
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 60px;
      padding-bottom: constant(safe-area-inset-bottom);
      padding-bottom: env(safe-area-inset-bottom);

      .power-btn {
        width: 101px;
        height: 39px;
        line-height: 39px;
        text-align: center;
        border-radius: 8px;
        font-size: 16px;
        font-weight: 400;
        color: rgba(51, 51, 51, 1);
        background: rgba(240, 240, 240, 1);

        &.on.active {
          background: rgba(253, 241, 0, 1);
        }

        &.off.active {
          background: #ccc;
        }
      }
    }
  }
}
</style>