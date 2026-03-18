```
<script setup>
import { ref, computed } from "vue";
import { onLoad } from "@dcloudio/uni-app";

const type = ref("photo"); // 'photo', 'barrage', 'blessing', 'emoji'

const titleMap = {
  photo: "发照片",
  barrage: "发弹幕",
  blessing: "送祝福",
  emoji: "发表情",
};

const barrageContent = ref("太棒了!");
const blessingContent = ref("生日快乐!");
const selectedBarrageTag = ref("");
const selectedBlessingTheme = ref("生日快乐");
const selectedEmoji = ref("");

const barrageQuickTags = ["赞", "踩", "彩虹屁", "生日聚会"];
const blessingThemes = ["生日快乐", "浪漫时刻"];
const emojiOptions = ["嘘声", "口哨", "喝彩", "掌声"];

onLoad((options) => {
  // #ifdef MP-WEIXIN
  type.value = options.type || "photo";
  // #endif
  uni.setNavigationBarTitle({
    title: titleMap[type.value],
  });
});

const selectTag = (tag) => {
  selectedBarrageTag.value = tag;
  barrageContent.value = tag;
};

const selectBlessingTheme = (theme) => {
  selectedBlessingTheme.value = theme;
  // 可以根据主题切换默认祝福语
  if (theme === "生日快乐") {
    blessingContent.value = "生日快乐!";
  } else if (theme === "浪漫时刻") {
    blessingContent.value = "愿我们的爱情天长地久";
  }
};

const selectEmoji = (emoji) => {
  selectedEmoji.value = emoji;
};

const clearBarrage = () => {
  barrageContent.value = "";
  selectedBarrageTag.value = "";
};

const handleUpload = () => {
  uni.chooseImage({
    count: 1,
    success: (res) => {
      console.log(res.tempFilePaths[0]);
    },
  });
};

const changeBarrage = () => {
  // 逻辑：从预设的弹幕列表里随机选一个
  const contents = [
    "太棒了!",
    "简直是天籁之音！",
    "爱了爱了~",
    "这首歌必须顶！",
  ];
  barrageContent.value = contents[Math.floor(Math.random() * contents.length)];
};

const changeBlessing = () => {
  const contents = [
    "生日快乐!",
    "祝你天天开心,越来越年轻",
    "愿你前程似锦,未来可期!",
  ];
  blessingContent.value = contents[Math.floor(Math.random() * contents.length)];
};
</script>

<template>
  <view class="interaction-page">
    <!-- 发照片 -->
    <view v-if="type === 'photo'" class="content-wrapper photo-wrapper">
      <view class="preview-box">
        <view class="preview-img">
          <view class="bg-img"></view>
        </view>
      </view>
      <view class="boxbg">
        <view class="upload-section">
          <view class="title-bar">
            <span class="title">选择照片, 发送上电视</span>
            <span class="count">已上传 0/1</span>
          </view>
          <view class="upload-box" @click="handleUpload">
            <span class="plus-icon">+</span>
          </view>
        </view>
      </view>

      <view class="bottom-btn-container">
        <button class="main-btn photo-btn">选择照片</button>
      </view>
    </view>

    <!-- 发弹幕 -->
    <view v-if="type === 'barrage'" class="content-wrapper barrage-wrapper">
      <view class="preview-box preview-box2">
        <view class="preview-img">
          <view class="bg-img bg-img2"></view>
        </view>
      </view>
      <view class="boxbg">
        <view class="input-section">
          <view class="title-bar2">
            <span class="title">输入内容</span>
          </view>
          <view class="quick-tags">
            <span
              v-for="tag in barrageQuickTags"
              :key="tag"
              class="tag"
              :class="{ active: selectedBarrageTag === tag }"
              @click="selectTag(tag)"
              >{{ tag }}</span
            >
          </view>
          <view class="textarea-container">
            <textarea
              v-model="barrageContent"
              :maxlength="20"
              class="barrage-input"
            ></textarea>
            <view class="text-info">
              <view class="left-info">
                <span class="count">{{ barrageContent.length }}/20</span>
                <span class="delete-action" @click.stop="clearBarrage">
                  <span class="trash-icon"></span>
                  删除
                </span>
              </view>
              <span class="action" @click="changeBarrage">换一换</span>
            </view>
          </view>
        </view>
      </view>
      <view class="bottom-btn-container">
        <button class="main-btn barrage-btn">选择照片</button>
      </view>
    </view>

    <!-- 送祝福 -->
    <view v-if="type === 'blessing'" class="content-wrapper blessing-wrapper">
      <view class="preview-box preview-box3">
        <view class="preview-img">
          <view class="bg-img bg-img3"></view>
        </view>
      </view>
      <view class="boxbg">
        <view class="blessing-section">
          <view class="title-bar">
            <span class="title">祝福主题</span>
          </view>
          <view class="theme-options">
            <view
              v-for="theme in blessingThemes"
              :key="theme"
              class="theme-item"
              :class="{ active: selectedBlessingTheme === theme }"
              @click="selectBlessingTheme(theme)"
            >
              <view class="theme-icon"></view>
              <span>{{ theme }}</span>
            </view>
          </view>
          <view class="title-bar">
            <span class="title">祝福语</span>
            <span class="action-btn">送给Ta</span>
          </view>
          <view class="textarea-container">
            <textarea
              v-model="blessingContent"
              :maxlength="50"
              class="blessing-input"
            ></textarea>
            <view class="text-info">
              <span class="action" @click="changeBlessing">换一句</span>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 发表情 -->
    <view v-if="type === 'emoji'" class="content-wrapper emoji-wrapper">
      <view class="preview-box preview-box4">
        <view class="preview-img">
          <view class="bg-img bg-img4"></view>
        </view>
      </view>
      <view class="emoji-section">
        <view class="title-bar">
          <span class="title">精选表情</span>
        </view>
        <view class="emoji-options">
          <view
            v-for="emoji in emojiOptions"
            :key="emoji"
            class="emoji-item"
            :class="{ active: selectedEmoji === emoji }"
            @click="selectEmoji(emoji)"
          >
            <view class="emoji-icon"></view>
            <span>{{ emoji }}</span>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.interaction-page {
  min-height: 100vh;
  //   background-color: #f5f5f5;
  // padding: 20rpx;
  box-sizing: border-box;
}

.content-wrapper {
  background-color: #fff;
  // border-radius: 16rpx;
  overflow: hidden;
}
.boxbg {
  padding: 20rpx;
  padding-top: 0;
}
.preview-box2 {
  background: linear-gradient(
    180deg,
    rgba(255, 195, 0, 1) 0%,
    rgba(255, 221, 110, 1) 48.15%,
    rgba(56, 56, 56, 1) 100%,
    rgba(250, 250, 250, 1) 100%
  ) !important;
}
.preview-box3 {
  background: linear-gradient(
    180deg,
    rgba(255, 130, 178, 1) 0%,
    rgba(255, 179, 191, 1) 48.15%,
    rgba(56, 56, 56, 1) 100%,
    rgba(250, 250, 250, 1) 100%
  ) !important;
}
.preview-box4 {
  background: linear-gradient(180deg, rgba(170, 147, 255, 1) 0%, rgba(180, 122, 255, 1) 48.15%, rgba(56, 56, 56, 1) 100%, rgba(246, 246, 246, 1) 100%) !important;
}
.preview-box {
  width: 100%;
  height: 438rpx;
  opacity: 1;
  background: linear-gradient(
    180deg,
    rgba(248, 102, 88, 1) 0%,
    rgba(255, 149, 125, 1) 48.15%,
    rgb(56 56 56 / 4%) 100%,
    rgba(250, 250, 250, 1) 100%
  );
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  .preview-img {
    width: 308px;
    height: 163px;
    opacity: 1;
    border-radius: 4px;
    background: rgba(204, 204, 204, 1);

    border: 4px solid;
    box-sizing: border-box;
    border-image: linear-gradient(
        90deg,
        rgba(255, 195, 0, 0.79) 0%,
        rgba(255, 141, 26, 0.71) 100%
      )
      4;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8rpx;
    .bg-img {
      width: 608rpx;
      height: 318rpx;
      opacity: 1;
      background: url(https://img.js.design/assets/img/68ede7b4cbf9ed22711b9495.png#3b5989a76172675e1a630dcf7914b199);
    }
    .bg-img2 {
      background: url(https://img.js.design/assets/img/68ede82db5e8b987e55817a2.png#cbb9c3b53470585a1d5bb13f891c608a);
    }
    .bg-img3 {
      background: url(https://img.js.design/assets/img/68ede89403df0d2c63c9d4d3.png#0a72baae94be53c1edaa057b22450dc0);
    }
    .bg-img4 {
      background: url(https://img.js.design/assets/img/68ede8d540d5d2a02e3d8fd4.png#6b06d8aea2b0c748404904960359a1f4);
    }
  }
}
.title-bar2{
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 4rpx;
  .title{
    font-size: 28rpx;
    font-weight: bold;
    color: #333;
    position: relative;
    padding-left: 16rpx;
    &::before {
      content: "";
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 6rpx;
      height: 24rpx;
      background-color: rgba(255, 221, 110, 1)!important;
      border-radius: 3rpx;
    }

  }
   .count {
    font-size: 24rpx;
    color: #999;
  }
  .action {
    font-size: 24rpx;
    color: #999;

  }
}
.title-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 4rpx;
  .title {
    font-size: 28rpx;
    font-weight: bold;
    color: #333;
    position: relative;
    padding-left: 16rpx;
    &::before {
      content: "";
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      width: 6rpx;
      height: 24rpx;
      background-color: #f86658;
      border-radius: 3rpx;
    }
  }
  .count {
    font-size: 24rpx;
    color: #999;
  }
  .action {
    font-size: 24rpx;
    color: #999;
  }
}

.bottom-btn-container {
  padding: 40rpx 30rpx;
  .main-btn {
    width: 100%;
    height: 88rpx;
    border-radius: 44rpx;
    color: #fff;
    font-size: 32rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    outline: none;
    &.photo-btn {
      background: linear-gradient(
        90deg,
        rgba(255, 164, 129, 1) 0%,
        rgba(248, 102, 88, 1) 100%
      );
    }
    &.barrage-btn {
      background: linear-gradient(
        90deg,
        rgba(255, 195, 0, 1) 0%,
        rgba(252, 173, 93, 1) 100%
      );
    }
  }
}

// Photo specific
.photo-wrapper {
  .upload-section {
    padding: 0 30rpx;
    background-color: #f5f5f5;
    border-radius: 16rpx;
    padding-bottom: 40rpx;
    .upload-box {
      width: 160rpx;
      height: 160rpx;
      background-color: #f7f7f7;
      border: 2rpx dashed #ddd;
      border-radius: 12rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      .plus-icon {
        font-size: 80rpx;
        color: #ccc;
        font-weight: 100;
      }
    }
  }
}

// Barrage specific
.barrage-wrapper {
  .input-section {
    padding: 0 30rpx;
    background: rgba(243, 243, 243, 0.56);
    border-radius: 16rpx;

height: 238px;
    .quick-tags {
      display: flex;
      gap: 20rpx;
      margin-bottom: 20rpx;
      .tag {
        background-color: transparent;
        color: #666;
        padding: 8rpx 20rpx;
        border-radius: 20rpx;
        font-size: 24rpx;
        border: 2rpx solid transparent;
        transition: all 0.2s;
        &.active {
          background-color: #fff;
          border-color: rgba(255, 221, 110, 1);
          color: #333;
        }
      }
    }
    .textarea-container {
      background: rgba(209, 207, 207, 0.23);
      border-radius: 8rpx;
      display: flex;
      flex-direction: column;
      .barrage-input {
        width: 100%;
        height: 200rpx; // 稍微减小高度
        padding: 20rpx;
        box-sizing: border-box;
        font-size: 28rpx;
        color: #333;
      }
      .text-info {
        padding: 10rpx 20rpx 20rpx;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 24rpx;
        color: #999;
        .left-info {
          display: flex;
          align-items: center;
          gap: 20rpx;
          .delete-action {
            display: flex;
            align-items: center;
            gap: 6rpx;
            cursor: pointer;
            .trash-icon {
              width: 24rpx;
              height: 24rpx;
              background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='3 6 5 6 21 6'%3E%3C/polyline%3E%3Cpath d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'%3E%3C/path%3E%3Cline x1='10' y1='11' x2='10' y2='17'%3E%3C/line%3E%3Cline x1='14' y1='11' x2='14' y2='17'%3E%3C/line%3E%3C/svg%3E") no-repeat center center;
              background-size: contain;
              opacity: 0.6;
            }
          }
        }
        .action {
          width: 152rpx; // 76px * 2
          height: 54rpx; // 27px * 2
          background: rgba(255, 255, 255, 1);
          border-radius: 27rpx;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #666;
          font-size: 24rpx;
          box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
          cursor: pointer;
        }
      }
    }
  }
}

// Blessing specific
.blessing-wrapper {
  .title-bar .title::before {
    background-color: rgba(255, 130, 178, 1);
  }
  .action-btn {
    font-size: 24rpx;
    color: #333;
    background: #fff;
    padding: 6rpx 20rpx;
    border-radius: 20rpx;
    font-weight: bold;
  }
  .blessing-section {
    padding: 0 30rpx 40rpx;
    background-color: #f5f5f5;
    border-radius: 16rpx;
    .theme-options {
      display: flex;
      gap: 30rpx;
      margin-bottom: 20rpx;
      .theme-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10rpx;
        font-size: 24rpx;
        color: #666;
        transition: all 0.2s;
        .theme-icon {
          width: 100rpx;
          height: 100rpx;
          background-color: #f0f0f0;
          border-radius: 16rpx;
          border: 2rpx solid transparent;
        }
        &.active {
          color: rgba(255, 130, 178, 1);
          .theme-icon {
            background-color: #fff;
            border-color: rgba(255, 130, 178, 1);
          }
        }
      }
    }
    .textarea-container {
      background: rgba(209, 207, 207, 0.23);
      border-radius: 8rpx;
      display: flex;
      flex-direction: column;
      .blessing-input {
        width: 100%;
        height: 150rpx;
        padding: 20rpx;
        box-sizing: border-box;
        font-size: 28rpx;
        color: #333;
      }
      .text-info {
        padding: 10rpx 20rpx 20rpx;
        display: flex;
        justify-content: flex-end;
        align-items: center;
        .action {
          width: 152rpx;
          height: 54rpx;
          background: rgba(255, 255, 255, 1);
          border-radius: 27rpx;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #666;
          font-size: 24rpx;
          box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
        }
      }
    }
  }
}

// Emoji specific
.emoji-wrapper {
  .title-bar .title::before {
    background-color: rgba(121, 72, 234, 1);
  }
  .emoji-section {
    padding: 0 30rpx 40rpx;
    background-color: #f5f5f5;
    border-radius: 16rpx;
    .emoji-options {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 30rpx;
      .emoji-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10rpx;
        font-size: 24rpx;
        color: #666;
        transition: all 0.2s;
        .emoji-icon {
          width: 120rpx;
          height: 120rpx;
          background-color: #f0f0f0;
          border-radius: 16rpx;
          border: 2rpx solid transparent;
        }
        &.active {
          color: rgba(121, 72, 234, 1);
          .emoji-icon {
            background-color: #fff;
            border-color: rgba(121, 72, 234, 1);
          }
        }
      }
    }
  }
}
</style>
```
