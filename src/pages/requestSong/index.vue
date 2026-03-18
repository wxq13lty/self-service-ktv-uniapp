<script setup lang="ts">
import { onLoad, onShow } from '@dcloudio/uni-app'
import { reactive, ref } from 'vue'
import { getRoom } from '@/api/room'
import { getSingerList, getSongList, songControl, getRequestedSongList,getSingerTypeList } from '@/api/requestSong/index.ts'
import BasePop from '@/components/base-pop/base-pop.vue'
import MButton from '@/components/button/m-button.vue'
import Tabbar from '@/components/tabbar/tabbar.vue'
import { useAppStore, userRommId ,userSocket} from '@/stores/app'
import { MColor } from '@/utils/MColor'
import { fileUrl } from '@/utils/request'
import ControlPopup from './components/ControlPopup.vue'
import MusicPlayerBar from './components/MusicPlayerBar.vue'
import OrderedPopup from './components/OrderedPopup.vue'
import Singers from './Singers/singers.vue'
import Playlist from './Playlist/Playlist.vue'
import socket from '@/utils/scoket'
import {ImageInfo} from "@/utils/ImageInfo";
const appStore = useAppStore()
const roomId = userRommId()

async function clickSao() {
  uni.showLoading({
    title: '绑定房间中'
  })
  const res = await getRoom(54)
  const data = res.data
  if (data === null) {
    uni.showToast({ title: '房间信息获取失败', icon: 'none' })
  } else {
    uni.showToast({ title: '房间绑定成功', icon: 'none' })
    appStore.setRequestSongRoom(data!)
    //输出appStore下的requestSongRoom
    console.log(appStore.requestSongRoom, 'appStore.requestSongRoom')
  }
  uni.hideLoading()
}

// 去歌曲列表
function goPlaylists(item: any) {
  uni.navigateTo({
    url: `/pages/requestSong/Playlists/playlists?name=${item}`
  })
}
// 去歌手列表
function goSingers() {
  uni.navigateTo({
    url: '/pages/requestSong/Singers/singers'
  })
}
// 去歌单
function goPlaylist() {
  uni.navigateTo({
    url: '/pages/requestSong/Playlist/Playlist'
  })
}
// 去歌曲搜索页面
function goSearchSongs() {
  uni.navigateTo({
    url: '/pages/requestSong/SearchSongs/searchSongs'
  })
}
// 已点弹窗逻辑 
const showOrderedPopup = ref(false)
const showControlPopup = ref(false) // 控制调控弹窗
// 模拟数据
const topEntries = [
  { bg: `${fileUrl}request_song_1.png`, url: '/pages/requestSong/Recording/recording' },
  { bg: `${fileUrl}request_song_2.png`, url: '/pages/requestSong/FrequentlySung/frequentlySung' },
  { bg: `${fileUrl}request_song_3.png`, url: '/pages/requestSong/MyCollection/myCollection' }
]
// 热门歌曲 Tab 配置 
const songTabs = ['热门歌曲', '抖音流行', '网易热歌', '酷狗新歌', '热门综艺']
const currentTabIndex = ref(0)

const gridEntries = [
  { bg: `${fileUrl}request_song_game.png`, url: '' }, // 互动游戏
  { bg: `${fileUrl}request_song_goods_order.png`, url: '/pages/order/goods/PageGoodsOrder' }, // 商品点单
  // { bg: `${fileUrl}request_song_6.png`, url: '' }, // 歌名点歌
  // { bg: `${fileUrl}request_song_7.png`, url: '' } // 歌星点歌
]

