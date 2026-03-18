<script setup lang="ts">
import { onHide, onLoad, onShow } from '@dcloudio/uni-app'
import { ref, computed, watch, type Ref, type UnwrapRef, } from 'vue'
import { getRoomOrderDetails } from '@/api/home/order'
import { getStoreInfo } from '@/api/store'
import KongTiaoKongZhiPop from '@/components/look-pop/kong-tiao-kong-zhi-pop/kong-tiao-kong-zhi-pop.vue'
import IconTextImageChangDi from '@/static/image/order/changDi.png'
import IconTextImageKongTiao from '@/static/image/order/kongt.png'
import IconTextImageTuiKuan from '@/static/image/order/tuiK.png'
import IconTextImageXuFei from '@/static/image/order/xuF.png'
import { TimeUtils } from "@/utils/TimeUtils";
import type OrderModel from "@/model/OrderModel";
import { getPackageDetails } from "@/api/home/package";
import type { TaoCanGoodsInfoModel, TaoCanGoodsModel, TaoCanModel } from "@/model/TaoCanModel";

import { openCloseDoor, openClosePower, refundOrder, startOrder } from "@/api/pay";
import { openStore } from "@/api/room";
import { controlKT } from "@/api/device";
import {ImageInfo} from "@/utils/ImageInfo";

/** 倒计时hook，用于订单支付倒计时 */
const countdown = useCountdown(0) // 初始传0，等数据加载后更新
/** 订单详情数据 */
const info = ref<OrderModel>({})
/** 门店信息 */
const storeInfo = ref<any>({})
/** 空调控制弹窗显示状态 */
const showKongTiao = ref(false)
/** 弹窗引用 */
const selectPopup = ref<any>(null)
/** 底部功能菜单列表 */
const menuList: { src: string, name: '空调控制' | '更换场地' | '订单续订' | '订单退款' }[] = [
	{ src: IconTextImageKongTiao, name: '空调控制' },
	{ src: IconTextImageChangDi, name: '更换场地' },
	{ src: IconTextImageXuFei, name: '订单续订' },
	{ src: IconTextImageTuiKuan, name: '订单退款' }
]
/** 图片加载错误标志 */
const isImageError = ref(false)
/** 折叠面板当前展开项 */
const collapse_vale = ref(0)
/** 商品选择类型：2-自选商品，1-套餐商品 */
const selfSelected = ref<1 | 2>(2)
/** 套餐ID */
const packageId = ref<number>(0)
/** 是否为自选商品的计算属性 */
const isSelfSelected = computed(() => selfSelected.value === 2)
/** 商品选择弹窗显示类名控制 */
const selfSelectedClass = ref('hide')
/** 商品列表*/
const goodsList = ref<{ [key: number]: TaoCanGoodsInfoModel[] }>({ 1: [], 2: [] })
/**自选信息*/
const selfSelectedGoods = ref<TaoCanGoodsModel[]>([])
/**选择的商品*/
const selectGood = ref<TaoCanGoodsInfoModel>({})

/**
 * 切换商品选择弹窗显示状态
 * 同时加载套餐详情
 */
function selfSelectedPopup() {
	selfSelectedClass.value = selfSelectedClass.value === 'show' ? 'hide' : 'show'
	if (selfSelectedClass.value === 'show') {
		fetchPackage(packageId.value)
	}
}

/**
 * 关闭空调控制弹窗
 */
function closeKongTiao() {
	showKongTiao.value = false
}

/**
 * 点击空调控制按钮
 * @param index 菜单索引
 */
function clickKongTiao(index: number) {
	if (index === 0) {
		showKongTiao.value = true
	}
	if (index === 2) {
		uni.navigateTo({ url: '/pages/home/store/xufei/PageXuFei?roomId=' + info.value.roomId + '&orderNo=' + info.value.orderNo })
	}
	if (index === 3) {
		// 退款
		// 判断是否超过 5 分钟
		if ((Number(info.value.createTime) + 5 * 60 * 100) < new Date().getTime()) {
			uni.showModal({
				title: '提示',
				content: '订单已超过5分钟，请联系管理员',
				success: function (res) {
					if (res.confirm) {
						phonePopupType.value = 2
						phonePopup?.value?.open()
					}
				}
			})
			return
		}
		uni.showModal({
			title: '确定要取消订单吗？',
			content: '',
			editable: true,
			confirmText: '取消订单',
			cancelText: '取消',
			placeholderText: '',
			success: function (res) {
				if (res.confirm) {
					uni.showLoading({ title: '取消中...' })
					refundOrder({
						refundReason: "",
						orderNo: info.value.orderNo || '',
						remark: res.content || '',
						imgUri: [],
						orderType: selfSelected.value,
						refundAmount: info.value.totalAmount || 0,
					}).then(res => {
						if (res.code === 200) {
							uni.showToast({
								title: '取消成功',
								icon: 'success',
								duration: 2000
							})
							uni.navigateBack()
						} else if (res.code === 400) {
							uni.showToast({
								title: '取消失败',
								icon: 'error',
								duration: 2000
							})
						}
					}).catch(err => {
						uni.showToast({
							title: '取消失败',
							icon: 'error',
							duration: 2000
						})
						console.log('取消订单失败', err)
					}).finally(() => {
						uni.hideLoading()
					})
				}
			}
		})
	}
}

