<script setup lang="ts">
import { ref } from 'vue'
import Navbar from '@/components/navbar/navbar.vue'
import type {Invoice, InvoiceRequest, InvoiceResponse} from "@/api/types/invoice";
import {getInvoiceList} from "@/api/invoice";
import {onShow} from "@dcloudio/uni-app";
import type {ApiResponse} from "@/api/types/common";
import {getUserInfo} from "@/api/my";

// 状态定义：0-开票中, 1-已开票, 2-开票失败
interface RecordItem extends Invoice{
	id?: number
	storeName: string
	time: string
	amount?: number
	status: number
}

// 模拟数据 (多加几条数据以测试滚动效果)
const list = ref<RecordItem[]>([
	{ id: 1, storeName: '氦气KTV-天府店', time: '2021/10/19 17:35', amount: 90.02, status: 0 },
	{ id: 2, storeName: '氦气KTV-天府店', time: '2021/10/19 17:35', amount: 90.02, status: 0 },
	{ id: 3, storeName: '氦气KTV-天府店', time: '2021/10/19 17:35', amount: 90.02, status: 2 },
	{ id: 4, storeName: '氦气KTV-天府店', time: '2021/10/19 17:35', amount: 90.02, status: 1 },
	{ id: 5, storeName: '氦气KTV-天府店', time: '2021/10/19 17:35', amount: 90.02, status: 1 },
	{ id: 6, storeName: '氦气KTV-天府店', time: '2021/10/19 17:35', amount: 90.02, status: 1 },
	{ id: 7, storeName: '氦气KTV-天府店', time: '2021/10/19 17:35', amount: 90.02, status: 1 }
])

const showModal = ref(false)

function getStatusText(status: number) {
	const map = ['开票中', '已开票', '开票失败']
	return map[status]
}

function getStatusClass(status: number) {
	const map = ['status-processing', 'status-success', 'status-fail']
	return map[status]
}

function handleResend() {
	uni.showToast({ title: '重发请求已提交', icon: 'none' })
}

function handleViewInvoice() {
	showModal.value = true
}

function closeModal() {
	showModal.value = false
}
const params = ref<InvoiceRequest>({
  page:1,
  size:10,
})
async function getList (){
 try {
   uni.showLoading({
     title:'加载中'
   })
   const invoiceList:ApiResponse<InvoiceResponse> =  await getInvoiceList(params.value);
   if (invoiceList.data && invoiceList.data?.records.length > 0){
     // 循环发起请求 后期可以考虑后端传过来
   try {
     // 创建 请求数据
     for (let i = 0; i<=invoiceList.data.records.length; i++){
         const store = await getUserInfo(invoiceList.data.records[i].storeId)
         list.value.push({
           ...invoiceList.data.records[i],
           storeName:store.data.storeName,
           time:'', // 没有对应的字段
           status:invoiceList.data.records[i].state as number,
         })
       }
     }catch (error:any) {
       uni.showToast({
         title:error.msg || error || '获取店铺信息失败',
       })
     list.value = invoiceList.data?.records.map((item:Invoice) => {
       return {
         ...item,
         storeName:'',
         time:'', // 没有对应的字段
         status:item.state as number,
       }
     }) || []
     }finally {
       uni.hideLoading()
     }
   }else {
     list.value = [];
   }
 }catch (error:any) {
   uni.showToast({
     title:error.msg || error || '获取数据失败',
   })
 }finally {
   uni.hideLoading()
 }

}
onShow(()=>{
  getList()
})
</script>

<template>
	<view class="page-container">
		<Navbar :back="true" title="开票记录" />

		<view class="yellow-bg" />

		<view class="main-content">
			<view class="notice-card">
				<text class="notice-text">
					根据相关政策规定，消费环节中各种形式的<text class="bold-text">券，积分等涉及抵抗部分</text> 不可开票
				</text>
			</view>

      <template v-if="list.length > 0">
        <scroll-view class="record-list" scroll-y="true">
          <view v-for="(item, index) in list" :key="index" class="record-card">
            <view class="card-top">
              <view class="row-1">
                <text class="store-name">{{ item.storeName }}</text>
                <view class="status-badge" :class="getStatusClass(item.status)">
                  {{ getStatusText(item.status) }}
                </view>
              </view>
              <view class="row-2">
                <text class="time-text">开票时间：{{ item.time }}</text>
              </view>
            </view>

            <view class="divider" />

            <view class="card-bottom">
              <view v-if="item.status === 1" class="btn-group">
                <view class="action-btn gray-btn" @click="handleResend(item)">重发发票</view>
                <view class="action-btn yellow-btn" @click="handleViewInvoice(item)">查看发票</view>
              </view>
              <view v-else />

              <view class="price-box">
                <text class="label">合计</text>
                <view class="price-val">
                  <text class="symbol">¥</text>
                  <text class="amount">{{ item.amount }}</text>
                </view>
              </view>
            </view>
          </view>
          <view style="height: 20px;" />
        </scroll-view>
      </template>
      <template v-else>
        <view style="width: 100%;height: 100%;display: flex;">
          <view style="margin: auto;color: #7c7c7c;font-size: 20px">暂无数据</view>
        </view>
      </template>
		</view>

		<view v-if="showModal" class="modal-mask" @click="closeModal">
			<view class="modal-content" @click.stop>
				<image src="https://img.js.design/assets/img/667e70f340864a34a1683d3e.png#4dd13b5120428e1528d96147acdc2817"
					mode="widthFix" class="invoice-img" />
				<view class="close-btn" @click="closeModal">关闭</view>
			</view>
		</view>
	</view>