let singers = ref([
  { name: '邓紫棋', avatar: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg' },
  { name: '周杰伦', avatar: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg' },
  { name: '林俊杰', avatar: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg' },
  { name: '陈奕迅', avatar: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg' },
  { name: '五月天', avatar: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg' },
  { name: '孙燕姿', avatar: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg' }
])



const playlists = ref([
  { name: '精选', cover: 'https://img.js.design/assets/img/62723f5cb6d9712e6c687a5d.png' },
  { name: '新歌', cover: 'https://img.js.design/assets/img/62723f5cb6d9712e6c687a5d.png' },
  { name: '综艺', cover: 'https://img.js.design/assets/img/62723f5cb6d9712e6c687a5d.png' },
  { name: '抖音热歌', cover: 'https://img.js.design/assets/img/62723f5cb6d9712e6c687a5d.png' }
])

const hotSongs = ref([
  {
    id: 1,
    songName: 'One Piece',
    singerName: '歌手名',
    isOrdered: false,
    cover: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg'
  },
  {
    id: 2,
    songName: '乌鸦',
    singerName: '许嵩',
    isOrdered: false,
    cover: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg'
  },
  {
    id: 3,
    songName: '七里香',
    singerName: '周杰伦',
    isOrdered: false,
    cover: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg'
  },
  {
    id: 4,
    songName: '泡沫',
    singerName: '邓紫棋',
    isOrdered: false,
    cover: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg'
  }
])
//获取歌曲列表
async function getSongs() {
  // key1音创传mac地址(有冒号) key2巨嗨传包厢名称 音创传mac地址(无冒号) 巨嗨传门店ID
  const parms = {
    pageNo: 1,
    pageSize: 10,
    roomId: roomId.roomId,
    name: "",
    singerName: "",
  }

  const res = await getSongList(parms)
  console.log(res, '歌曲列表')
  if (res.data === null) {
    uni.showToast({ title: '歌曲列表获取失败', icon: 'none' })
  } else {
    if (res.data.length !== 0) {
      //添加isOrdered属性
      res.data.forEach((item: any) => {
        item.isOrdered = false
      })
      hotSongs.value = res.data
      return
    }
  }

}

// entry 事件处理
function handleEntryClick(item: any) {
  console.log('点击了 Top:', item)
  if (item) {
    uni.navigateTo({
      url: item
    })
  }
}
// Grid 点击事件处理
function handleGridClick(item: any) {
  console.log('点击了 Grid:', item)
  if (item.url) {
    uni.navigateTo({
      url: item.url
    })
  }
}
// 模拟用户信息对象
const mockUser = {
  nickname: '微信昵称',
  avatar: 'https://img.js.design/assets/img/621dd35e12817d624101831b.jpg',
  vipLevel: 1
}

// 模拟正在播放
const currentSinging = ref({
  // id: 999,
  // name: '手心的蔷薇',
  // singer: '邓紫棋/林俊杰',
  // album: '新地球',
  // user: mockUser // 有 user 字段则显示用户信息，否则不显示
})

// 模拟已点列表
let orderedList = ref([
  // { id: 101, name: '手心的蔷薇', singer: '邓紫棋', album: '新地球', user: mockUser },
  // { id: 102, name: '泡沫', singer: '邓紫棋', album: 'Xposed', user: null }, // 模拟点歌机点歌(无用户)
  // { id: 103, name: '光年之外', singer: '邓紫棋', album: '光年之外', user: mockUser },
  // { id: 104, name: '倒数', singer: '邓紫棋', album: '童话的休止符', user: mockUser }
])
//获取以点歌的歌曲列表
async function getRequestedSongs() {
  const res = await getRequestedSongList({
    roomId: roomId.roomId
  })
  console.log(res, '已点歌曲列表')
  if (res.data === null) {
    uni.showToast({ title: '已点歌曲列表获取失败', icon: 'none' })
  } else {
    if (res.data.length !== 0) {
      //添加isOrdered属性
      res.data.forEach((item: any) => {
        item.isOrdered = true
      })
      sungList.value = res.data
      return
    }
  }
}
const sungList = ref([
  { id: 101, name: '手心的蔷薇', singer: '邓紫棋', album: '新地球', user: mockUser },
  { id: 102, name: '泡沫', singer: '邓紫棋', album: 'Xposed', user: null },
  { id: 103, name: '光年之外', singer: '邓紫棋', album: '光年之外', user: mockUser },
  { id: 104, name: '倒数', singer: '邓紫棋', album: '童话的休止符', user: mockUser }
])
// 播放器状态
const playerState = reactive({
  isPlaying: false,
  name: '',
  singer: '',
  cover: ''
})

// 分类选项卡
const activeCategory = ref('songs')

// 点击 Tab 切换
function changeTab(index: number) {
  currentTabIndex.value = index
}

// 新增：Swiper 滑动结束回调
function handleSwiperChange(e: any) {
  // e.detail.current 是滑到的索引
  currentTabIndex.value = e.detail.current

  // 这里可以根据 index 判断是否需要加载新数据
  // console.log('当前滑动到了：', songTabs[currentTabIndex.value])
}
async function  handleOrderSong(song: any) {
  //先判断是否已经绑定房间
  console.log(appStore.requestSongRoom, 'appStore.requestSongRoom')
  if (appStore.requestSongRoom === null || appStore.requestSongRoom === undefined) {
    uni.showToast({ title: '请先绑定房间', icon: 'none' })
    return
  }
  if (song.isOrdered) {
    
    return
  }
 let res = await songControl({
    roomId: roomId.roomId,
    type: '1',
    songId: song.songId,
    songFilename:song.songFilename,
    uid:''
  })
  // console.log(res, '点歌结果')
  // if (res.code ==0) {
  //   uni.showToast({ title: '点歌失败', icon: 'none' })
  //   return
  // }
  console.log(res, '点歌成功')
  song.isOrdered = !song.isOrdered
 
  if (song.isOrdered) {
    playerState.isPlaying = true
    playerState.name = song.songName
    playerState.singer = song.singerName
    playerState.cover = song.cover || ''  
   
    hotSongs.value.forEach((s: any) => {
      if (s.id !== song.id) s.isOrdered = false
    })
    console.log(song, 'song')

  }
}

const statusBarHeight = ref(20)

// 弹窗部分方法
function openOrderedPopup() {
  showOrderedPopup.value = true
}

async function  handleTop(index: number) {
  // 置顶逻辑：将元素移到数组第一位
// 打印点击元素信息
let song = orderedList.value[index]
console.log(orderedList.value[index],'歌曲信息')
 await songControl({
    roomId: roomId.roomId,
    type: '3',
    songId: song.songId,
    songFilename:song.songFilename,
    uid:''
  })

  const item = orderedList.value.splice(index, 1)[0]
  orderedList.value.unshift(item)
}

async function handleDelete(index: number, type: string) {
  console.log(index, type, '删除')
  // if (type === 'ordered') {
  //   orderedList.value.splice(index, 1)
  // }
  let song = orderedList.value[index]  
  await songControl({
    roomId: roomId.roomId,
    type: '2',
    songId: song.songId,
    songFilename:song.songFilename,
    uid:''
  })
}

function handleResing(item: any) {
  // 重唱逻辑
  console.log('重唱:', item.name)
  showOrderedPopup.value = false
  // 关闭弹窗并加入播放队列等...
}

//获取歌手分类列表
const singerList = ref([])
async function getSingerTypeListr() {
  const res = await getSingerTypeList({
    roomId: roomId.roomId
  })
  console.log(res, '歌手分类列表')
  if (res.data === null) {
    uni.showToast({ title: '歌手列表获取失败', icon: 'none' })
  } else {
    if (res.data.length !== 0) {
      singerList.value = res.data
      return
    }
  }
}
onLoad(async () => {
  const sysInfo = uni.getSystemInfoSync()
  statusBarHeight.value = sysInfo.statusBarHeight || 20
  
  await clickSao()
  if(appStore.requestSongRoom && appStore.requestSongRoom) {
    //开始连接 socket
    socket.connect()
    // 监听连接成功事件
    socket.on('open', () => {
      console.log('WebSocket 连接成功')
    })
    //发送
    socket.sendBarrage('hello server')
    //监听 socket 消息
    socket.on('message', (data: string) => {
      // console.log('收到服务器消息:', data)
      // 处理服务器消息，更新 UI 等
      // console.log('列表信息', userSocketMessage.messageList)
      
      // 确保有数据才更新
      if (userSocketMessage.messageList.length > 0) {
        // 获取最新消息（数组最后一个元素）
        const message = userSocketMessage.messageList[userSocketMessage.messageList.length - 1]
        if (message.data && Array.isArray(message.data)) {
          orderedList.value = message.data.map(item=>{
            return {
              id: item.songId,
              name: item.songName,
              singer: item.singerName,
              album: item.albumName||'',
              user: item.user||'',
              songFilename:item.songFilename
            }
          })
          console.log('更新后的歌曲列表', orderedList.value)
          //设置正在播放的歌曲
          if (orderedList.value.length > 0) {
            playerState.isPlaying = true
           playerState.name = orderedList.value[0].name
    playerState.singer = orderedList.value[0].singer
    playerState.cover = orderedList.value[0].cover || ''
    currentSinging.value = {
      id: orderedList.value[0].id,
      name: orderedList.value[0].name,
      singer: orderedList.value[0].singer,
      album: orderedList.value[0].album,
      user: orderedList.value[0].user,
      songFilename:orderedList.value[0].songFilename
    }
          }else{
            playerState.isPlaying = false
                playerState.name = ''
    playerState.singer = ''
    playerState.cover = ''
    currentSinging.value = {}
          }
        }
      }
    })
  }
  //打印
  //获取歌手列表
  // getSingers()
  //获取歌曲列表
  getSongs()
  //获取歌手分类列表
  getSingerTypeListr()
})
const userSocketMessage = userSocket()
onShow(async () => {
})
</script>

<template>
  <view class="container">
    <base-pop v-if="appStore.requestSongRoom === null || appStore.requestSongRoom === undefined" alignment="center">
      <view class="bind-pop">
        <image mode="widthFix" src="@/static/image/image_ktv.png" style="width: 130rpx;" />
        <image mode="widthFix" src="@/static/image/image_sao.png" style="width: 284rpx;margin-top: 24rpx" />
        <text style="margin-top: 24rpx">请扫描电视机二维码进行绑定</text>
        <view style="height: 24rpx" />
        <m-button style="font-weight: bold" :padding-horizontal="43" :padding-vertical="20" :font-size="40"
          :border-radius-circle="true" :background="MColor.Yellow" @tap.stop="clickSao">
          扫一扫
        </m-button>
      </view>
    </base-pop>
    <view class="fixed-header">
      <view class="custom-navbar" :style="{ paddingTop: `${statusBarHeight}px` }">
        <view class="navbar-inner">
          <view class="scan-capsule" @tap.stop="clickSao" v-if="appStore.requestSongRoom === null || appStore.requestSongRoom === undefined">
            <image src="@/static/image/merchantPortal/venues/scan.png" class="scan-icon" mode="aspectFit" />
            <view class="text-group">
              <text class="scan-title">扫码链接包厢</text>       
            </view>
          </view>
          <view class="scan-capsule" v-else>
            <image src="@/static/image/merchantPortal/venues/dp.png" class="scan-icon" mode="aspectFit" />
            <view class="text-group">
              <text class="scan-title">{{ appStore.requestSongRoom.name }}</text>
              <text class="time-tip">{{ appStore.requestSongRoom.hourStart }}-{{ appStore.requestSongRoom.hourEnd }}</text>
            </view>
          </view>
          <!-- <view class="center-title">
            <text class="shop-name">唛氪KTV</text>
            <image src="@/static/image/my/AI.png" class="slogan-img" mode="heightFix" />
          </view> -->
          <view class="right-placeholder" />
        </view>
      </view>

      <view class="search-section">
        <view class="search-box">
          <view class="input-box">
            <image class="input-icon" :src="ImageInfo.icon_search" mode="widthFix" />
            <input type="text" class="input-area" placeholder-class="input-placeholder" placeholder="17岁 - 刘德华"
              @focus="goSearchSongs">
          </view>
          <view class="ordered-song">
            <view class="icon-wrap" @click="openOrderedPopup" v-if="orderedList.length !== 0">
              <image src="@/static/image/requestSong/yd.png" class="yd-icon" mode="aspectFit" />
              <view class="badge">{{ orderedList.length > 99 ? '99+' : orderedList.length }}</view>
            </view>
            <text class="yd-text">已点</text>
          </view>
        </view>
      </view>
    </view>

    <scroll-view class="scroll-content" scroll-y :show-scrollbar="false">
      <view class="content-box">
        <!-- <view class="function-entry-row">
          <view v-for="(item, index) in topEntries" :key="index" class="entry-item" @click="handleEntryClick(item.url)">
            <image :src="item.bg" class="entry-img" mode="widthFix" />
          </view>
        </view> -->

        <view class="grid-menu">
          <view v-for="(item, index) in gridEntries" :key="index" class="grid-item" @click="handleGridClick(item)">
            <image :src="item.bg" class="grid-img" mode="scaleToFill" />
          </view>
        </view>
        <!-- 新的tab切换 -->
        <view class="category-tabs">
          <view class="category-tab" :class="{ active: activeCategory === 'songs' }" @click="activeCategory = 'songs'">
            <text class="tab-text">歌曲</text>
          </view>
          <view class="category-tab" :class="{ active: activeCategory === 'singers' }"
            @click="activeCategory = 'singers'">
            <text class="tab-text">歌星</text>
          </view>
          <view class="category-tab" :class="{ active: activeCategory === 'playlists' }"
            @click="activeCategory = 'playlists'">
            <text class="tab-text">歌单</text>
          </view>
        </view>

        <view class="section-card singer-section" style="border-radius: 24rpx 24rpx;"
          v-if="activeCategory === 'singers'">
          <Singers :singerList="singerList" />
          <!-- <view class="section-header">
            <view class="title-wrap">
              <view class="highlighter" />
              <text class="title-text">歌手</text>
            </view>
            <view class="more-wrap" @click="goSingers">
              <text>更多</text>
              <image src="@/static/image/my/right.png" class="arrow-right" />
            </view>
          </view>
         去歌手歌曲页面Playlists    /pages/requestSong/Playlists/playlists  需要携带歌手名称 
          <scroll-view class="scroll-list" :scroll-x="true" :show-scrollbar="false">
            <view class="singer-list">
            
              <view v-for="(item, index) in singers" :key="index" class="singer-item" @click="goPlaylists(item.name)">
                <view class="avatar" :style="{ backgroundImage: `url(${item.avatar})` }" />
                <text class="name">{{ item.name }}</text>
              </view>
            </view>
          </scroll-view>
           -->
        </view>

        <view class="section-card playlist-section" style="border-radius: 24rpx 24rpx;"
          v-if="activeCategory === 'playlists'">
          <scroll-view class="scroll-list" :scroll-y="true" :show-scrollbar="false">
            <Playlist />
          </scroll-view>

          <!-- <view class="section-header">
            <view class="title-wrap">
              <view class="highlighter" />
              <text class="title-text">热门歌单</text>
            </view>
            <view class="more-wrap" @click="goPlaylist">
              <text>更多</text>
              <image src="@/static/image/my/right.png" class="arrow-right" />
            </view>
          </view>
         去歌手歌曲页面Playlists    /pages/requestSong/Playlists/playlists  需要携带歌单名称 
          <scroll-view class="scroll-list" :scroll-x="true" :show-scrollbar="false">
            <view class="playlist-list">
              

              <view v-for="(item, index) in playlists" :key="index" class="playlist-item"
                @click="goPlaylists(item.name)">
                <view class="cover" :style="{ backgroundImage: `url(${item.cover})` }" />
                <text class="name">{{ item.name }}</text>
              </view>
            </view>
          </scroll-view> -->
        </view>

        <view class="section-card hot-song-section" v-if="activeCategory === 'songs'">
          <!-- <scroll-view class="tab-scroll" :scroll-x="true" :show-scrollbar="false"
            :scroll-into-view="`tab-${currentTabIndex}`" scroll-with-animation>
            <view class="tab-list">
              <view v-for="(tab, index) in songTabs" :id="`tab-${index}`" :key="index" class="tab-item"
                @click="changeTab(index)">
                <view class="title-wrap">
                  <text class="title-text" :class="[currentTabIndex === index ? 'active' : 'inactive']">
                    {{ tab }}
                  </text>
                  <view v-if="currentTabIndex === index" class="highlighter" />
                </view>
              </view>
            </view>
          </scroll-view> -->

          <!-- <swiper class="content-swiper" :current="currentTabIndex" style="height: 300px;" @change="handleSwiperChange">
            <swiper-item v-for="(tab, tabIndex) in songTabs" :key="tabIndex"> -->
              <view class="swiper-item-content">
                <view class="song-list">
                  <view v-for="(song, sIndex) in hotSongs" :key="sIndex" class="song-item">
                    <view class="song-info">
                      <view class="song-name">{{ song.songName }}</view>
                      <view class="sub-info">
                        <text class="singer">{{ song.singerName }}</text>
                        <view class="score-tag">评分</view>
                      </view>
                    </view>
                    <view class="action-btn" @click="handleOrderSong(song)">
                      <image
                        :src="song.isOrdered ? '/static/image/requestSong/already.png' : '/static/image/requestSong/Notyet.png'"
                        class="action-icon" />
                      <text class="action-text">{{ song.isOrdered ? '已点' : '点歌' }}</text>
                    </view>
                  </view>
                </view>

                <view class="more-footer" @click="goSearchSongs">
                  <view class="divider-line" />
                  <view class="footer-content">
                    <text class="footer-text">更多热歌</text>
                    <image src="/src/static/image/merchantPortal/Merchant/toRight.png" class="footer-icon" />
                  </view>
                </view>
              </view>
            <!-- </swiper-item>
          </swiper> -->
        </view>

        <view style="height: 140px;" />
      </view>
    </scroll-view>

    <MusicPlayerBar :state="playerState" @open-popup="showOrderedPopup = true"
      @open-control="showControlPopup = true" />

    <OrderedPopup v-if="showOrderedPopup" :ordered-list="orderedList" :sung-list="sungList"
      :current-singing="currentSinging" @close="showOrderedPopup = false" @top="handleTop" @delete="handleDelete"
      @resing="handleResing" />
    <ControlPopup v-if="showControlPopup" @close="showControlPopup = false" />
    <Tabbar />
  </view>
</template>

<style lang="scss">
page {
  background: linear-gradient(180deg, rgba(255, 230, 0, 1) 0%, rgba(255, 248, 186, 1) 27.72%, rgba(245, 245, 245, 1) 36.93%, rgba(245, 245, 245, 1) 67.68%, rgba(245, 245, 245, 1) 77.32%, rgba(245, 245, 245, 1) 99.7%) no-repeat;
  height: 100vh;
  overflow: hidden;
}
</style>

<style lang="scss" scoped>
.container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .bind-pop {
    box-sizing: border-box;
    width: 486rpx;
    padding: 20rpx;
    border-radius: 52rpx;
    background: linear-gradient(180deg, rgba(255, 255, 255, 1) 0%, rgba(255, 235, 59, 1) 0%, rgba(255, 252, 227, 1) 100%);
    box-shadow: 0rpx 0rpx 40rpx rgba(255, 255, 255, 0.27), inset 0rpx 10rpx 10rpx rgba(255, 255, 255, 0.53);
    display: flex;
    flex-direction: column;
    align-items: center;
  }
}

// --- 顶部固定区域 ---
.fixed-header {
  width: 100%;
  flex-shrink: 0; // 防止被压缩
  z-index: 99;

  .custom-navbar {
    width: 100%;

    .navbar-inner {
      height: 44px; // 导航栏标准高度
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 12px;
      position: relative;
    }

    // 导航栏内部元素样式 (保持不变)
    .scan-capsule {
      height: 36px;
      // width: 124px;
      background: $uni-color-yellow;
      border-radius: 50px;
      display: flex;
      align-items: center;
      box-sizing: border-box;
      padding: 0 10px;

      .scan-icon {
        width: 25px;
        height: 25px;
        margin-right: 8px;
      }

      .text-group {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;

        .scan-title {
          font-size: 16px;
          font-weight: 400;
          color: $uni-color-black;
        }

        .time-tip {
          font-size: 12px;
          font-weight: 400;
          color: rgba(212, 48, 48, 1);
          transform-origin: left center;
        }
      }
    }

    .center-title {
      height: 35px;
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;

      .shop-name {
        font-family: 'AlimamaShuHeiTi', sans-serif;
        font-size: 20px;
        font-weight: 400;
        color: $uni-color-black;
      }

      .slogan-img {
        height: 12px;
        width: 75px;
      }
    }

    .right-placeholder {
      width: 80px;
    }
  }

  .search-section {
    padding: 4px 12px 2px 12px;

    // 搜索栏样式
    .search-box {
      display: flex;
      align-items: center;
      justify-content: space-between;

      .input-box {
        width: 80%;
        height: 29px;
        border-radius: 20px;
        background: $uni-color-bg-write;
        box-sizing: border-box;
        padding: 4px 9px;
        display: flex;
        flex-direction: row;
        align-items: center;
        margin-right: 12px;

        .input-icon {
          width: 15px;
          height: 15px;
        }

        .input-area {
          flex: 1;
          margin-left: 6px;
          font-size: 14px;
          font-weight: 400;
          color: $uni-color-text-black;
        }

        ::v-deep .input-placeholder {
          color: $uni-color-midulle-gray;
        }
      }

      .ordered-song {
        display: flex;
        align-items: center;
        margin-right: 10px;

        .icon-wrap {
          position: relative;
          width: 22px;
          height: 22px;
          margin-right: 4px;

          .yd-icon {
            width: 100%;
            height: 100%;
          }

          .badge {
            position: absolute;
            top: 0px;
            right: -40px;
            background: $uni-color-red;
            border-radius: 50%;
            min-width: 12px;
            height: 12px;
            font-size: 9px;
            font-weight: 700;
            color: $uni-color-text-write;
            display: flex;
            align-items: center;
            justify-content: center;
          }
        }

        .yd-text {
          font-size: 12px;
          font-weight: 700;
          color: $uni-color-text-black;
        }
      }
    }
  }
}

// --- 底部滚动区域 ---
.scroll-content {
  flex: 1;
  height: 0;
  overflow: hidden;

  .content-box {
    padding: 0 12px;

    .function-entry-row {
      display: flex;
      justify-content: space-between;
      margin-top: 10px;
      align-items: flex-end; // 底部对齐

      .entry-item {
        flex: 1; // 三等分宽度
        margin-right: 10px; // 间距
        display: flex;
        align-items: flex-end; // 内部图片底部对齐

        &:last-child {
          margin-right: 0;
        }

        .entry-img {
          width: 100%; // 宽度撑满容器
          height: auto; // 高度自动
          display: block; // 消除图片底部默认间隙
        }
      }
    }

    // 修改 grid-menu 样式
    .grid-menu {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      margin-top: 15px;

      .grid-item {
        width: 167px;
        height: 70px;
        position: relative;
        margin-bottom: 10px;
        border-radius: 8px;
        overflow: hidden;

        .grid-img {
          width: 100%;
          height: 100%;
          display: block;
        }
      }
    }

    // 新的分类选项卡样式
    .category-tabs {
      display: flex;
      // align-items: center;
      background: rgba(245, 245, 245, 0.8);
      border-radius: 24rpx 24rpx 0 0;
      margin-top: 15px;
      height: 44px;
      overflow: hidden;

      .category-tab {
        width: 190rpx;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
        border-radius: 24rpx 24rpx 0 0; // 对应图中的圆角效果：左上、右上、右下

        .tab-text {
          font-size: 16px;
          color: rgba(51, 51, 51, 0.6);
          font-weight: 400;
        }

        &.active {
          background: linear-gradient(180deg, rgba(255, 248, 112, 1) 0%, rgba(255, 255, 255, 1) 100%), rgba(255, 255, 255, 1);
          border-radius: 24rpx 24rpx 0 0; // 对应图中的圆角效果：左上、右上、右下

          .tab-text {
            font-size: 20px;
            color: #333333; // 对应图中的文字颜色
            font-weight: bold;
          }
        }
      }
    }

    // 公共卡片样式
    .section-card {
      background: #fff;
      border-radius: 0 12px 12px 12px;
      padding: 12px;
      // margin-top: 15px;
      box-sizing: border-box;

      .section-header {
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;

        .title-wrap {
          position: relative;
          height: 24px;
          display: flex;
          align-items: center;

          .title-text {
            position: relative;
            z-index: 2;
            font-size: 18px;
            font-weight: 400;
            color: $uni-color-text-black;
          }

          .highlighter {
            position: absolute;
            bottom: -2px;
            left: 0;
            width: 100%;
            height: 8px;
            opacity: 1;
            border-radius: 4px;
            background: linear-gradient(270deg, $uni-color-yellow 0%, rgba(245, 245, 245, 1) 100%);
            z-index: 1;
          }
        }

        .more-wrap {
          display: flex;
          align-items: center;

          text {
            font-size: 10px;
            font-weight: 400;
            color: rgba(102, 102, 102, 1);
          }

          .arrow-right {
            width: 5px;
            height: 7px;
            margin-left: 8px;
          }
        }
      }

      .scroll-list {
        width: 100%;
        white-space: nowrap;
      }
    }

    // 歌手部分适配显示5个
    .singer-section {

      // 隐藏滚动条
      ::-webkit-scrollbar {
        display: none;
      }

      .singer-list {
        display: flex;

        .singer-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          // 计算宽度：(100% - 4个间隔) / 5。假设间隔10px。
          width: calc((100% - 40px) / 5);
          margin-right: 10px;
          flex-shrink: 0;

          .avatar {
            // 头像大小自适应宽度，或者固定
            width: 100%;
            // 保持正方形比例
            height: 0;
            padding-bottom: 100%;
            border-radius: 50%;
            background-size: cover;
            background-position: center;
          }

          .name {
            margin-top: 6px;
            font-size: 13px;
            line-height: 20px;
            color: $uni-color-black;
            text-align: center;
            width: 100%;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
      }
    }

    .playlist-section {

      // 隐藏滚动条
      ::-webkit-scrollbar {
        display: none;
      }

      .playlist-list {
        display: flex;

        .playlist-item {
          display: flex;
          flex-direction: column;
          margin-right: 10px;
          flex-shrink: 0;

          .cover {
            width: 128px;
            height: 80px;
            border-radius: 8px;
            background-size: cover;
            background-position: center;
          }

          .name {
            margin-top: 6px;
            font-size: 12px;
            font-weight: 400;
            color: $uni-color-dark-gray;
            line-height: 16px;
            width: 128px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
      }
    }

    .hot-song-section {

      // 隐藏滚动条
      ::-webkit-scrollbar {
        display: none;
      }

      // 修改头部为横向滚动 Tab 样式
      .tab-scroll {
        width: 100%;
        white-space: nowrap;
        margin-bottom: 12px; // 调整列表与 Tab 的间距
        scroll-behavior: smooth;

        .tab-list {
          display: flex;
          align-items: center;

          .tab-item {
            margin-right: 20px; // Tab 之间的间距
            flex-shrink: 0;

            .title-wrap {
              position: relative;
              height: 24px;
              display: flex;
              align-items: center;
              justify-content: center;

              .title-text {
                position: relative;
                z-index: 2;
                transition: all 0.2s;

                &.active {
                  font-size: 18px;
                  font-weight: 400;
                  color: $uni-color-text-black;
                }

                &.inactive {
                  font-size: 12px;
                  font-weight: 400;
                  color: $uni-color-dark-gray;
                  letter-spacing: 0px;
                  line-height: 16px;
                }
              }

              .highlighter {
                position: absolute;
                bottom: -2px;
                left: 0;
                width: 100%;
                height: 8px;
                opacity: 1;
                border-radius: 4px;
                background: linear-gradient(270deg, $uni-color-yellow 0%, rgba(245, 245, 245, 1) 100%);
                z-index: 1;
              }
            }
          }
        }
      }

      // 新增 Swiper 样式
      .content-swiper {
        height: 300px;

        .swiper-item-content {
          height: 100%;
          // 防止 swiper 内部内容溢出
          overflow: hidden;
        }
      }

      .song-list {
        .song-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 18px;

          &:last-child {
            margin-bottom: 0;
          }

          .song-info {
            .song-name {
              font-size: 16px;
              font-weight: 400;
              color: $uni-color-black;
              line-height: 22px;
            }

            .sub-info {
              display: flex;
              align-items: center;
              margin-top: 2px;

              .singer {
                font-size: 12px;
                font-weight: 400;
                color: rgba(116, 116, 116, 1);
              }

              .score-tag {
                margin-left: 10px;
                height: 14px;
                background: $uni-color-dark-gray;
                padding: 0 6px;
                border-radius: 2px;
                font-size: 10px;
                font-weight: 700;
                color: #fff;
                display: flex;
                align-items: center;
                justify-content: center;
              }
            }
          }

          .action-btn {
            display: flex;
            flex-direction: column;
            align-items: center;

            .action-icon {
              width: 24px;
              height: 24px;
            }

            .action-text {
              font-size: 8px;
              font-weight: 400;
              color: $uni-color-black;
              margin-top: 2px;
            }
          }
        }
      }

      // 新增底部样式
      .more-footer {
        display: flex;
        flex-direction: column;

        .divider-line {
          width: 100%;
          height: 1px;
          border-top: 0.8px solid rgba(166, 166, 166, 1);
          margin-top: 18px;
          margin-bottom: 15px;
        }

        .footer-content {
          display: flex;
          align-items: center;
          justify-content: center;

          .footer-text {
            font-size: 12px;
            font-weight: 400;
            color: $uni-color-dark-gray;
            letter-spacing: 0px;
            line-height: 16.46px;
          }

          .footer-icon {
            width: 5px;
            height: 7px;
            margin-left: 8px;
          }
        }
      }
    }
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}
</style>