/**
 * 倒计时自定义Hook
 * @param initialExpireTime 初始过期时间戳（秒或毫秒）
 * @returns 倒计时相关状态和方法
 */
function useCountdown(initialExpireTime: number) {
	/** 剩余秒数 */
	const seconds = ref<number>(0)
	/** 是否正在倒计时 */
	const isCounting = ref<boolean>(false)
	/** 当前过期时间 */
	const currentExpireTime = ref<number>(initialExpireTime)
	/** 定时器ID */
	let timer: number | null = null

	/**
	 * 将过期时间统一转换为毫秒
	 * @param time 时间戳（秒或毫秒）
	 * @returns 毫秒时间戳
	 */
	const getExpireTimestamp = (time: number): number => {
		return time < 1e10 ? time * 1000 : time
	}

	/**
	 * 计算剩余秒数
	 * @returns 剩余秒数
	 */
	const calculateRemaining = (): number => {
		if (!currentExpireTime.value) return 0

		const now = Date.now()
		const expireMs = getExpireTimestamp(currentExpireTime.value)
		const remainingMs = expireMs - now

		if (remainingMs <= 0) {
			return 0
		}

		return Math.ceil(remainingMs / 1000)
	}

	/** 格式化显示时间（mm:ss格式） */
	const formattedTime = computed(() => {
		const totalSeconds = seconds.value
		const minutes = Math.floor(totalSeconds / 60)
		const remainingSeconds = totalSeconds % 60
		const pad = (num: number) => String(num).padStart(2, '0')
		return `${pad(minutes)}:${pad(remainingSeconds)}`
	})

	/** 格式化中文显示时间（X分X秒格式） */
	const formattedChinese = computed(() => {
		const totalSeconds = seconds.value
		const minutes = Math.floor(totalSeconds / 60)
		const remainingSeconds = totalSeconds % 60
		if (minutes === 0) {
			return `${remainingSeconds}秒`
		}
		return `${minutes}分${remainingSeconds}秒`
	})

	/**
	 * 停止倒计时
	 */
	const stop = () => {
		if (timer) {
			clearInterval(timer)
			timer = null
		}
		isCounting.value = false
	}

	/**
	 * 启动倒计时
	 */
	const start = () => {
		stop()

		const initialSeconds = calculateRemaining()
		seconds.value = initialSeconds

		if (initialSeconds <= 0) {
			isCounting.value = false
			return
		}

		isCounting.value = true

		timer = setInterval(() => {
			const remaining = calculateRemaining()
			seconds.value = remaining

			if (remaining <= 0) {
				stop()
			}
		}, 1000) as unknown as number
	}

	/**
	 * 重启倒计时
	 * @param newExpireTime 新的过期时间
	 */
	const restart = (newExpireTime: number) => {
		currentExpireTime.value = newExpireTime
		start()
	}

	/** 监听过期时间变化，自动启动倒计时 */
	watch(() => currentExpireTime.value, (newVal) => {
		if (newVal && newVal > 0) {
			start()
		}
	})

	/** 组件卸载时清理定时器 */
	onHide(() => {
		stop()
	})

	return {
		seconds,
		isCounting,
		formattedTime,
		formattedChinese,
		stop,
		start,
		restart
	}
}
const id = ref();
/**
 * 获取订单详情和门店信息
 * @param options 页面参数，包含订单ID
 */
async function fetchData(options?: any) {
	if (options?.id) {
		if (!id.value) {
			id.value = options.id
		}
		try {
			uni.showLoading({ title: '加载中' })
			const res = await getRoomOrderDetails(options.id)
			info.value = res.data
			packageId.value = res.data.packageId
			// 数据加载完成后，设置过期时间
			if (info.value.expireTime) {
				countdown.restart(Number(info.value.expireTime))
			}
			const res1 = await getStoreInfo(info.value.storeId!)
			storeInfo.value = res1.data

		} catch (e: any) {
			console.log(e)
			uni.showToast({ title: e.msg || '请求失败', icon: 'none' })
		} finally {
			uni.hideLoading()
		}
	}
}

// 弹窗ref
const phonePopup = ref()
const phonePopupType = ref<1 | 2>(1)

/**
 * 返回上一页
 */
function handleBack() {
	uni.navigateBack()
}

/**
 * 拨打电话
 */
function handleTele() {
	uni.makePhoneCall({
		phoneNumber: storeInfo.value.phone,
		success: function () {
			// 拨打成功
		},
		fail: function () {
			uni.showToast({ title: '拨打失败', icon: 'none' })
		}
	})
}