</template>

<style lang="scss" scoped>
$bg-gray: #F5F5F5;
$bg-yellow: $uni-color-yellow;
$text-dark: rgba(56, 56, 56, 1);
$text-gray: rgba(153, 153, 153, 1);

//页面容器 Flex 布局，高度锁死，禁止整体滚动
.page-container {
	height: 100vh;
	background-color: $bg-gray;
	display: flex;
	flex-direction: column;
	overflow: hidden;
}

.yellow-bg {
	height: 44px;
	background: $bg-yellow;
	width: 100%;
	flex-shrink: 0;
	/* 防止被压缩 */
}

.main-content {
	padding: 0 12px;
	margin-top: -34px; // 保持原本的上移覆盖效果
	box-sizing: border-box;

	flex: 1;
	/* 占据除去 Navbar 和 yellow-bg 后的所有空间 */

	display: flex;
	flex-direction: column;
	overflow: hidden;
	/* 必须加，防止内容撑开父级 */

}

.notice-card {
	background: $uni-color-text-write;
	border-radius: 8px;
	padding: 12px 15px;
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
	margin-bottom: 12px;
	flex-shrink: 0;
	/* 关键：禁止收缩，保持固定高度 */

	.notice-text {
		font-size: 14px;
		color: rgba(128, 128, 128, 1);
		line-height: 20px;
	}

	.bold-text {
		font-weight: 700;
		color: $text-dark;
	}
}

.record-list {
	flex: 1;
	/* 占据 main-content 中除去 notice-card 剩下的高度 */

	height: 0;
	/* 强制触发 scroll-view 的布局计算 */

	.record-card {
		background: #FFFFFF;
		border-radius: 6px;
		padding: 0 12px;
		margin-bottom: 10px;
		box-shadow: 0 2px 10px rgba(0, 0, 0, 0.03);

		.card-top {
			padding: 15px 0 10px 0;

			.row-1 {
				display: flex;
				justify-content: space-between;
				align-items: center;
				margin-bottom: 6px;

				.store-name {
					font-size: 16px;
					font-weight: 700;
					color: $text-dark;
					line-height: 20px;
				}

				.status-badge {
					padding: 5px 11px;
					border-radius: 13px;
					display: flex;
					justify-content: center;
					align-items: center;
					font-size: 13px;
					font-weight: 400;

					&.status-processing {
						background: rgba(255, 247, 244, 1);
						color: rgba(255, 103, 34, 1);
					}

					&.status-success {
						background: rgba(225, 247, 236, 1);
						color: rgba(37, 192, 90, 1);
					}

					&.status-fail {
						background: rgba(238, 238, 238, 1);
						color: rgba(153, 153, 153, 1);
					}
				}
			}

			.row-2 {
				.time-text {
					font-size: 12px;
					color: $text-gray;
					line-height: 12px;
				}
			}
		}

		.divider {
			height: 1px;
			background-color: #F5F5F5;
			width: 100%;
		}

		.card-bottom {
			height: 46px;
			display: flex;
			justify-content: space-between;
			align-items: center;

			.btn-group {
				display: flex;
				align-items: center;

				.action-btn {
					width: 72px;
					height: 27px;
					border-radius: 47px;
					display: flex;
					justify-content: center;
					align-items: center;
					font-size: 12px;
					color: rgba(51, 51, 51, 1);
				}

				.gray-btn {
					background: rgba(229, 229, 229, 1);
				}

				.yellow-btn {
					background: rgba(255, 235, 59, 1);
					margin-left: 6px;
				}
			}

			.price-box {
				display: flex;
				align-items: baseline;

				.label {
					font-size: 14px;
					color: rgba(51, 51, 51, 1);
					margin-right: 6px;
				}

				.price-val {
					color: $uni-color-red;

					.symbol {
						font-size: 14px;
					}

					.amount {
						font-size: 20px;
						font-weight: 700;
					}
				}
			}
		}
	}
}

.modal-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.6);
	z-index: 999;
	display: flex;
	justify-content: center;
	align-items: center;
}

.modal-content {
	width: 80%;
	background: #fff;
	padding: 20px;
	border-radius: 12px;
	display: flex;
	flex-direction: column;
	align-items: center;

	.invoice-img {
		width: 100%;
		margin-bottom: 20px;
	}

	.close-btn {
		width: 100px;
		height: 36px;
		background: #f5f5f5;
		border-radius: 18px;
		text-align: center;
		line-height: 36px;
		font-size: 14px;
		color: #666;
	}
}
</style>