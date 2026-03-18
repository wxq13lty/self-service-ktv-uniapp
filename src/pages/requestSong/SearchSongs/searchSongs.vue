<script setup lang="ts">
import { nextTick, ref } from 'vue'
import Navbar from '@/components/navbar/navbar.vue'
import SectionTitle from '@/components/SectionTitle/SectionTitle.vue'
import {getSongList,songControl,getSingerList} from '@/api/requestSong/index'
import {onLoad} from '@dcloudio/uni-app'
import { useAppStore, userRommId } from '@/stores/app'

const roomId = userRommId()
 // 引入标题组件
const searchKeyword = ref('')// 搜索词语记录添加到历史搜索列表
//设置默认值
const historyList = ref(['周杰伦', '周杰伦'])
let placeholder = ref('搜索歌曲')
const currentTab = ref(0) // 0: 歌曲, 1: 歌星
function setPlaceholder(val:any) {
		currentTab.value = val
	if (currentTab.value === 0) {
		placeholder.value = '搜索歌曲'
		uni.setNavigationBarTitle({ title: '搜索歌曲' })
	} else {
		placeholder.value = '搜索歌星'
		uni.setNavigationBarTitle({ title: '搜索歌星' })
		getSingers('')
	}
	
	
}
//获取歌曲逻辑
const hotSongs = ref([
	{
		id: 1,
		songName: '手心的蔷薇',
		singerName: '邓紫棋/林俊杰 · 新地球',
		isOrdered: false,
		isScore:true,
		avatar: 'https://img.js.design/assets/img/6732f746143f256087d31291.png#8e385202971842e47e868843940428d0',
		nickname: '微信昵称'
	},
	{
		id: 2,
		songName: '手心的蔷薇',
		singerName: '邓紫棋/林俊杰 · 新地球',
		isOrdered: false,
		isScore:true,
		avatar: 'https://img.js.design/assets/img/6732f746143f256087d31291.png#8e385202971842e47e868843940428d0',
		nickname: '微信昵称'
	},
	{
		id: 3,
		songName: '手心的蔷薇',
		singerName: '邓紫棋/林俊杰 · 新地球',
		isOrdered: false,
		isScore:true,
		avatar: 'https://img.js.design/assets/img/6732f746143f256087d31291.png#8e385202971842e47e868843940428d0',
		nickname: '微信昵称'
	},
	{
		id: 4,
		songName: '手心的蔷薇',
		singerName: '邓紫棋/林俊杰 · 新地球',
		isOrdered: false,
		isScore:true,
		avatar: 'https://img.js.design/assets/img/6732f746143f256087d31291.png#8e385202971842e47e868843940428d0',
		nickname: '微信昵称'
	}
])
function getSongs() {
	getSongList({   
    name: searchKeyword.value,
	roomId: roomId.roomId,
  }).then((res) => {
    if (res.data === null || res.data.length === 0) {
      uni.showToast({ title: '歌曲列表获取失败', icon: 'none' })
    } else {
      hotSongs.value = res.data
		console.log(hotSongs.value, '歌曲列表')
    }
    
  })
}
//歌手逻辑
// 模拟歌手数据
const singerList = ref([
	{ singerName: '彝族歌手', singerImage: 'https://img.js.design/assets/img/620094463b352d0e290465a5.png' },
	{ singerName: '邓紫棋', singerImage: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg' },
	{ singerName: '周杰伦', singerImage: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg' },
	{ singerName: '彝族歌手', singerImage: 'https://img.js.design/assets/img/620094463b352d0e290465a5.png' },
	{ singerName: '林俊杰', singerImage: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg' }
])
async function getSingers(name: string) {
	
	uni.showLoading({ title: '加载中...' })
  const res = await getSingerList({
    pageNo: 1,
    pageSize: 10,    
    roomId: roomId.roomId,
    name: name,
  })
//   console.log(res, '歌手列表')
  if (res.data === null || res.data.length === 0) {
    uni.showToast({ title: '歌手列表获取失败', icon: 'none' })
		singerList.value = []
  } else {
    singerList.value = res.data
	console.log(singerList.value, '歌手列表')
  }
  uni.hideLoading()
}
//获取页面歌曲
onLoad(async () => {
	uni.showLoading({
    title: '绑定房间中'
  })
	await getSongs()
	uni.hideLoading()
	
})
// 选择歌星跳转歌星搜索页面
function handleSelectSinger(singer: any) {
	console.log(singer, '选择的歌星')
	//转码singerImage 参数 和 singerName 参数
	const singerImage = encodeURIComponent(singer.singerImage)
	const singerName = encodeURIComponent(singer.singerName)
	uni.navigateTo({
		url: '/pages/requestSong/SearchSingers/searchSingers?name=' + singerName + '&image=' + singerImage
	})
}
// 去我的常唱
function handleGoFrequentlySung() {
	uni.navigateTo({
		url: '/pages/requestSong/FrequentlySung/frequentlySung'
	})
}

// 去我的收藏
function handleGoMyCollection() {
	uni.navigateTo({
		url: '/pages/requestSong/MyCollection/myCollection'
	})
}
function onSearch() {
	const val = searchKeyword.value.trim()
	// if (!val) {
	// 	// 如果为空，可以在这里提示用户，或者什么都不做
	// 	return
	// }

	// // 1. 去除重复（如果已存在，先删除旧的，再添加到最前面）
	// const index = historyList.value.indexOf(val)
	// if (index !== -1) {
	// 	historyList.value.splice(index, 1)
	// }

	// // 2. 添加到头部
	// historyList.value.unshift(val)

	// // 3. (可选) 限制历史记录数量，例如最多10条
	// if (historyList.value.length > 10) {
	// 	historyList.value.pop()
	// }

	// 4. 这里可以调用后端搜索接口...
	console.log('正在搜索：', val)
	if (currentTab.value === 0) {
		getSongs()
	} else {
		getSingers(val)
	}
	searchKeyword.value = '' // 清空搜索框
}

// 点击历史标签填入搜索框并搜索
function fillSearch(keyword: string) {
	console.log(keyword)
	
	searchKeyword.value = keyword
	console.log('searchKeyword', searchKeyword.value)
	
	nextTick(() => {
		onSearch()
	})
}
function clearHistory() {
	historyList.value = []
}

function handleOrder(song: any) {
	song.isOrdered = !song.isOrdered
}
//点歌逻辑
async function  handleOrderSong(song: any) {
  //先判断是否已经绑定房间
  const appStore = useAppStore()
//   console.log(appStore.requestSongRoom, 'appStore.requestSongRoom')
//   if (appStore.requestSongRoom === null || appStore.requestSongRoom === undefined) {
//     uni.showToast({ title: '请先绑定房间', icon: 'none' })
//     return
//   }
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
  console.log(res, '点歌结果')
//   if (res.code ==0) {
//     uni.showToast({ title: '点歌失败', icon: 'none' })
//     return
//   }
  console.log(res, '点歌成功')
  song.isOrdered = !song.isOrdered
 
  if (song.isOrdered) {

   
    hotSongs.value.forEach((s: any) => {
      if (s.id !== song.id) s.isOrdered = false
    })
    console.log(song, 'song')

  }
}
</script>

<template>
	<Navbar title="搜索歌曲" :back="true" />
	<view class="yellowBg" />
	<view class="page-wrapper">
		<view class="content">
			<view class="searchItem">
				<image class="searchIcon" src="@/static/image/merchantPortal/commencement/search.png" />
				<input v-model="searchKeyword" class="search-input" type="text" :placeholder="placeholder"
					placeholder-class="input-placeholder" @confirm="onSearch">
				<view class="search-button" @click="onSearch">
					<text>搜索</text>
				</view>
			</view>

			<!-- <view class="historicalSearch">
				<view class="quick-entry">
					 跳转我常唱的页面 
					<view class="entry-item" @click="handleGoFrequentlySung">
						<image
							src="https://img.js.design/assets/img/68ec6c6bba276a0e8aa7f8fa.png#f39537036d592c819cc516854c50e596"
							class="icon" />
						<text class="label">最近常唱</text>
					</view>
					<view class="divider" />
					<view class="entry-item" @click="handleGoMyCollection">
						<image src="@/static/image/requestSong/fav.png" class="icon" />
						<text class="label">我的收藏</text>
					</view>
				</view>

				<view class="h-line" />

				<view class="history-header">
					<text class="title">历史搜索</text>
					<view class="delete-box" @click="clearHistory">
						<image
							src="https://img.js.design/assets/img/68ea2748c3a1ea0264725e8d.png#3d5393651c1828cbe3713b462d3da930"
							class="del-icon" />
						<text class="del-text">删除</text>
					</view>
				</view>

				<view class="tag-list">
					<view v-for="(item, index) in historyList" :key="index" class="tag" @click="fillSearch(item)">
						{{ item }}
					</view>
				</view>
			</view>

			<view class="hot-songs-list">
				<view class="section-header">
					<view style="height: 27px;">
						<SectionTitle title="热门歌曲" />
					</view>
					<view class="more-wrap">
						<text>更多</text>
						<image src="@/static/image/my/right.png" class="arrow-right" />
					</view>
				</view>

				<view class="song-list-group">
					<view v-for="(song) in hotSongs" :key="song.id" class="song-item">
						<view class="song-info">
							<view class="song-name">{{ song.name }}</view>
							<view class="sub-info">
								<view class="score-tag">评分</view>
								<text class="singer">{{ song.singer }}</text>
							</view>
						</view>
						<view class="action-btn" @click="handleOrder(song)">
							<image
								:src="song.isOrdered ? '/static/image/requestSong/already.png' : '/static/image/requestSong/Notyet.png'"
								class="action-icon" />
							<text class="action-text">{{ song.isOrdered ? '已点' : '点歌' }}</text>
						</view>
					</view>
				</view>
			</view> -->
</view>
	</view>
	<!-- 新的设计图 -->
	<view class="search-results">
		<view class="tabs-container">
			<view class="tab-item" :class="{ active: currentTab === 0 }" @click="setPlaceholder(0)">歌曲</view>
			<view class="tab-item" :class="{ active: currentTab === 1 }" @click="setPlaceholder(1)">歌星</view>
		</view>

		<view v-if="currentTab === 0" class="results-list">
			<view v-for="(song) in hotSongs" :key="song.id" class="result-card">
				<view class="card-left">
					<view class="song-header">
						<text class="song-title">{{ song.songName }}</text>
						<view class="user-badge">
							<image :src="song.avatar" class="user-avatar" />
							<view class="nickname-tag">{{ song.nickname }}</view>
						</view>
					</view>
					<view class="song-footer">
						<view class="score-tag" v-show="song.isScore">评分</view>
						<text class="singer-info">{{ song.singerName }}</text>
					</view>
				</view>
				<view class="card-right" @click="handleOrderSong(song)">
					
					<view class="plus-icon-circle">
						<image
							:src="song.isOrdered ? '/static/image/requestSong/already.png' : '/static/image/requestSong/Notyet.png'"
							class="plus-img" />
					</view>
					<text class="action-text">{{ song.isOrdered ? '已点' : '点歌' }}</text>
				</view>
			</view>
		</view>
		<view v-else class="results-list">
			<!-- 歌星列表 placeholder -->
			<scroll-view class="content-scroll" scroll-y show-scrollbar="false">
				<view class="list-container">
					<view v-for="(singer, index) in singerList" :key="index" class="singer-card" @click="handleSelectSinger(singer)">
						<view class="left-part">
							<view class="avatar" :style="{ backgroundImage: `url(${singer.singerImage})` }" />
							<text class="singer-name">{{ singer.singerName }}</text>
						</view>
						<image src="/static/image/requestSong/Right2.png" class="arrow-icon" />
					</view>
					<!-- <view class="bottom-tip">已经到底了</view> -->
				</view>
					<view v-if="singerList.length === 0" style="text-align: center; color: #999; margin-top: 40px;">暂无歌星数据</view>
			</scroll-view>
		
		</view>
	</view>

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
	background: #FDF100;
	// background: transparent;
}

.page-wrapper {
	background-color: transparent;
	box-sizing: border-box;
	padding: 12px;
	// padding-bottom: calc(env(safe-area-inset-bottom) + 15px);
	position: relative;
	z-index: 2;
	display: flex;
	margin-top: -38px;
	flex-direction: column;

	.content {

		// 1. 搜索框样式
		.searchItem {
			height: 40px;
			background: #FFFFFF;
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

		// 2. 历史搜索卡片
		.historicalSearch {
			margin-top: 12px;
			background: #FFFFFF;
			border-radius: 8px;
			box-sizing: border-box;
			padding: 12px;
			// height: 125px; // 根据内容自适应或固定

			// 顶部快速入口
			.quick-entry {
				display: flex;
				align-items: center;
				justify-content: center;
				height: 38px;

				.entry-item {
					flex: 1;
					display: flex;
					align-items: center;
					justify-content: center;

					.icon {
						width: 27px;
						height: 27px;
					}

					.label {
						margin-left: 18px;
						font-size: 16px;
						font-weight: 400;
						color: rgba(166, 166, 166, 1);
						letter-spacing: 0px;
						line-height: 24px;
					}
				}

				.divider {
					width: 1px;
					height: 20px; // 适当高度
					border-left: 1px solid rgba(166, 166, 166, 1);
				}
			}

			// 内部横线 (可选，视觉分隔)
			.h-line {
				margin-top: 10px;
				margin-bottom: 10px;
				height: 1px;
				background: #F5F5F5;
			}

			// 历史标题
			.history-header {
				display: flex;
				justify-content: space-between;
				align-items: center;
				margin-bottom: 12px;

				.title {
					font-size: 18px;
					font-weight: 400;
					letter-spacing: 0.3px;
					line-height: 25px;
					color: rgba(51, 51, 51, 1);
				}

				.delete-box {
					display: flex;
					align-items: center;

					.del-icon {
						width: 14px;
						height: 14px; // 假设大小
						margin-right: 4px;
					}

					.del-text {
						font-size: 14px;
						font-weight: 400;
						line-height: 20px;
						color: rgba(166, 166, 166, 1);
					}
				}
			}

			// 标签列表
			.tag-list {
				display: flex;
				flex-wrap: wrap;

				.tag {
					width: 55px;
					height: 30px;
					background: #F5F5F5; // 假设背景色
					border-radius: 4px; // 假设圆角
					display: flex;
					align-items: center;
					justify-content: center;
					font-size: 14px;
					font-weight: 400;
					color: rgba(51, 51, 51, 1);
					margin-right: 14px;
					margin-bottom: 10px;
				}
			}
		}

		// 3. 热门歌曲列表
		.hot-songs-list {
			margin-top: 12px;
			background: #FFFFFF;
			border-radius: 12px;
			padding: 12px;

			.section-header {
				display: flex;
				align-items: center;
				justify-content: space-between;
				margin-bottom: 15px;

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

			.song-list-group {
				margin-top: 10px;
				padding: 12px;

				.song-item {
					display: flex;
					justify-content: space-between;
					align-items: center;
					margin-bottom: 20px;

					&:last-child {
						margin-bottom: 0;
					}

					.song-info {
						display: flex;
						flex-direction: column;

						.song-name {
							font-size: 16px;
							font-weight: 400;
							color: rgba(51, 51, 51, 1);
							margin-bottom: 4px;
						}

						.sub-info {
							display: flex;
							align-items: center;

							.score-tag {
								border: 0.5px solid rgba(255, 87, 34, 1); // 评分框颜色
								color: rgba(255, 87, 34, 1);
								font-size: 9px;
								padding: 0 4px;
								border-radius: 2px;
								margin-right: 6px;
								height: 14px;
								line-height: 12px;
								display: flex;
								align-items: center;
							}

							.singer {
								font-size: 12px;
								color: rgba(153, 153, 153, 1);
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
							margin-bottom: 2px;
						}

						.action-text {
							font-size: 8px;
							font-weight: 400;
							color: rgba(51, 51, 51, 1);
						}
					}
				}
			}
		}
	}
}

.search-results {
	margin-top: 15px;
	padding: 0 12px;

	.tabs-container {
		display: flex;
		height: 76rpx;
		background: #FFFDF0;
		border: 1.5px solid #FDF100;
		border-radius: 24px;
		overflow: hidden;
		margin-bottom: 18px;
		box-sizing: border-box;
		padding: 4rpx 4rpx;
		.tab-item {
			flex: 1;
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 16px;
			font-weight: 400;
			color: #333333;
			transition: all 0.2s ease;
			border-radius: 48rpx;

			&.active {
				background: #FDF100;
				font-weight: bold;
				color: #000000;
			}
		}
	}

	.results-list {
		.result-card {
			background: #FFFFFF;
			border-radius: 12px;
			padding: 15px;
			margin-bottom: 12px;
			display: flex;
			justify-content: space-between;
			align-items: center;
			// box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.05);

			.card-left {
				flex: 1;
				display: flex;
				flex-direction: column;

				.song-header {
					display: flex;
					align-items: center;
					margin-bottom: 8px;

					.song-title {
						font-size: 18px;
						font-weight: bold;
						color: #333333;
						margin-right: 10px;
					}

					.user-badge {
						display: flex;
						align-items: center;
						background: #FDF100;
						border-radius: 10px;
						padding-right: 8px;
						height: 20px;

						.user-avatar {
							width: 18px;
							height: 18px;
							border-radius: 50%;
							margin-right: 4px;
							margin-left: 1px;
						}

						.nickname-tag {
							font-size: 10px;
							color: #333333;
						}
					}
				}

				.song-footer {
					display: flex;
					align-items: center;

					.score-tag {
						border: 0.5px solid #FF5722;
						color: #FF5722;
						font-size: 10px;
						padding: 0 4px;
						border-radius: 2px;
						margin-right: 8px;
						height: 14px;
						line-height: 12px;
						display: flex;
						align-items: center;
					}

					.singer-info {
						font-size: 13px;
						color: #999999;
					}
				}
			}

			.card-right {
				display: flex;
				flex-direction: column;
				align-items: center;
				margin-left: 15px;

				.plus-icon-circle {
					width: 28px;
					height: 28px;
					border: 1px solid #CCCCCC;
					border-radius: 50%;
					display: flex;
					align-items: center;
					justify-content: center;
					margin-bottom: 2px;

					.plus-img {
						width: 16px;
						height: 16px;
					}
				}

				.action-text {
					font-size: 10px;
					color: #666666;
				}
			}
		}
		.content-scroll {
		flex: 1;
		height: auto;

		.list-container {
			padding: 0 12px 20px 12px;

			// 歌星卡片样式
			.singer-card {
				height: 58px;
				background: #FFFFFF;
				border-radius: 12px;
				padding: 6px 10px;
				box-sizing: border-box;
				display: flex;
				align-items: center;
				justify-content: space-between;
				margin-bottom: 12px;
				box-shadow: 0px 1px 3px rgba(0, 0, 0, 0.05);

				.left-part {
					display: flex;
					align-items: center;

					.avatar {
						width: 45px;
						height: 45px;
						border-radius: 35px;
						background-size: cover;
						background-position: center;
					}

					.singer-name {
						margin-left: 12px;
						font-size: 14px;
						font-weight: 400;
						color: rgba(116, 116, 116, 1);
					}
				}

				.arrow-icon {
					width: 8px;
					height: 12px;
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
	}
}
</style>