/**
 * 打开地图导航
 */
function handleAddress(type: 1 | 2) {
	phonePopupType.value = type
	phonePopup?.value.open()
}

/**
 * 图片加载错误处理
 */
function handleImageError() {
	isImageError.value = true
}

/**
 * 打开明细弹窗
 */
function selectPopupOpen() {
	selectPopup.value?.open()
}

/**
 * 查询套餐详情
 * @param packageId 套餐ID
 */
function fetchPackage(packageId: number) {
	if (packageId) {
		uni.showLoading({ title: '查询中...', icon: 'loading' })
		getPackageDetails(packageId).then(res => {
			console.log({
				商品套餐: res.data
			})
			const data = res.data;
			if (data && data.detailVOS && data.detailVOS.length > 0) {
				data.detailVOS.forEach((item: TaoCanGoodsModel) => {
					if (item.chooseType === 2) {
						selfSelectedGoods.value.push(item)
					}
					item.goodsList?.forEach((good: TaoCanGoodsInfoModel) => {
						good.specNames = good.specNames?.map(item => {
							try {
								const parsed = JSON.parse(item)
								return parsed !== undefined ? parsed : item
							} catch {
								return item
							}
						}).filter(Boolean)
						if (item.chooseType === 1) {
							goodsList.value[1].push(good)
						} else {
							goodsList.value[2].push(good)
						}
					})
				})
			}
			console.log({
				商品列表: goodsList.value
			})
		}).finally(() => {
			uni.hideLoading()
		})
	}
	if (typeof packageId === 'undefined') {
		uni.showToast({ title: '参数错误', icon: 'none' });
		selfSelectedPopup()
	}
}

/**
 * 功能按钮
 * */
function handleNavigation(type: number) {
	switch (type) {
		case 0:
			// 打开地图
			uni.openLocation({
				latitude: storeInfo.value.latitude,
				longitude: storeInfo.value.longitude,
				name: storeInfo.value.name,
				address: storeInfo.value.address,
				fail: function (e) {
					uni.showToast({ title: '地图打开失败', icon: 'none' })
					console.log('地图打开失败', e)
				}
			})
			break
		case 1:
			// TODO 新窗口显示图片
			break
		case 2:
			// 拨打电话
			handleTele()
			break
		case 3:
			// 复制
			if (info.value.mobile) {
				uni.setClipboardData({
					data: info.value.mobile,
					showToast: true,
					success: () => uni.showToast({ title: '复制成功', icon: 'none' })
				})
			} else {
				uni.showToast({ title: '手机号不存在', icon: 'none' })
			}
			break
	}
}

//
function getStatus(str?: '空调控制' | '更换场地' | '订单续订' | '订单退款' | '门店大门' | '商品点单' | '通电开门', isAdminShow?: boolean = false): boolean {
	const s: number = info.value.orderStatus ? info.value.orderStatus : 0
	if (str) {
		if (str === '空调控制' || str === '订单续订') {
			return (s === 2 || s === 3)
		}
		if (str === '更换场地') return isAdminShow
		if (str === '订单退款') {
			const timeout = Number(info.value.createTime) + 5 * 60 * 1000
			return timeout > Date.now() && (s === 2 || s === 3)
		}
		if (str === '门店大门') {
			const timeout = Number(info.value.createTime) + 10 * 60 * 1000
			return (s === 2 || s === 3) || (s === 4 && timeout > Date.now())
		}
		if (str === '商品点单') {
			return s === 3
		}
	}
	return s === 2 || s === 3
}

function handleGoodsOrder() {
	uni.navigateTo({ url: '/pages/order/goods/PageGoodsOrder?roomId=' + info.value.roomId + '&orderNo='+info.value.orderNo })
}

async function handleDoor() {
	if (info.value && !info.value.storeId) {
		uni.showToast({ title: '门店信息错误', icon: 'none' })
		return
	}
	try {
		const res = await openStore(Number(info.value.storeId))
		if (res.code === 0) {
			uni.showToast({ title: '开门成功', icon: 'none' })
		}
	} catch (err) {
		uni.showToast({ title: '门店门禁失败', icon: 'none' })
	}
}
async function handleTongDianDoor() {
	// TODO 通电开门
	// 开始订单
	uni.showLoading({ title: '通电中...', icon: 'loading' })

	try {
		// 并行执行开门和开电源，提高效率
		await Promise.all([
			openCloseDoor(info.value.storeId!, info.value.roomId!, true).catch(e => {
				console.log('开门错误', e)
				throw new Error('开门失败')
			}),
			openClosePower(info.value.storeId!, info.value.roomId!, true).catch(e => {
				console.log('打开电源失败', e)
				throw new Error('打开电源失败')
			})
		])

		// 控制空调
		await controlKT('0', info.value.storeId!, info.value.roomId!).catch(e => {
			console.log('空调控制错误', e)
			throw new Error('空调控制失败')
		})

		// 开始订单
		const res = await startOrder(info.value.id!).catch(e => {
			console.log('订单开始失败', e)
			throw new Error('订单开始失败')
		})

		if (res.code === 0) {
			uni.hideLoading()
			uni.showToast({ title: '通电成功', icon: 'success' })
			await fetchData({id:id.value})
		} else {
			throw new Error(res.msg || '订单开始失败')
		}
	} catch (error: any) {
		uni.hideLoading()
		uni.showToast({
			title: error.message || '操作失败',
			icon: 'error'
		})
		console.error('开始订单流程失败:', error)
	}
}

