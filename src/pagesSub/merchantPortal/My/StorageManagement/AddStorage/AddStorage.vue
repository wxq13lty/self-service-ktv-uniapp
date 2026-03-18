<script setup lang="ts">
	import type { DepositItem } from '@/api/types/deposit'
	import { onShow } from '@dcloudio/uni-app'
	import {nextTick, reactive, ref} from 'vue'
	import { addDeposit } from '@/api/deposit'
	import Navbar from '@/components/navbar/navbar.vue'
import { useAppStore } from '@/stores/app'
	import type {StoreUserItem, StoreUserRequest} from "@/api/types/store";
	import {formatDate} from "@/utils/initTimer";
	import {getUserInfo} from "@/api/my";
	import {getStoreUserList} from "@/api/store";

	const appStore = useAppStore()
	const selectedUser = ref<StoreUserItem>({
		avatar: "",
		balance: 0,
		coupon: 0,
		id: 0,
		mobile: "",
		nickName: "",
		storeBalance: 0
	})

	const formData = reactive<DepositItem>({
		userId: undefined,
		storeId: appStore.storeId,
		state: 1,
		type: 1,
		depositDetailList: [],
		expireTime:''
	})


	function updateCount(index: number, delta: number) {
		const newCount = formData.depositDetailList[index].totalNum + delta
		if (newCount >= 1) {
			// 创建新的数组引用以确保响应式更新
			const updatedList = [...formData.depositDetailList]
			updatedList[index].totalNum = newCount
			formData.depositDetailList = updatedList

			// 或者使用 nextTick 确保更新完成
			nextTick(() => {
				// 可以在这里执行更新后的操作
			})
		}
	}

	function removeProd(index: number) {
		const updatedList = [...formData.depositDetailList]
		updatedList.splice(index, 1)
		formData.depositDetailList = updatedList
	}
	function openProdSelect() {
		uni.navigateTo({ url: '/pagesSub/merchantPortal/My/GoodsSelect/index' })
	}
	async function handleSave() {
		if (!phone.value){
			uni.showToast({ title: '请填写手机号', icon: 'none' })
			return
		}
		uni.showLoading({ title: '正在保存' })
		// 处理过期时间
		if (isNaN(Number(formData.expireTime))) {
			// 如果是日期格式
			if (formData.expireTime && isDateFormat(formData.expireTime)) {
				const date = new Date(formData.expireTime);
				if (!isNaN(date.getTime())) {
					formData.expireTime = formatDate(date.getTime(), true);
				} else {
					// 无效日期，使用默认30天后
					formData.expireTime = formatDate(Date.now() + 30 * 24 * 60 * 60 * 1000, true);
				}
			} else {
				// 默认30天后
				formData.expireTime = formatDate(Date.now() + 30 * 24 * 60 * 60 * 1000, true);
			}
		} else {
			// 如果是数字（天数）
			const days = Number(formData.expireTime);
			formData.expireTime = formatDate(Date.now() + days * 24 * 60 * 60 * 1000, true);
		}
		try {
			// 获取用户信息 通过手机号
			const userInfo = await fetchUserInfo()
			if (!userInfo){
				uni.showToast({ title: '未找到用户信息', icon: 'none' })
				return
			}
			formData.userId = userInfo.id
			const res = await addDeposit(formData)
			if (res.code === 0) {
				uni.showToast({ title: '寄存成功', icon: 'success' })
				setTimeout(() => uni.navigateBack(), 1000)
			} else {
				throw new Error(res.msg)
			}
		} catch (e: any) {
			uni.showToast({ title: `寄存失败：${e.message}`, icon: 'none' })
		}
	}
	function isDateFormat(str: string) {
		// Date only: YYYY-MM-DD or YYYY/MM/DD
		const dateOnlyRegex = /^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/;

		// Date + Time: YYYY-MM-DD HH:MM:SS or YYYY/MM/DD HH:MM:SS
		const dateTimeRegex = /^\d{4}[-/]\d{1,2}[-/]\d{1,2}\s+\d{1,2}:\d{1,2}:\d{1,2}$/;

		// Time only: HH:MM:SS
		const timeOnlyRegex = /^\d{1,2}:\d{1,2}:\d{1,2}$/;

		return dateOnlyRegex.test(str) || dateTimeRegex.test(str) || timeOnlyRegex.test(str);
	}

	const goBack = () => uni.navigateBack()

	function setSelectedGoodsData() {
		const selectedGoods = appStore.selectedGoods
		if (selectedGoods) {
			appStore.setSelectedGoods(null)
			// 回填选中的商品信息
			formData.depositDetailList.push({
				goodsId: selectedGoods.id!,
				specId: selectedGoods.specificationGroups?.reduce((res, item) => res.concat(item.specifications.map(item => item.id!)), [] as number[]),
				totalNum: 1,
				remainingNum: selectedGoods.inventory - 1,
				imgUri: selectedGoods.imgUri,
				goodsName: selectedGoods.name,
				originalPrice: selectedGoods.originalPrice
			})
		}
	}
	const phone = ref<string>('');
	async function fetchUserInfo():Promise<StoreUserItem | any> {
		const res = await getStoreUserList({
			page: 1, pageSize: 1,
			phone: phone.value,
			storeId:  null})
		try {
			if (res && res.data && res.data.list && res.data.list.length > 0) {
				return res.data.list[0]
			}else {
				throw {message: '未找到用户信息'}
			}
		}catch (e){
			throw e
		}
	}
	onShow(() => {
		setSelectedGoodsData()
	})
