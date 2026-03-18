<script setup lang="ts">
import { computed, ref } from 'vue'
import Navbar from '@/components/navbar/navbar.vue'
import { fileUrl } from '@/utils/request'
import {ImageInfo} from "@/utils/ImageInfo";
// 合作
function goCollaboration() {
  uni.navigateTo({
    url: '/pages/my/collaboration/collaboration'
  })
}
const activeTab = ref(0) // 0: KTV, 1: 其他

const ktvCards = [
  { title: '包授权', en: 'Authorize' },
  { title: '包选址', en: 'Choose a Location' },
  { title: '包装修', en: 'Remodel' },
  { title: '包设备', en: 'Equipment' },
  { title: '包培训', en: 'Training' },
  { title: '包开业', en: 'Grand Opening' }
]

// 这里你可以定义另一组数据，演示切换效果
const otherCards = [
  { title: '包运营', en: 'Operation' },
  { title: '包引流', en: 'Traffic' },
  { title: '包系统', en: 'System' },
  { title: '包售后', en: 'Service' }
]

const currentCards = computed(() => {
  return activeTab.value === 0 ? ktvCards : otherCards // 简单演示，你可以都用 ktvCards
})
</script>

<template>
  <view class="main">
    <Navbar :back="true" :transparent="true" title="品牌介绍" />

    <scroll-view scroll-y class="scroll-container">
      <view class="content">
<view class="top-section">
          <view class="ktv-title">
            <view class="ktv-name">唛氪KTV</view>
            <view class="ktv-logo" />
          </view>
          <view class="projectType">
            <view class="type-number">
              <view class="tags-row">
                <view class="tag-item">
                  <text class="tag-title">AI智慧</text>
                  <text class="tag-sub">KTV</text>
                </view>
                <view class="tag-item">
                  <text class="tag-title">AI智慧</text>
                  <text class="tag-sub">台球</text>
                </view>
              </view>
              <view class="data-row">
                <text class="big-num">100000000+</text>
                <text class="data-label">累计服务人次</text>
              </view>
            </view>
            <view class="tight-icon" />
          </view>
        </view>

        <view class="brand-intro">
          <view class="intro-gray-box" />
          <view class="intro-text">
            <view class="text-p">
              唛氪KTV秉承“娱乐+智能”的经营理念，通过智能物联网技术，将传统产业与创新商业模式以及现代科技相融合，打造了
              <text
                  class="bold">
AI智慧KTV、AI智慧台球、AI智慧棋牌、AI网吧
              </text>
              等多种业态，满足了年轻人对娱乐活动更平价、更智能的需求。
            </view>
            <view class="text-p">
              结合年轻人的“搭子文化”，唛氪KTV利用“线上+线下”融合场景，不仅为年轻人构建更多的线下社交场景，还让社交变得更有温度，让更多年轻人感受到智能+带来的社交娱乐新体验。
            </view>
            <view class="text-p">
              未来我们将不断进取，满足更多中国人民对美好生活的向往。
            </view>
          </view>
        </view>

        <view class="space-product">
          <view class="sp-header">空间产品</view>
          <view class="sp-content">
            <view class="logo-row">
              <view class="sp-logo" />
              <view class="sp-info">
                <text class="sp-name">唛氪KTV</text>
                <image :src="ImageInfo.icon_logo_title" class="sp-sub-img" mode="heightFix" />
              </view>
            </view>
            <view class="sp-slogan">AI智慧社交娱乐空间</view>
          </view>
          <view class="sp-gray-footer" />
        </view>

        <view class="service-24h">
          <view class="s24-top">
            <view class="s24-text">
              <view>24小时营业</view>
              <view>无任何隐形消费</view>
            </view>
            <image class="s24-img" src="@/static/image/my/aboutMy/1.png" />
          </view>
          <view class="s24-gray-bottom" />
        </view>

        <view class="image-sequence">
          <image class="img-item img-ktv" :src="`${fileUrl}about_my_2.png`" mode="widthFix" />
          <image class="img-item img-policy" :src="`${fileUrl}about_my_3.png`" mode="widthFix" />
          <image class="img-item img-adv" :src="`${fileUrl}about_my_4.png`" mode="widthFix" />
        </view>

        <view class="service-tabs-section">
          <view class="tabs-container">
            <view class="tab-item" :class="{ active: activeTab === 0 }" @click="activeTab = 0">
              <view v-if="activeTab === 0" class="tab-bg" />
              <text class="tab-text">KTV</text>
            </view>
            <view class="tab-item" :class="{ active: activeTab === 1 }" @click="activeTab = 1">
              <view v-if="activeTab === 1" class="tab-bg" />
              <text class="tab-text">棋牌/台球/网吧</text>
            </view>
          </view>

          <view class="cards-grid">
            <view v-for="(card, index) in currentCards" :key="index" class="service-card">
              <view class="card-content">
                <text>{{ card.title }}</text>
              </view>
              <view class="card-footer">
                <text>{{ card.en }}</text>
              </view>
            </view>
          </view>

          <view class="bottom-action" @click="goCollaboration">
            <view class="btn-know">马上了解</view>
            <view class="hotline">400-000-123</view>
            <image class="bottom-logo" :src="ImageInfo.icon_logo" mode="widthFix" />
          </view>
        </view>