/** 页面加载时获取数据 */
onLoad(fetchData)
</script>

<template>
	<view class="body">
		<kong-tiao-kong-zhi-pop v-if="showKongTiao" @on-dismiss="closeKongTiao" />

		<uni-nav-bar title="订单详情" fixed @click-left="handleBack" status-bar left-icon="left" backgroundColor="#fdf100"
			:border="false" />
		<view class="reservation-time">
			<view class="start">
				<view class="hour">{{ TimeUtils.formatTimestampToYearMonthDayHour(Number(info.startTime)).hour }}</view>
				<view class="date">{{ TimeUtils.formatTimestampToYearMonthDayHour(Number(info.startTime)).year }}</view>
			</view>
			<view class="interval">
				<text>共{{ info.hours || 0 }}小时</text>
				<view class="line"></view>
			</view>
			<view class="end">
				<view class="hour">{{ TimeUtils.formatTimestampToYearMonthDayHour(Number(info.endTime)).hour }}</view>
				<view class="date">{{ TimeUtils.formatTimestampToYearMonthDayHour(Number(info.endTime)).year }}</view>
			</view>
		</view>
		<view class="bg"></view>
		<view class="container">
			<view class="goods-info">
				<view class="info">
					<image :src="info.bannerUri" mode="aspectFill" @error="handleImageError" v-if="isImageError"></image>
					<view v-else class="image">暂无图片</view>
					<view class="name">
						<view>
							<view class="tag-box" style="margin-right: 5px">
								<text class="tag">{{ info.roomType }}</text>
							</view>
							<text>{{ info.roomName || '--' }}</text>
						</view>

						<button open-type="share" class="share">
							<image :src="ImageInfo.icon_share" mode="aspectFill"></image>
							分享
						</button>
					</view>
				</view>
				<view class="address-info">
					<view class="store-name">
						<view class="store-info">
							<text class="tag">门店</text>
							<text class="name">{{ storeInfo.name }}</text>
						</view>
						<view class="navigation">{{ storeInfo.address }}</view>
					</view>
					<view style="width: 1px;height: 44px;background: #ccc;margin: 0 13px"></view>
					<view class="navigation-controller">
						<view class="address-telephone" @click="handleAddress(1)">
							<image :src="ImageInfo.daohang" mode="aspectFill"></image>
						</view>
						<button class="address-telephone" @click="handleAddress(2)">
							<image :src="ImageInfo.IconPhoneTextImage" mode="aspectFill"></image>
						</button>
					</view>
				</view>
			</view>
			<view class="select-goods-box"
				v-if="(info.goodsVOS && info.goodsVOS.length > 0 || info.type === 1) && info.isChoose !== 1 && packageId"
				@click="selfSelectedPopup">
				<text>请选择您的套餐</text>
				<button>选择</button>
			</view>
			<view class="goods-detail" v-if="info.goodsVOS && info.goodsVOS.length > 0">
				<uni-collapse :accordion="true" v-model="collapse_vale">
					<uni-collapse-item :title="'消费商品 *' + info.goodsVOS?.length || 0" :open="true" :border="false"
						titleBorder="none">
						<view class="detail">
							<view v-for="item in info.goodsVOS" :key="item.id">
								<view class="name">{{ item.goodsName }}</view>
								<view class="unit">{{ item!.specName![0] }} × {{ item.num }}瓶
								</view>
								<view class="price">{{ item.price }}元</view>
							</view>
						</view>
					</uni-collapse-item>
				</uni-collapse>
				<view class="goods-price">
					<view class="item">
						<view class="label">预约时长</view>
						<view class="value">{{ info.hours }}</view>
					</view>
					<view class="item">
						<view class="label">订单编号</view>
						<view class="value">{{ info.orderNo }}</view>
					</view>
					<view class="item">
						<view class="label">订单金额</view>
						<view class="value price">{{ info.totalAmount }}元</view>
						<button @click="selectPopupOpen">明细
							<uni-icons type="down" size="12"></uni-icons>
						</button>
					</view>
				</view>
			</view>
			<view class="equipment-controller">
				<view class="door-controller">
					<button class="one" :class="[getStatus('门店大门') ? 'yellow' : 'hide']"
						@click="() => { getStatus('门店大门') ? handleDoor() : '' }">
						<image :src="ImageInfo.icon_door" mode="aspectFit"></image>
						<view>门店大门</view>
					</button>
					<button class="two" :class="[getStatus('商品点单') ? 'yellow' : 'hide']"
						@click="() => { getStatus('商品点单') ? handleGoodsOrder() : '' }">
						<view class="image"></view>
						<view>商品点单</view>
					</button>
					<button class="three" :class="[getStatus() ? 'black' : 'hide']"
						@click="() => { getStatus() ? handleTongDianDoor() : '' }">
						<image :src="ImageInfo.icon_dian" mode="aspectFit"></image>
						<view>通电开门</view>
					</button>
				</view>
				<view class="container-others">
					<view v-for="(img, index) in menuList" :key="index" class="item"
						@click="() => getStatus(img.name) || img.name === '订单退款' ? clickKongTiao(index) : ''">
						<view class="i-b" :class="[getStatus(img.name) ? 'show' : 'hide']">
							<image :src="img.src" mode="aspectFit"></image>
						</view>
						<view>{{ img.name }}</view>
					</view>
				</view>
				<button class="pay" v-if="info.payStatus === 0">去支付
					<text v-if="countdown.isCounting.value">（剩余{{ countdown.seconds.value }}秒）</text>
					<text v-else>(已过期)</text>
				</button>
				<button class="cancel">取消</button>
			</view>
		</view>
		<uni-popup type="center" ref="selectPopup">
			<view class="select-good">
				<image src="/static/image/my/ktv.png" mode="aspectFit"></image>
				<image class="img" :src="ImageInfo.icon_notice_logo" mode="aspectFit"></image>
				<view class="body-select">
					<view class="h1">套餐选择
						<view class="after"></view>
					</view>
					<view style="margin-top: 16px" class="details-good">
						<view class="table">
							<view class="tr">
								<view class="td">团购兑换</view>
								<view class="td">{{ info.hours }}小时</view>
								<view class="td color">￥{{ info.totalAmount }}</view>
							</view>
							<view class="tr">
								<view class="td">套餐续时</view>
								<view class="td">xxxx小时</view>
								<view class="td color">￥xxx</view>
							</view>
							<view class="tr" v-for="good in info.details" :key="good.id">
								<view class="td">套餐购买</view>
								<view class="td">{{ good.name }}</view>
								<view class="td color">￥{{ good.price }}</view>
							</view>
							<view class="tr">
								<!--								合并单元格 -->
								<view class="td color right">总计：￥{{ info.totalAmount }}</view>
							</view>
						</view>
					</view>
				</view>
			</view>
		</uni-popup>
		<!--		选择商品-->
		<view class="select-goods-box-popup" :class="[selfSelectedClass]">
			<view class="header">
				<text>{{ isSelfSelected ? '自选商品' : '套餐商品' }}</text>
				<button @click="selfSelectedPopup()" class="cancel">×</button>
			</view>
			<view class="card ">
				<view class="button-goods-type tabs">
					<button class="tab" :class="{ active: isSelfSelected }" @click="selfSelected = 2">自选商品
						<text style="font-size: 10px">（两组商品任选一组）</text>
					</button>
					<button class="tab" :class="{ active: !isSelfSelected }" @click="selfSelected = 1">套餐商品</button>
				</view>
				<view class="goods" v-if="selfSelected === 1">
					<view class="goods-item" v-for="good in goodsList[1]" :key="good.id"
						style="background-color: #F2F2F2;border-radius: 6px;padding: 16px 6px;margin-bottom: 16px">
						<view v-for="spec in good.specNames"
							style="display: flex; justify-content: space-between;align-items: center;font-size: 10px;margin: 3px 0;color: rgba(0,0,0,0.7)">
							<view>{{ good.goodsName }} ({{ spec }}/{{}}) * {{ good.num }}</view>
							<view>{{ good.goodsPrice }}元</view>
						</view>
					</view>
				</view>
				<view class="goods" v-else>
					<radio-group>
						<view v-for="(good, index) in selfSelectedGoods" :key="good.id"
							style="background-color: #f2f2f2;border-radius: 6px;padding: 16px 6px;margin-bottom: 16px">
							<view style="display: flex;align-items: center;justify-content: space-between;">
								<view>第{{ index + 1 }}组商品（任选{{ good.optionalNum }}件，可重复选择）</view>
								<radio :disabled="good.id === selectGood.id"></radio>
							</view>
							<view class="item" v-for="item in goodsList[1]" :key="item.id"
								style="background: white;border-radius: 6px;padding: 8px;margin: 8px 0;">
								<view style="font-size: 10px;color: #CCCCCC">{{ item.goodsName }} * {{ item.num }}</view>
								<view style="margin-top: 3px;display: flex;align-items: center;gap: 5px">
									<text v-for="spit in item.specifications" :key="spit.id"
										style="padding: 2px 12px;font-size:8px;box-sizing: border-box;background-color: yellow;border-radius: 20px">
										{{ spit.name }}
									</text>
								</view>
							</view>
						</view>

					</radio-group>
				</view>
				<button class="exchange">确认兑换</button>
			</view>
		</view>
		<!--		拨打电话|查看位置-->
		<uni-popup type="center" ref="phonePopup">
			<view class="phone-box" v-if="phonePopupType === 1">
				<view class="h1">导航到店</view>
				<view class="h2">可选择您所需要的服务</view>
				<view class="button-group">
					<button @click="handleNavigation(0)">
						<view class="image-box">
							<image src="/static/image/feiji.png" mode="aspectFit"></image>
						</view>
						<text>地图导航</text>
					</button>
					<button @click="handleNavigation(1)">
						<view class="image-box">
							<image src="/static/image/daoh.png" mode="aspectFit"></image>
						</view>
						<text>位置指引</text>
					</button>
				</view>
			</view>
			<view class="phone-box" v-else>
				<view class="h1">联系客服</view>
				<view class="h2">可选择您所需要的服务</view>
				<view class="button-group">
					<button @click="handleNavigation(2)">
						<view class="image-box">
							<image src="/static/image/dianh.png" mode="aspectFit"></image>
						</view>
						<text>{{ info.mobile || '--' }}</text>
					</button>
					<button @click="handleNavigation(3)">
						<view class="image-box">
							<image src="/static/image/weix.png" mode="aspectFit"></image>
						</view>
						<text>{{ info.mobile || '--' }}</text>
					</button>
				</view>
			</view>
		</uni-popup>
	</view>

