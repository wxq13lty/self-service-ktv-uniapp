<script setup lang="ts">
import { ref ,defineProps ,onMounted} from 'vue'
// import Navbar from '@/components/navbar/navbar.vue'
import { getSingerList } from '@/api/requestSong/index.ts'
import { userRommId } from '@/stores/app'

const roomId = userRommId()

const searchKeyword = ref('')
const currentTabIndex = ref(0)

// 筛选分类
let categoryTabs = ['分类名', '华语男歌手', '华语女歌手', '华语组合', '欧美歌手', '日韩歌手']

// 接收父组件传递的歌手列表
const props = defineProps({
	singerList: {
		type: Array,
		default: () => []
	}
})

categoryTabs = props.singerList.map((item:any) => item.typeId)
// 模拟歌手数据
const singerList = ref([
	{ singerName: '彝族歌手', singerImage: 'https://img.js.design/assets/img/620094463b352d0e290465a5.png' },
	{ singerName: '邓紫棋', singerImage: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg' },
	{ singerName: '周杰伦', singerImage: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg' },
	{ singerName: '彝族歌手', singerImage: 'https://img.js.design/assets/img/620094463b352d0e290465a5.png' },
	{ singerName: '林俊杰', singerImage: 'https://img.js.design/assets/img/621dd412517628080de9b257.jpg' }
])

function changeTab(index: number) {
	currentTabIndex.value = index
	// 这里可以添加请求接口逻辑刷新 singerList
	getSingers(categoryTabs[index])
	console.log('切换到分类:', categoryTabs[index])
}
//获取歌手列表
async function getSingers(typeId: string) {
	uni.showLoading({ title: '加载中...' })
  const res = await getSingerList({
    pageNo: 1,
    pageSize: 10,    
    roomId: roomId.roomId,
    typeId: typeId,
  })
//   console.log(res, '歌手列表')
  if (res.data === null || res.data.length === 0) {
    uni.showToast({ title: '歌手列表获取失败', icon: 'none' })
  } else {
    singerList.value = res.data
	console.log(singerList.value, '歌手列表')
  }
  uni.hideLoading()
}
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
onMounted(() => {
  getSingers(categoryTabs[currentTabIndex.value])
})
function onSearch() {
	console.log('Search:', searchKeyword.value)
}

</script>

<template>
	<view class="container">
		<!-- <Navbar title="歌星" :back="true" />
		<view class="yellowBg" /> -->

		<view class="page-wrapper">
			<view class="fixed-top-box">
				<!-- <view class="searchItem">
					<image class="searchIcon" src="@/static/image/merchantPortal/commencement/search.png" mode="" />
					<input v-model="searchKeyword" class="search-input" type="text" placeholder="搜索歌星"
						placeholder-class="input-placeholder" @confirm="onSearch">
					<view class="search-button" @click="onSearch">
						<text>搜索</text>
					</view>
				</view> -->

				<scroll-view class="tab-scroll" scroll-x="true" show-scrollbar="false"
					:scroll-into-view="`tab-${currentTabIndex}`" scroll-with-animation>
					<view class="tab-list">
						<view v-for="(tab, index) in categoryTabs" :id="`tab-${index}`" :key="index" class="tab-item"
							@click="changeTab(index)">
							<view class="title-wrap">
								<text class="title-text" :class="[currentTabIndex === index ? 'active' : 'inactive']">
									{{ tab }}
								</text>
								<view v-if="currentTabIndex === index" class="highlighter" />
							</view>
						</view>
					</view>
				</scroll-view>
			</view>

			<scroll-view class="content-scroll" scroll-y show-scrollbar="false">
				<view class="list-container">
					<view v-for="(singer, index) in singerList" :key="index" class="singer-card" @click="handleSelectSinger(singer)">
						<view class="left-part">
							<view class="avatar" :style="{ backgroundImage: `url(${singer.singerImage})` }" />
							<text class="singer-name">{{ singer.singerName }}</text>
						</view>
						<image src="/static/image/requestSong/Right2.png" class="arrow-icon" />
					</view>
					<view class="bottom-tip">已经到底了</view>
				</view>
			</scroll-view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
page {
	background: rgba(245, 245, 245, 1);
}
</style>

<style lang="scss" scoped>
.container {
	height: 100vh;
	display: flex;
	flex-direction: column;
}

.yellowBg {
	height: 30px;
	opacity: 1;
	background: #FDF100;
}

.page-wrapper {
	flex: 1;
	display: flex;
	flex-direction: column;
	position: relative;
	z-index: 2;
	// margin-top: -30px;
	height: 0;

	.fixed-top-box {
		padding: 0 12px;
		flex-shrink: 0;
		background: transparent; // 确保背景不遮挡

		// 搜索框
		.searchItem {
			height: 40px;
			background: #FFFFFF;
			border-radius: 50px;
			box-sizing: border-box;
			padding: 6px 12px;
			display: flex;
			align-items: center;
			box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
			margin-bottom: 12px;

			.searchIcon {
				width: 15px;
				height: 15px;
			}

			.search-input {
				flex: 1;
				margin-left: 6px;
				font-size: 16px;
				color: #333;
			}

			.search-button {
				width: 58px;
				height: 29px;
				border-radius: 154px;
				background: #FDF100;
				display: flex;
				justify-content: center;
				align-items: center;

				text {
					font-size: 16px;
					font-weight: 500;
					color: #333;
				}
			}
		}

		// 滑动筛选栏 (仿主页 hot-song-section 头部)
		.tab-scroll {
			width: 100%;
			white-space: nowrap;
			padding-bottom: 10px;

			.tab-list {
				display: flex;
				align-items: center;

				.tab-item {
					margin-right: 20px; // Tab 间距
					flex-shrink: 0;

					.title-wrap {
						position: relative;
						height: 28px;
						display: flex;
						align-items: center;
						justify-content: center;

						.title-text {
							position: relative;
							z-index: 2;
							transition: all 0.2s;

							&.active {
								font-size: 18px;
								font-weight: 700; // 稍微加粗
								color: #333;
							}

							&.inactive {
								font-size: 14px;
								font-weight: 400;
								color: rgba(112, 112, 112, 1);
							}
						}

						.highlighter {
							position: absolute;
							bottom: 2px;
							left: 0;
							width: 100%;
							height: 8px;
							opacity: 1;
							border-radius: 4px;
							background: linear-gradient(270deg, rgba(253, 241, 0, 1) 0%, rgba(245, 245, 245, 0) 100%);
							z-index: 1;
						}
					}
				}
			}
		}
	}

	.content-scroll {
		flex: 1;
		height: 0;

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
</style>