</script>

<template>
	<view>
		<Navbar title="商品寄存" :back="true" />
		<!-- <view class="yellowBg"></view> -->

		<view class="page-wrapper">
			<view class="content">
				<view class="card">
					<view class="form-group">
						<view class="label-row">会员账号</view>
<!--						<view class="select-box" @click="showUserPopup = true"  :key="selectedUser.id">
							<text v-if="selectedUser.nickName">{{ selectedUser.nickName }} - {{ selectedUser.mobile }}</text>
							<text v-else class="placeholder">用户选择</text>
							<image class="arrow" src="@/static/image/merchantPortal/Merchant/toRight.png" />
						</view>-->
						<view class="input-box">
							<label for="phone"><text style="color: #FC4848">*</text>用户手机号</label>
							<input
									id="phone"
								type="text"
								placeholder="请输入手机号"
								v-model="phone"
							/>
						</view>
						<view class="input-box">
							<label for="phone"><text style="color: #FC4848">*</text>到期时间</label>
							<input
									id="phone"
									type="text"
									:placeholder="formatDate(new Date().getTime() + 30 * 24 * 60 * 60 * 1000,true) + ' (默认30天)'"
									v-model="formData.expireTime"
							/>
						</view>
					</view>

					<view class="prod-section">
						<view class="sec-header">
							<text class="title">寄存商品</text>
							<view class="add-btn" @click="openProdSelect">新增</view>
						</view>

						<view class="selected-list">
							<view v-for="(item, index) in formData.depositDetailList" :key="index" class="prod-item">
								<image class="prod-img" :src="item.imgUri?.[0]" mode="aspectFill" />
								<view class="info">
									<text class="name">{{ item.goodsName }}</text>
									<view class="spec-wrap">
										<text v-for="specName of item.specNames" class="spec">{{ specName }}</text>
									</view>
									<text class="price">¥{{ item.originalPrice }}</text>
								</view>
								<view class="actions">
									<view class="del-btn" @click="removeProd(index)" />
									<view class="stepper">
										<view class="btn minus" @click="updateCount(index, -1)">-</view>
										<text class="num">{{ item.totalNum }}</text>
										<view class="btn plus" @click="updateCount(index, 1)">+</view>
									</view>
								</view>
							</view>
						</view>

<!--						<view class="fake-select" @click="openProdSelect">
							<text>请选择商品</text>
							<image class="arrow" src="@/static/image/merchantPortal/Merchant/toRight.png" />
						</view>-->
					</view>
				</view>
			</view>

			<view class="footer-btns">
				<view class="btn cancel" @click="goBack">取消</view>
				<view class="btn confirm" @click="handleSave">保存</view>
			</view>
		</view>

	</view>
</template>

<style lang="scss">
	page {
		background: #F5F5F5;
	}
</style>