</template>

<style scoped lang="scss">
button {
	all: unset;
}

button:after {
	all: unset;
}

/*#ifdef MP-WEIXIN */
wx-button {
	all: unset;
}

wx-button:after {
	all: unset;
}

/* #endif */
.body {
	width: 100vw;
	height: 100vh;
	background: #F5F5F5;

	.reservation-time {
		width: 100%;
		display: flex;
		justify-content: space-between;
		align-items: center;
		height: 66px;
		padding: 8px 28px;
		box-sizing: border-box;
		background-color: #fdf100;
		color: #000000;
		text-align: center;

		.interval {
			width: 30%;
			text-align: center;

			text {
				font-size: 18px;
			}

			.line {
				width: 100%;
				border-bottom: 5px dashed #333333;
			}
		}

		.start,
		.end {
			height: 50px;
			display: flex;
			flex-direction: column;
			justify-content: space-between;
			align-items: center;

			.hour {
				font-size: 24px;
				font-weight: bold;
			}

			.date {
				font-size: 14px;
			}
		}
	}

	.bg {
		width: 100%;
		height: 66px;
		background-color: #fdf100;
	}

	.container {
		width: 100%;
		height: calc(100vh - 66px - 66px - 44px);
		margin-top: -66px;
		padding: 0 6px;
		box-sizing: border-box;
		position: relative;
		background-color: transparent;

		.goods-info {
			width: 100%;
			height: auto;
			background-color: white;
			border-radius: 8px;
			padding: 10px 11px;
			margin-bottom: 18px;
			box-sizing: border-box;

			.info {
				flex: 1;
				display: flex;
				align-items: center;
				gap: 5px;
				margin-bottom: 18px;

				.image,
				image {
					align-self: start;
					width: 98px;
					height: 98px;
				}

				.image {
					font-size: 12px;
					background: #f5f5f5;
					display: flex;
					justify-content: center;
					align-items: center;
					color: #333333;
				}

				.name {
					flex: 1;
					height: 98px;
					display: flex;
					flex-direction: column;
					align-self: start;

					view {
						display: flex;
						align-items: center;

						.tag-box>.tag {
							font-size: 12px;
							border-radius: 4px;
							padding: 2px 8px;
							background: #000;
							color: white;
						}
					}

					.share {
						margin-top: auto;
						width: 115px;
						height: 29px;
						font-size: 12px;
						border-radius: 21px;
						border: 1px solid rgb(0, 0, 0);
						display: flex;
						justify-content: center;
						align-items: center;

						image {
							margin-top: auto;
							margin-bottom: auto;
							margin-right: 5px;
							width: 18px;
							height: 18px;
						}
					}
				}

			}

			.address-info {
				width: 100%;
				display: flex;
				justify-content: space-around;
				align-items: center;

				.store-name {
					width: 100%;

					.store-info {
						width: auto;
						display: flex;
						align-items: center;
						gap: 5px;

						.tag {
							font-size: 12px;
							padding: 2px 3px;
							border-radius: 4px;
							background: rgb(255, 235, 59);
						}

						.name {
							font-size: 16px;
							font-weight: bold;
						}
					}

					.navigation {
						font-size: 10px;
					}
				}

				.navigation-controller {
					display: flex;
					gap: 10px;
					align-items: center;
					justify-content: space-between;

					.address-telephone {
						width: 25px;
						height: 41px;
						text-align: center;
						font-size: 10px;

						image {
							width: 25px;
							height: 41px;
						}
					}
				}
			}
		}

		.select-goods-box {
			margin: 13px 6px;
			background: black;
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding: 12px;
			box-sizing: border-box;
			color: #fff;

			button {
				width: 74px;
				height: 30px;
				display: flex;
				align-items: center;
				justify-content: center;
				background: yellow;
				border-radius: 30px;
				color: black;
				font-size: 16px;
			}
		}

		.goods-detail {
			margin-top: 11px;
			background: white;

			:deep(.uni-collapse-item__title-text) {
				font-size: 14px;
				font-weight: 500;
			}

			.detail {
				display: flex;
				flex-direction: column;
				margin: 0 6px;
				padding: 0 8px;
				background: rgba(245, 245, 245, 1);
				border-radius: 4px;

				view {
					display: flex;
					justify-content: space-between;
					align-items: center;
					margin: 6px 0;
					color: rgba(128, 128, 128, 1);
				}
			}

			.goods-price {
				margin-top: 11px;
				padding: 12px 9px;
				margin-bottom: 11px;
				box-sizing: border-box;
				border-top: 1px solid rgba(128, 128, 128, 1);

				.item {
					display: flex;
					justify-content: space-between;
					align-items: center;
					margin: 5px 0;

					.label {
						font-size: 14px;
					}

					.value {
						font-size: 14px;
						font-weight: 500;
					}

					.price {
						margin-left: auto;
						margin-right: 5px;
						color: rgba(242, 48, 48, 1);
					}

					button {
						width: 42px;
						height: 20px;
						opacity: 1;
						font-size: 12px;
						display: flex;
						justify-content: center;
						align-items: center;
						border-radius: 4px;
						border: 1px solid rgba(0, 0, 0, 1);

					}
				}
			}
		}

		.equipment-controller {
			width: 100%;
			padding: 15px 17px;
			box-sizing: border-box;
			background: white;
			border-radius: 8px;

			.door-controller {
				display: grid;
				min-height: 46px;
				grid-template-columns: 1fr 1fr;
				grid-template-rows: auto auto;
				grid-template-areas:
					"left right"
					"left-bottom right";
				gap: 11px;

				button {
					min-height: 46px;
					display: flex;
					align-items: center;
					justify-content: center;
					gap: 5px;
					border-radius: 10px;
					font-size: 20px;

					image,
					.image {
						width: 21px;
						height: 21px;
					}

					.image {
						mask-size: 21px 21px;
						mask-repeat: no-repeat;
						mask-position: center center;
						background-color: #000000;
						mask-image: url("/static/image/edit.png");
					}

					&.yellow {
						background: yellow;
						color: black;
					}

					&.black {
						background: black;
						color: yellow;
					}

					&.hide {
						background: #d5d5d5;
					}

					&.one {
						grid-area: left;
					}

					&.two {
						grid-area: left-bottom;
					}

					&.three {
						grid-area: right;
						grid-row: span 2;
						flex: 1;
						flex-direction: column;
					}
				}
			}

			.container-others {
				display: grid;
				grid-template-columns: repeat(4, 48px);
				justify-content: space-around;
				gap: 11px;
				margin-bottom: 10px;
				margin-top: 21px;

				.item {
					width: 48px;
					height: 68px;
					font-size: 12px;
					display: flex;
					flex-direction: column;
					align-items: center;
					justify-content: space-between;

					.i-b {
						width: 44px;
						height: 44px;
						display: flex;
						align-items: center;
						justify-content: center;
						border-radius: 50%;

						&.hide {
							background: #d5d5d5 !important;
						}

						&.show {
							background: #ffeb3b !important;
						}

						image {
							width: 21px;
							height: 21px;
						}

					}
				}

			}

			.pay,
			.cancel {
				width: 100%;
				height: 40px;
				display: flex;
				justify-content: center;
				align-items: center;
				font-size: 16px;
				font-weight: bold;
				border-radius: 8px;
			}

			.pay {
				background: yellow;
				margin-top: 10px;
				margin-bottom: 11px;

				text {
					font-size: 10px;
					font-weight: normal;
				}
			}

			.cancel {
				background: #d5d5d5;
			}
		}

	}
}

