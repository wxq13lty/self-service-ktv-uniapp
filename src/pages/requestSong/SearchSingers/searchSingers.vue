<script setup lang="ts">
import Navbar from "@/components/navbar/navbar.vue";
import { onLoad } from "@dcloudio/uni-app";
import { ref } from "vue";
import { getSongList ,songControl,getSingerList} from "@/api/requestSong/index";
import {  userRommId } from "@/stores/app";

const roomId = userRommId()
// 引入标题组件
function onSearch() {
	getSongs()
}
const SingerName = ref("");
const SingerImage = ref("");
let searchKeyword = ref("");
//获取歌曲逻辑
const songList = ref([
  // {
  //   id: 1,
  //   songName: "手心的蔷薇",
  //   singerName: "邓紫棋/林俊杰 · 新地球",
  //   isOrdered: false,
  //   isScore: true,
  //   avatar:
  //     "https://img.js.design/assets/img/6732f746143f256087d31291.png#8e385202971842e47e868843940428d0",
  //   nickname: "微信昵称",
  // },
  // {
  //   id: 2,
  //   songName: "手心的蔷薇",
  //   singerName: "邓紫棋/林俊杰 · 新地球",
  //   isOrdered: false,
  //   isScore: true,
  //   avatar:
  //     "https://img.js.design/assets/img/6732f746143f256087d31291.png#8e385202971842e47e868843940428d0",
  //   nickname: "微信昵称",
  // },
  // {
  //   id: 3,
  //   songName: "手心的蔷薇",
  //   singerName: "邓紫棋/林俊杰 · 新地球",
  //   isOrdered: false,
  //   isScore: true,
  //   avatar:
  //     "https://img.js.design/assets/img/6732f746143f256087d31291.png#8e385202971842e47e868843940428d0",
  //   nickname: "微信昵称",
  // },
  // {
  //   id: 4,
  //   songName: "手心的蔷薇",
  //   singerName: "邓紫棋/林俊杰 · 新地球",
  //   isOrdered: false,
  //   isScore: true,
  //   avatar:
  //     "https://img.js.design/assets/img/6732f746143f256087d31291.png#8e385202971842e47e868843940428d0",
  //   nickname: "微信昵称",
  // },
]);
function getSongs() {
  uni.showLoading({ title: '加载中...' })
  const parms = {
    name: searchKeyword.value,
    roomId: roomId.roomId,
  }
    console.log(SingerName.value, 'SingerName.value')
  if(SingerName.value=='undefined'){
  
    parms.name = titleName.value
  }
  getSongList(parms).then((res) => {
    if (res.data === null || res.data.length === 0) {
      uni.showToast({ title: "暂无相关歌曲", icon: "none" });
    } else {
		//设置isOrdered和isScore
      res.data.forEach((item:any) => {
        item.isOrdered = false;
      
      })
	songList.value = res.data;
      console.log(songList.value, "歌曲列表");
    }
	uni.hideLoading()
  });
}


//点歌逻辑
async function  handleOrderSong(song: any) {
  //先判断是否已经绑定房间

  if (song.isOrdered) {
    
    return
  }
  uni.showToast({ title: '请求中...', icon: 'none' })

 let res = await songControl({
    roomId: roomId.roomId,
    type: '1',
    songId: song.songId,
    songFilename:song.songFilename,
    uid:''
  })
  console.log(res, '点歌结果')
//   if (res.code ==0) {
//     uni.showToast({ title: '点歌失败', icon: 'none' })
//     return
//   }
  console.log(res, '点歌成功')
  song.isOrdered = !song.isOrdered
 uni.hideLoading()
  if (song.isOrdered) {

   
    songList.value.forEach((s: any) => {
      if (s.id !== song.id) s.isOrdered = false
    })
    console.log(song, 'song')

  }
}
let titleName = ref('搜索歌星')
let isShowSingerInfo = ref(true)//是否显示歌星信息，默认显示
onLoad((options: any) => {
  console.log(options);
  // 解码参数
  const name = decodeURIComponent(options.name);
  const image = decodeURIComponent(options.image);
  SingerName.value = name;
  SingerImage.value = image;
 
  if(options.titleName){
    console.log(options.titleName, 'titleName')
    titleName.value = options.titleName
    isShowSingerInfo.value = false
    searchKeyword.value = ''
  }
   if (name) {
    if(name!='undefined'){
    searchKeyword.value = name;
   }
    getSongs();
  }
  getSongs();
  console.log(SingerName.value, SingerImage.value);
});
</script>