<style lang="scss" scoped>
	$yellow: #FDF100;

	// .yellowBg {
	// 	height: 80px;
	// 	background: $yellow;
	// 	position: fixed;
	// 	width: 100%;
	// 	top: 0;
	// 	z-index: 1;
	// }
.input-box {
	width: 100%;
	height: 39px;
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 5px;
	margin-bottom: 10px;
	label{
		color: #999999;
		font-size: 14px;
	}
	input {
		flex: 1;
		height: 39px;
		border: none;
		background: #f5f5f5;
		padding-left: 13px;
		box-sizing: border-box;
		border-radius: 8px;
	}
}
	.page-wrapper {
		position: relative;
		z-index: 2;
		padding: 12px;
		padding-bottom: 80px;
	}

	.card {
		background: #FFF;
		border-radius: 8px;
		padding: 15px;

		.form-group {
			margin-bottom: 20px;

			.label-row {
				font-weight: 700;
				margin-bottom: 8px;
			}

			.select-box {
				height: 40px;
				background: #F5F5F5;
				border-radius: 4px;
				display: flex;
				align-items: center;
				justify-content: space-between;
				padding: 0 10px;

				.placeholder {
					color: #999;
				}

				.arrow {
					width: 12px;
					height: 12px;
					transform: rotate(90deg);
				}
			}
		}

		.prod-section {
			.sec-header {
				display: flex;
				justify-content: space-between;
				align-items: center;
				margin-bottom: 10px;

				.title {
					font-weight: 700;
				}

				.add-btn {
					background: $yellow;
					padding: 4px 12px;
					border-radius: 4px;
					font-size: 12px;
				}
			}

			.prod-item {
				display: flex;
				align-items: center;
				background: #fff;
				margin-bottom: 10px;
				position: relative;

				.prod-img {
					width: 60px;
					height: 60px;
					background: #eee;
					border-radius: 4px;
					margin-right: 10px;
				}

				.info {
					flex: 1;
					display: flex;
					flex-direction: column;
					height: 60px;
					justify-content: space-between;

					.name {
						font-size: 14px;
					}

					.spec-wrap {
						display: flex;
						flex-wrap: wrap;
						.spec {
							margin-right: 8px;
							font-size: 10px;
							background: #666;
							color: #fff;
							width: fit-content;
							padding: 0 4px;
							border-radius: 2px;
						}
					}

					.price {
						color: #F00;
						font-size: 12px;
					}
				}

				.actions {
					position: absolute;
					right: 0;
					top: 0;
					height: 100%;
					display: flex;
					flex-direction: column;
					justify-content: space-between;
					align-items: flex-end;

					.del-btn {
						width: 16px;
						height: 16px;
						background: url('https://img.js.design/assets/img/68ea2748c3a1ea0264725e8d.png#3d5393651c1828cbe3713b462d3da930') center/contain no-repeat;
					}

					.stepper {
						display: flex;
						align-items: center;

						.btn {
							width: 20px;
							height: 20px;
							display: flex;
							align-items: center;
							justify-content: center;
							border-radius: 50%;
							font-size: 16px;
						}

						.minus {
							background: #eee;
						}

						.plus {
							background: $yellow;
						}

						.num {
							margin: 0 8px;
							font-size: 14px;
						}
					}
				}
			}

			.fake-select {
				height: 40px;
				background: #F5F5F5;
				display: flex;
				align-items: center;
				justify-content: space-between;
				padding: 0 10px;
				color: #999;
				border-radius: 4px;

				.arrow {
					width: 12px;
					height: 12px;
					transform: rotate(90deg);
				}
			}
		}
	}

	.footer-btns {
		position: fixed;
		bottom: 0;
		left: 0;
		width: 100%;
		background: #fff;
		padding: 10px 20px;
		box-sizing: border-box;
		display: flex;
		justify-content: space-between;
		z-index: 10;
		padding-bottom: calc(10px + env(safe-area-inset-bottom));

		.btn {
			width: 48%;
			height: 44px;
			line-height: 44px;
			text-align: center;
			border-radius: 8px;
			font-size: 16px;

			&.cancel {
				background: #E0E0E0;
				color: #666;
			}

			&.confirm {
				background: $yellow;
				color: #333;
			}
		}
	}
</style>