.select-good {
	position: relative;
	height: 320px;
	width: 355px;
	padding: 22px 20px;
	box-sizing: border-box;
	border-radius: 42px;
	background: linear-gradient(139.71deg, rgba(255, 237, 237, 1) 0%, rgba(239, 255, 204, 1) 52.22%, rgba(249, 255, 181, 1) 100%);
	box-shadow: 0px 0px 20px rgba(255, 255, 255, 0.27), inset 0px 5px 5px rgba(255, 255, 255, 0.53);

	image {
		position: relative;
		left: 50%;
		top: -17%;
		transform: translate(-50%, -25%) scale(1.5);
		width: 80px;
		height: 36px;
		z-index: 10;
	}

	.img {
		position: relative;
		left: 112px;
		top: -35px;
		width: 141px;
		height: 64px;
		z-index: 10;
		transform: scale(1) rotate(-7deg);
	}

	.body-select {
		position: relative;
		top: -23%;
		width: 316px;
		height: 256px;
		padding: 17px 8px;
		box-sizing: border-box;
		border-radius: 8px;
		background: white;

		.h1 {
			font-size: 24px;
			font-weight: bold;
			position: relative;
			z-index: 1;
			color: #383838;

			.after {
				content: "";
				position: absolute;
				left: 1px;
				top: 20px;
				width: 92px;
				height: 12px;
				opacity: 1;
				border-radius: 20px;
				background: linear-gradient(93.18deg, rgba(255, 210, 218, 0) 0%, rgba(252, 240, 129, 1) 50%, rgba(255, 235, 59, 1) 100%);
				display: flex;
				z-index: -1;
			}
		}

		.details-good {
			width: 100%;

			.table {
				width: 100%;
				max-height: 200px;
				overflow-y: auto;
				font-size: 14px;

				.tr {
					display: flex;
					align-items: center;
					width: 100%;
					padding: 8px 0;

					&:last-child {
						border-bottom: none;
					}

					.td {
						flex: 1;
						text-align: center;
						font-size: 14px;
						color: #333;

						&:first-child {
							flex: 2;
							text-align: left;
						}

						&:nth-child(2) {
							flex: 3;
							text-align: left;
						}

						&.color {
							color: #FF8D1A;
						}

						&.right {
							text-align: right;
						}
					}
				}
			}
		}
	}

}