<template>
  <Navbar :title="titleName" :back="true" />
  <view class="yellowBg" />
  <view class="singers-info" v-if="SingerName && isShowSingerInfo">
    <view class="avatar">
      <image :src="SingerImage" mode="aspectFill" class="avatar-image" />
    </view>
    <view class="singer-name">{{ SingerName?.trim() || "未知歌手" }}</view>
  </view>
  <view class="page-wrapper" :style="{ marginTop: SingerName ? '0' : '-38px' }">
    <view class="content">
      <view class="searchItem">
        <image
          class="searchIcon"
          src="@/static/image/merchantPortal/commencement/search.png"
          mode="aspectFill"
        />
        <input
          v-model="searchKeyword"
          class="search-input"
          type="text"
          placeholder="请输入歌手名、歌名"
          placeholder-class="input-placeholder"
          @confirm="onSearch"
        />
        <view class="search-button" @click="onSearch">
          <text>搜索</text>
        </view>
      </view>
    </view>
  </view>
  <scroll-view class="content-scroll" scroll-y show-scrollbar="false">
    <view class="list-container">
      <view class="song-list-group">
        <view
          v-for="(item, index) in songList"
          :key="index"
          class="popup-song-item"
        >
          <view class="song-left">
            <view class="name-row">
              <text class="song-name">{{ item.songName }}</text>
              <!-- <view v-if="item.isScore" class="user-info-pill">
                <view class="avatar-box">
                  <view
                    class="avatar"
                    :style="{ backgroundImage: `url(${item.avatar})` }"
                  />
                  <view class="vip-badge">
                    <image
                      src="https://img.js.design/assets/img/621dd35e12817d624101831b.jpg"
                      mode="aspectFill"
                    />
                  </view>
                </view>
                <view class="nickname">{{ item.nickname }}</view>
              </view> -->
            </view>
            <view class="sub-info">
              <view class="score-tag">评分</view>
              <text class="text">{{ item.singerName }}</text>
            </view>
          </view>

          <view class="action-right">
          
            <view class="action-btn" @click="handleOrderSong(item)">
              <image
                :src="
                  item.isOrdered
                    ? '/static/image/requestSong/already.png'
                    : '/static/image/requestSong/Notyet.png'
                "
                class="btn-icon"
              />
              <text class="btn-text">{{
                item.isOrdered ? "已点" : "点歌"
              }}</text>
            </view>
          </view>
        </view>
      </view>
      <view class="bottom-tip">已经到底了</view>
    </view>
  </scroll-view>
</template>

<style lang="scss">
page {
  background: rgba(245, 245, 245, 1);
}
</style>

<style lang="scss" scoped>
.yellowBg {
  height: 44px;
  opacity: 1;
  background: #fdf100;
}
.singers-info {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  height: 72rpx;
  background: #ffffff;
  padding: 24rpx 48rpx;
  margin-top: -38px;
  margin-left: 24rpx;
  margin-right: 24rpx;
  border-radius: 12px;
  .avatar {
    width: 50px;
    height: 50px;
    border-radius: 50%;
    overflow: hidden;
    margin-right: 12px;
    .avatar-image {
      width: 100%;
      height: 100%;
    }
  }
  .singer-name {
    font-size: 16px;
    font-weight: 500;
    color: singerImage;
  }
}
.page-wrapper {
  background-color: transparent;
  box-sizing: border-box;
  padding: 12px;
//   padding-bottom: calc(env(safe-area-inset-bottom) + 15px);
  position: relative;
  z-index: 2;
  display: flex;
  margin-top: -38px;
  flex-direction: column;

  .content {
    // 1. 搜索框样式
    .searchItem {
      height: 40px;
      background: #ffffff;
      border-radius: 50px;
      box-sizing: border-box;
      padding: 6px 12px;
      display: flex;
      align-items: center;

      .searchIcon {
        width: 15px;
        height: 15px;
      }

      .search-input {
        flex: 1;
        margin-left: 6px;
        font-size: 16px;
        font-weight: 400;
        color: rgba(51, 51, 51, 1);
      }

      ::v-deep .input-placeholder {
        color: rgba(166, 166, 166, 1);
        font-size: 14px;
      }

      .search-button {
        width: 58px;
        height: 29px;
        border-radius: 154px;
        background: rgba(253, 241, 0, 1);
        display: flex;
        justify-content: center;
        align-items: center;

        text {
          font-size: 16px;
          font-weight: 500;
          color: rgba(51, 51, 51, 1);
        }
      }
    }
  }
}
.content-scroll {
  flex: 1;
  height: 0;
  height: auto;

  .list-container {
    padding: 0 12px 20px 12px;

    .song-list-group {
      .popup-song-item {
        background: #fff;
        border-radius: 12px;
        padding: 12px 12px 12px 16px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
        box-shadow: 0px 1px 3px rgba(0, 0, 0, 0.05);

        .song-left {
          flex: 1;
          display: flex;
          flex-direction: column;

          .name-row {
            display: flex;
            align-items: center;
            margin-bottom: 4px;

            .song-name {
              font-size: 16px;
              color: #333;
              max-width: 130px;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }

            .user-info-pill {
              margin-left: 6px;
              height: 16px;
              background: #fdf100;
              border-radius: 30px;
              padding-right: 8px;
              display: flex;
              align-items: center;

              .avatar-box {
                position: relative;
                width: 22.5px;
                height: 22.5px;
                margin-right: 4px;
                .avatar {
                  width: 100%;
                  height: 100%;
                  border-radius: 50%;
                  background-size: cover;
                  border: 1px solid #fff;
                }
                .vip-badge {
                  position: absolute;
                  bottom: 0;
                  right: -2px;
                  width: 9px;
                  height: 9px;
                  background: #333;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  image {
                    width: 5px;
                    height: 5px;
                  }
                }
              }
              .nickname {
                font-size: 10px;
                color: #333;
                line-height: 1;
              }
            }
          }

          .sub-info {
            display: flex;
            align-items: center;
            .score-tag {
              border: 0.5px solid #ff5722;
              color: #ff5722;
              font-size: 9px;
              padding: 0 4px;
              border-radius: 2px;
              margin-right: 6px;
              height: 14px;
              line-height: 12px;
              display: flex;
              align-items: center;
            }
            .text {
              font-size: 12px;
              color: #999;
            }
          }
        }

        .action-right {
          display: flex;
          align-items: center;
          .action-btn {
            display: flex;
            flex-direction: column;
            align-items: center;
            margin-left: 20px;
            .btn-icon {
              width: 20px;
              height: 20px;
              margin-bottom: 2px;
            }
            .btn-text {
              font-size: 8px;
              color: #666;
            }
          }
        }
      }
    }

    .bottom-tip {
      text-align: center;
      font-size: 12px;
      color: #999;
      margin-top: 20px;
      padding-bottom: 20px;
    }
  }
}
</style>
