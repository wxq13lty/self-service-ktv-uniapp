<script setup lang="ts">
import { nextTick, onMounted, ref, getCurrentInstance } from 'vue'
import Navbar from '@/components/navbar/navbar.vue'
import { getPlaylistList } from '@/api/requestSong/index'
import { fileUrl } from '@/utils/request'
import {userRommId} from '@/stores/app'

// --- 数据定义 ---

const instance = getCurrentInstance()
const roomId = userRommId()
// 通用封面图
const commonCover = `${fileUrl}wdsc.png`

// 生成随机背景颜色
function getRandomColor() {
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9']
  return colors[Math.floor(Math.random() * colors.length)]
}

// 分类及数据 Mock
const categories = ref([
  {
    id: 'hot',
    name: '热门',
    commonCover: '',
    bgColor: getRandomColor()
  },
  {
    id: 'theme',
    name: '主题',
    commonCover: '',
    bgColor: getRandomColor()
  },
  {
    id: 'era',
    name: '年代',
    commonCover: '',
    bgColor: getRandomColor()
  },
  {
    id: 'era1',
    name: '年代',
    commonCover: '',
    bgColor: getRandomColor()
  },
  {
    id: 'era2',
    name: '年代',
    commonCover: '',
    bgColor: getRandomColor()
  },
  {
    id: 'era3',
    name: '年代',
    commonCover: '',
    bgColor: getRandomColor()
  },
  {
    id: 'era4',
    name: '年代',
    commonCover: '',
    bgColor: getRandomColor()
  },
  {
    id: 'era5',
    name: '年代',
    commonCover: '',
    bgColor: getRandomColor()
  }
])
//获取分类列表
async function getCategories() {
  uni.showLoading({title:'加载中'})
  const res = await getPlaylistList({ roomId:roomId.roomId })
  if (res.data.length!=0) {
    categories.value = res.data.map((item:any) => ({
      id: item.songClassId,
      name: item.songClassName,
      commonCover: item.cover,
      bgColor: getRandomColor()
    }))
  }
  uni.hideLoading()
}
onMounted(() => {
  getCategories()
})
// 滚动位置
const scrollTopValue = ref(0)

// 回到顶部方法
function scrollToTop() {
  scrollTopValue.value = 0.001
  nextTick(() => {
    scrollTopValue.value = 0
  })
}

// 模拟收藏
function toggleLike() {
  uni.showToast({
    title: '已添加到收藏',
    icon: 'success',
    duration: 2000
  })
}

function goDetail(item: any) {
  console.log('点击分类', item.name)
  uni.navigateTo({
    url: '/pages/requestSong/SearchSingers/searchSingers?titleName=' + item.name
  })
}
</script>

<template>
  <view class="container">
    <!-- <Navbar title="推荐歌单" :back="true" /> -->

    <scroll-view class="main-scroll" scroll-y show-scrollbar="false" :scroll-top="scrollTopValue">
      <view class="content-wrapper">
        <view class="playlist-grid">
          <view v-for="(cat, catIndex) in categories" :key="catIndex" class="playlist-card" @click="goDetail(cat)" :style="{ backgroundColor: cat.commonCover || cat.bgColor }">
            <image v-if="cat.commonCover" class="cover-img" :src="cat.commonCover" mode="aspectFill" />
            <text class="playlist-name">{{ cat.name }}</text>
          </view>
        </view>

        <view style="height: 100px;" />
      </view>
    </scroll-view>

    <!-- <view class="back-to-top" @click="scrollToTop">
      <text>回到</text>
      <text>顶部</text>
    </view> -->
  </view>
</template>

<style lang="scss" scoped>
page {
  background: #f5f5f5;
  height: 100vh;
  overflow: hidden;
}
</style>

<style lang="scss" scoped>
.container {
  // height: 100vh;
  height: auto;
  display: flex;
  flex-direction: column;
}

// --- 内容滚动区域 ---
.main-scroll {
  flex: 1;
  height: 0;

  .content-wrapper {
    padding: 20px 12px;

    .playlist-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;

      .playlist-card {
        aspect-ratio: 1;
        border-radius: 8px;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;

        .cover-img {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: 1;
        }

        .playlist-name {
          font-size: 16px;
          font-weight: 500;
          color: white;
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
          z-index: 2;
          text-align: center;
          padding: 0 10px;
        }
      }
    }
  }
}

// --- 回到顶部按钮 ---
.back-to-top {
  position: fixed;
  bottom: 120px;
  right: 20px;
  width: 60px;
  height: 60px;
  background: rgba(51, 51, 51, 0.65);
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 100;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);

  text {
    font-size: 14px;
    font-weight: 700;
    color: rgba(255, 255, 255, 1);
    line-height: 1.2;
  }
}
</style>