.select-goods-box-popup {
	position: fixed;
	bottom: 0;
	height: 0;
	width: 100%;
	border-radius: 10px 10px 0 0;
	padding: 0 6px;
	box-sizing: border-box;
	background: linear-gradient(to top, rgba(245, 245, 245, 1) 60%, rgba(255, 241, 0, 1) 100%);

	.header {
		width: 100%;
		height: 50px;
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0 10px;
		margin: 18px 0;
		box-sizing: border-box;
		font-size: 24px;
		font-weight: bold;
	}

	.card {
		position: relative;
		width: 100%;
		height: calc(100% - 50px - 18px * 2);
		overflow-y: auto;
		border-radius: 10px;
		padding: 13px 11px;
		box-sizing: border-box;
		background-color: #ffffff;

		.tabs {
			display: flex;
			margin-bottom: 10px;
			height: 36px;
			border-radius: 36px;
			border: 1px solid #FDF100;

			.tab {
				width: 50%;
				height: inherit;
				flex: 1;
				text-align: center;
				background-color: #FFFDF0;
				border-radius: 36px;
				line-height: 36px;
				font-size: 12px;

				&.active {
					background-color: #FDF100;
				}
			}
		}
	}

	&.show {
		transition: height 0.3s ease-in-out;
		height: 60vh;
	}

	&.hide {
		transition: height 0.3s ease-in-out;
		height: 0;
	}

	.exchange {
		position: absolute;
		bottom: 20px;
		left: 50%;
		transform: translate(-50%, 0);
		margin: 0 auto;
		display: block;
		width: 300px;
		height: 40px;
		background: rgba(253, 241, 0, 1);
		border-radius: 8px;
		line-height: 2.5;
		text-align: center;
	}
}