</view>
    </scroll-view>
  </view>
</template>

<style lang="scss" scoped>
$font-family: '阿里巴巴普惠体';
/* 引入其他字体，如果没有引入阿里妈妈数黑体，会回退到默认字体 */
$font-num: 'Alimama ShuHeiTi', 'Arial', sans-serif;

.main {
  background-image: url('https://img.js.design/assets/img/690d9dfd40d5d2a02e2729dd.jpg#466a9371f5e63a4077a7f0de97fec52a');
  background-repeat: no-repeat;
  background-size: 100% 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .scroll-container {
    flex: 1;
    height: 0;
  }

  .content {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding-bottom: 50px;

    /* 1. 顶部区域 (加回 Padding) */
    .top-section {
      width: 100%;
      box-sizing: border-box;
      padding: 0 12px;
      display: flex;
      flex-direction: column;
      align-items: center;

      .ktv-title {
        width: 147px;
        height: 71px;
        margin-top: 14px;
        display: flex;
        flex-direction: column;
        align-items: center;

        .ktv-name {
          height: 44px;
          font-size: 36px;
          font-weight: 400;
          color: rgba(0, 0, 0, 1);
          font-family: $font-family;
        }

        .ktv-logo {
          width: 147px;
          height: 24px;
          background-image: url("https://api.micktv.cn/login/icon_logo_title.png");
          background-size: 100%;
          background-repeat: no-repeat;
          background-position: center center;
        }
      }

      .projectType {
        width: 100%;
        height: 122px;
        border-radius: 20px;
        background: linear-gradient(180deg, rgba(255, 249, 196, 0.5) 0%, rgba(255, 255, 255, 0.5) 100%);
        box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
        box-sizing: border-box;
        padding: 17px;
        display: flex;
        justify-content: space-between;
        margin-top: 20px;

        .type-number {
          width: 194px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          margin-right: 10px;

          .tags-row {
            display: flex;

            .tag-item {
              display: flex;
              flex-direction: column;
              margin-right: 20px;

              .tag-title {
                font-family: $font-family;
                font-size: 24px;
                font-weight: 700;
                color: rgba(51, 51, 51, 1);
                line-height: 1.2;
                align-self: flex-start;
              }

              .tag-sub {
                font-family: $font-family;
                font-size: 14px;
                font-weight: 400;
                color: rgba(51, 51, 51, 1);
                line-height: 1.2;
                align-self: flex-end;
              }
            }
          }

          .data-row {
            width: 100%;
            display: flex;
            flex-direction: column;

            .big-num {
              font-family: $font-family;
              font-size: 24px;
              font-weight: 700;
              color: rgba(51, 51, 51, 1);
              line-height: 1.2;
              align-self: flex-start;
              white-space: nowrap;
            }

            .data-label {
              font-family: $font-family;
              font-size: 14px;
              font-weight: 400;
              color: rgba(51, 51, 51, 1);
              line-height: 1.2;
              align-self: flex-end;
            }
          }
        }

        .tight-icon {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: url(https://img.js.design/assets/img/68fad1f9ba276a0e8a4ee7c5.png#a81c476ec4ea0773f6d38c889fa73e9c);
          background-size: 100%;
          background-repeat: no-repeat;
          flex-shrink: 0;
          align-self: center;
        }
      }
    }

    /* 2. 品牌介绍部分 */
    .brand-intro {
      width: 100%;
      height: 380px;
      background: rgba(255, 255, 255, 0.61);
      margin-top: 20px;
      /* 与上方的间距 */
      display: flex;
      align-items: flex-start;
      padding-top: 0;

      .intro-gray-box {
        width: 139px;
        height: 380px;
        opacity: 1;
        background: rgba(229, 229, 229, 1);
        box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
        margin-left: 17px;
        flex-shrink: 0;
      }

      .intro-text {
        flex: 1;
        height: 352px;
        margin-left: 9px;
        margin-right: 12px;
        margin-top: 14px;
        font-family: $font-family;
        font-size: 14px;
        font-weight: 400;
        color: rgba(56, 56, 56, 1);
        line-height: 19.21px;

        .text-p {
          text-indent: 2em;
          margin-bottom: 8px;
        }

        .bold {
          font-weight: 700;
        }
      }
    }

    /* 3. 空间产品部分 */
    .space-product {
      background-color: #FFFFFF;
      width: 100%;
      height: 238px;
      margin-top: 7px;
      display: flex;
      flex-direction: column;
      align-items: center;

      .sp-header {
        width: 350px;
        height: 43px;
        border-radius: 8px;
        background: linear-gradient(90deg, rgba(255, 235, 59, 1) 0%, rgba(255, 244, 145, 1) 100%, rgba(245, 255, 235, 1) 101%, rgba(255, 255, 255, 0) 102%);
        box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);

        /* 文字居中 */
        display: flex;
        justify-content: center;
        align-items: center;
        font-family: $font-family;
        font-size: 24px;
        font-weight: 400;
        color: rgba(51, 51, 51, 1);
        z-index: 1;
        /* 盖在白色内容上方 */
        margin-bottom: -20px;
        /* 让下面的白色块上移一部分，或者用白色块padding-top */
      }

      .sp-content {
        width: 100%;
        /* 147高，但上面header是独立的，这里根据设计图结构微调 */
        /* 假设白色区域是在header下面，或者包裹 */
        /* 按照描述：白色部分147高 */
        height: 147px;
        background: #FFFFFF;
        padding: 30px 12px 0 12px;
        /* 顶部给header留空间 */
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;

        .logo-row {
          display: flex;
          align-items: center;
          margin-bottom: 8px;

          .sp-logo {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            background: url(https://img.js.design/assets/img/68fad1f9ba276a0e8a4ee7c5.png#a81c476ec4ea0773f6d38c889fa73e9c);
            background-size: 100%;
            margin-right: 10px;
          }

          .sp-info {
            display: flex;
            flex-direction: column;

            .sp-name {
              font-size: 20px;
              font-weight: 400;
              color: rgba(51, 51, 51, 1);
              line-height: 1;
              margin-bottom: 4px;
            }

            .sp-sub-img {
              width: 75px;
              height: 12px;
            }
          }
        }

        .sp-slogan {
          font-size: 20px;
          font-weight: 400;
          color: rgba(51, 51, 51, 1);
          margin-top: 4px;
        }
      }

      .sp-gray-footer {
        flex: 1;
        /* 剩余高度 */
        width: 91%;
        /* 灰色部分看起来不是全宽? 描述是width:91px? 应该是91%或者100% */
        /* 描述写的是: 灰色部分：width: 91px; ... 如果是全宽灰色条则 width:100% */
        /* 根据截图 image_bec685.png 看，灰色是大面积底部背景 */
        /* 这里假设是全宽背景填充剩余高度 */
        width: 100%;
        background: rgba(229, 229, 229, 1);
      }
    }

    /* 4. 24小时营业 */
    .service-24h {
      background-color: #FFFFFF;
      width: 100%;
      height: 272px;
      // margin-top: 10px;
      display: flex;
      flex-direction: column;

      .s24-top {
        flex: 1;
        background: linear-gradient(180deg, rgba(255, 230, 0, 1) 0%, rgba(255, 255, 255, 0) 100%);
        display: flex;
        align-items: center;
        justify-content: space-between;

        .s24-text {
          margin-left: 24px;
          font-size: 20px;
          font-weight: 400;
          line-height: 24px;
          color: rgba(51, 51, 51, 1);
        }

        .s24-img {
          height: 60px;
          width: 60%;
        }
      }

      .s24-gray-bottom {
        width: 100%;
        height: 182px;
        background: #E5E5E5;
        /* 灰色 */
      }
    }

    /* 5. 图片序列 */
    .image-sequence {
      background-color: #FFFFFF;
      width: 100%;
      box-sizing: border-box;
      padding: 0 10px 27px 10px;
      display: flex;
      flex-direction: column;

      .img-item {
        width: 100%;
        margin-top: 33px;
        display: block;
      }

      .img-ktv {
        height: 295px;
      }

      .img-policy {
        height: 205px;
      }

      .img-adv {
        height: 129px;
      }
    }

    /* 6. 底部部分 (新加) */
    .service-tabs-section {
      width: 100%;
      background-color: #FFFFFF;
      padding: 0 12px 30px 12px;
      /* 底部内边距 */
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      align-items: center;

      .tabs-container {
        width: 100%;
        height: 50px;
        background: rgba(229, 229, 229, 1);
        border-radius: 25px;
        /* 全圆角 */
        display: flex;
        overflow: hidden;
        margin-bottom: 20px;

        .tab-item {
          flex: 1;
          display: flex;
          justify-content: center;
          align-items: center;
          position: relative;
          font-family: $font-family;
          font-size: 24px;
          /* 阿里妈妈数黑体 */
          font-weight: 400;
          color: rgba(0, 0, 0, 1);

          &.active {
            color: rgba(255, 235, 59, 1);
          }

          /* 激活时的白色胶囊背景 */
          .tab-bg {
            position: absolute;
            width: 90%;
            height: 80%;
            background: #fff;
            border-radius: 25px;
            z-index: 0;
          }

          .tab-text {
            z-index: 1;
          }
        }
      }

      .cards-grid {
        width: 100%;
        display: flex;
        flex-wrap: wrap;
        justify-content: space-around;

        .service-card {
          width: 170px;
          height: 100px;
          border-radius: 4px;
          background: linear-gradient(135deg, rgba(255, 253, 240, 1) 0%, rgba(255, 255, 255, 1) 100%, rgba(245, 255, 235, 1) 101%, rgba(255, 255, 255, 0) 102%);
          box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
          display: flex;
          flex-direction: column;
          margin-bottom: 12px;
          overflow: hidden;
          border-radius: 0 0 10px 10px;

          .card-content {
            flex: 1;
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 24px;
            font-weight: 400;
            color: rgba(0, 0, 0, 1);
          }

          .card-footer {
            height: 30px;
            background: rgba(56, 56, 56, 1);
            border-radius: 0 0 4px 4px;
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 14px;
            /* 英文稍小一点 */
            color: rgba(255, 255, 255, 1);
          }
        }
      }

      .bottom-action {
        width: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        margin-top: 20px;

        .btn-know {
          width: 100%;
          height: 43px;
          border-radius: 8px;
          background: linear-gradient(90deg, rgba(255, 235, 59, 1) 0%, rgba(255, 244, 145, 1) 100%, rgba(245, 255, 235, 1) 101%, rgba(255, 255, 255, 0) 102%);
          box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 24px;
          color: rgba(0, 0, 0, 1);
        }

        .hotline {
          margin-top: 15px;
          font-size: 36px;
          line-height: 43px;
          font-weight: 700;
          color: #444;
        }

        .bottom-logo {
          width: 89px;
          height: 89px;
          margin-top: 10px;
          margin-bottom: 13px;
        }
      }
    }
  }
}
</style>