.phone-box {
	width: 80vw;
	height: 300px;
	border-radius: 20px;
	background: linear-gradient(180deg, rgba(255, 241, 0, 1) 0%, rgba(255, 255, 255, 1) 100%, rgba(255, 255, 255, 1) 100%);
	box-shadow: 0px 0px 20px rgba(255, 255, 255, 0.27), inset 0px 5px 5px rgba(255, 255, 255, 0.53);
	display: flex;
	flex-direction: column;
	justify-content: start;
	align-items: center;
	padding: 10px 0 0 0;

	.h1 {
		font-size: 24px;
		color: rgba(26, 66, 63, 1);
	}

	.h2 {
		font-size: 20px;
		color: rgba(131, 164, 162, 1);
		margin: 4px 0 40px 0;
	}

	.button-group {
		width: 238px;
		opacity: 1;

		button {
			display: flex;
			align-items: center;
			justify-content: center;
			width: 100%;
			height: 54px;
			border-radius: 50px;
			background: rgba(255, 255, 255, 1);
			box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.25);
			margin-bottom: 24px;
			padding: 6px 0;
			box-sizing: border-box;

			.image-box {
				padding: 8px;
				background-color: #ffeb3b;
				border-radius: 50%;
				box-sizing: border-box;
				display: flex;
				align-items: center;
				justify-content: center;
				margin-right: 10px;

				text {
					font-size: 24px;
				}

				image {
					width: 30px;
					height: 30px;
				}
			}


		}
	}
}
</style>
