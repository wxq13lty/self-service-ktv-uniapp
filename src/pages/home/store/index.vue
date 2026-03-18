<script setup lang="ts">
import { computed, ref, watch, nextTick } from 'vue'
import { onLoad } from "@dcloudio/uni-app";
import { getRoom } from "@/api/room";
import type { RoomPriceItem, StoreRoomItem, StoreRoomOrderModel } from "@/api/types/store";
import { TimeUtils } from "@/utils/TimeUtils";
import { getUserInfo } from "@/api/my";
import { useAppStore } from "@/stores/app";
import type { TaoCanModel } from "@/model/TaoCanModel";
import type { OrderGoods, Pay } from "@/api/types/pay";
import type { Coupon } from "@/api/types/coupon";
import {bookOrder, createOrder} from "@/api/pay";
import { payWeixinHalfScreen } from "@/utils/payment";
import { balancePay } from "@/api/user";
import {getAvailableTimeSegments, getCurrentPrice, type ReservationTimeSegment} from "@/utils/order";
import {ImageInfo} from "@/utils/ImageInfo";


const reservationTimeAvailableList = ref<ReservationTimeSegment[]>([])
// 页面标题 - 默认显示"门店名称"
const title = ref<string>('门店名称');
// 状态栏高度，用于页面布局适配
const hei = uni.getSystemInfoSync().statusBarHeight + 'px'
//  取消套餐商品选择
const cancelSelect = ref<boolean>(false)
/**
 * 返回按钮点击处理函数
 * 点击后返回到上一页
 */
function onClickLeft() {
	uni.navigateBack()
}

// 星期几的显示文本数组
const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
// 房间详情数据
const roomDetail = ref<StoreRoomItem>({} as StoreRoomItem)
/**
 * 计算房间状态显示
 * 根据state值返回对应的状态文本：1-空闲中，0-使用中，其他-维护中
 */
const roomStatus = computed(() => {
	return {
		status: roomDetail.value.state === 1 ? '空闲中' : roomDetail.value.state === 0 ? '使用中' : '维护中',
		background: ''
	}
})
// 获取今天及未来七天的日期
const dats = TimeUtils.getTodayAndAfterSevenDays()
// 当前选中的日期（格式：MM-DD）
const currentRadio = ref<string>(TimeUtils.formatToMMDD())
// 当前选中日期的可用时间段列表
const currentDateAvailableSlots = ref<StoreRoomOrderModel[]>([])
// 一天24小时的时间数组（从9点到次日8点）
const timeHours = ref<{ time: number, disable: boolean }[]>([
	{ time: 9, disable: false },
	{ time: 10, disable: false },
	{ time: 11, disable: false },
	{ time: 12, disable: false },
	{ time: 13, disable: false },
	{ time: 14, disable: false },
	{ time: 15, disable: false },
	{ time: 16, disable: false },
	{ time: 17, disable: false },
	{ time: 18, disable: false },
	{ time: 19, disable: false },
	{ time: 20, disable: false },
	{ time: 21, disable: false },
	{ time: 22, disable: false },
	{ time: 23, disable: false },
	{ time: 0, disable: false },
	{ time: 1, disable: false },
	{ time: 2, disable: false },
	{ time: 3, disable: false },
	{ time: 4, disable: false },
	{ time: 5, disable: false },
	{ time: 6, disable: false },
	{ time: 7, disable: false },
	{ time: 8, disable: false }
])
// 颜色配置数组：0-橙色（不可用），1-灰色（可预订）
const colors: string[] = ['#FF8D1A', '#A6A6A6']
// 房间ID
const roomId = ref<number>(0)
// 时间选择类型：1-开始时间，2-结束时间
const selectTimeType = ref<1 | 2>(1);
// 时间选择弹窗引用
const selectPopupRef = ref<any>(null)
// 优惠券弹窗引用
const couponsPopupRef = ref<any>(null)
// 用户信息
const userInfo = ref<any>(null)
// 选中的时间段表单数据
const selectTimeForm = ref<{ startTime: string, endTime: string }>({
	startTime: TimeUtils.formatTimestampToYearMonthDayHour(new Date().getTime()).hour,
	endTime: TimeUtils.formatTimestampToYearMonthDayHour(new Date().getTime() + 60 * 60 * 1000).hour
})
// 请求数据-时间
const time = ref<{ startTime: string, endTime: string }>({
	startTime: '',
	endTime: ''
})
// 当前选择的时间搓
const timeStamp = ref<number>(new Date().getTime())
// 时间选择器的当前选中值（索引数组）
const pickerViewValues = ref<number[]>([0, 0, 0])
// 时间选择器的数据列表
const pickerViewList = ref({
	month: TimeUtils.getTodayAndAfterSevenDays(true), // 月份日期列表
	hour: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23], // 小时列表
	minute: [0, 15, 30, 45, 50, 55, 59] // 分钟列表
})
// 时间段列表
const timeSlots = ref<StoreRoomOrderModel[]>([])
// 选中商品信息
const selectedProducts = ref<TaoCanModel>({})
// 优惠券信息列表
const coupon = ref<Coupon>({} as Coupon)
// 订单类型
const orderType = ref<number>(1)
// 添加标志位防止时长券重复应用
const isApplyingDurationCoupon = ref(false)

/**
 * 应用时长券
 */
function applyDurationCoupon(couponData: Coupon) {
	if (couponData.type !== 4 || isApplyingDurationCoupon.value) return

	isApplyingDurationCoupon.value = true

	try {
		const endTimeStr = selectTimeForm.value.endTime
		const dateStr = time.value.endTime || currentRadio.value

		console.log('时长券参数:', { dateStr, endTimeStr, availableAmount: couponData.availableAmount })

		// 1. 获取当前结束时间的时间戳
		const currentEndTimestamp = TimeUtils.formatMMDDToYYYYMMDD(dateStr, endTimeStr)

		// 2. 验证时间戳
		if (isNaN(currentEndTimestamp) || currentEndTimestamp === 0) {
			console.error('时间戳转换失败:', currentEndTimestamp)
			uni.showToast({
				title: '时间格式错误',
				icon: 'none'
			})
			return
		}

		// 3. 计算新的结束时间戳
		const hoursToAdd = Number(couponData.availableAmount)
		if (isNaN(hoursToAdd) || hoursToAdd <= 0) {
			console.error('无效的时长券金额:', couponData.availableAmount)
			return
		}

		const newEndTimestamp = currentEndTimestamp + (hoursToAdd * 60 * 60 * 1000)

		// 4. 格式化为时间字符串
		const formatted = TimeUtils.formatTimestampToYearMonthDayHour(newEndTimestamp)
		selectTimeForm.value.endTime = formatted.hour

		// 5. 如果跨天，更新日期
		const newDate = formatted.year.split('-').slice(1).join('/')
		if (newDate !== currentRadio.value) {
			console.log('时长券跨天，新日期:', newDate)
			// 可以选择是否自动切换日期
			// currentRadio.value = newDate
		}

	} catch (error) {
		console.error('应用时长券失败:', error)
	} finally {
		// 延迟重置标志位
		setTimeout(() => {
			isApplyingDurationCoupon.value = false
		}, 100)
	}
}

/**
 * 计算房间总价（支持精确时间段）
 * 价格配置格式：{hourStart: 0, hourStop: 1, price: 10} 表示 0:00-1:00 价格10元/小时
 */
const roomPrice = computed(() => {
	let totalPrice: number = 0

	// 1. 押金
	totalPrice += Number(roomDetail.value?.deposit) || 0

	// 2. 套餐价格
	if (selectedProducts.value?.price) {
		totalPrice += Number(selectedProducts.value.price) || 0
	}

	// 3. 时间段费用计算
	if (!time.value.startTime) {
		// 默认当前 时间
		time.value.startTime = TimeUtils.formatToMMDD()
	}
	if (selectTimeForm.value.startTime && selectTimeForm.value.endTime && time.value.startTime && time.value.endTime) {
		// 获取完整的开始和结束时间戳
		let startDate = new Date(TimeUtils.formatMMDDToYYYYMMDD(time.value.startTime, selectTimeForm.value.startTime))
		let endDate = new Date(TimeUtils.formatMMDDToYYYYMMDD(time.value.endTime, selectTimeForm.value.endTime))

		// 处理跨天
		if (endDate < startDate) {
			endDate = new Date(endDate.getTime() + 24 * 60 * 60 * 1000)
		}

		// 获取价格配置
		const priceConfigs = roomDetail.value?.price || []
		if (priceConfigs.length === 0) return totalPrice

		console.log('📊 价格计算详情:', {
			开始时间: startDate.toLocaleString(),
			结束时间: endDate.toLocaleString(),
			价格配置: priceConfigs
		})

		// 按时间段计算
		let currentTime = startDate.getTime()
		const endTime = endDate.getTime()

		while (currentTime < endTime) {
			const currentDate = new Date(currentTime)
			const currentHour = currentDate.getHours()
			const currentMinute = currentDate.getMinutes()

			// 找到当前时间所在的价格区间
			const priceConfig = priceConfigs.find(config => {
				const startHour = config.hourStart
				let endHour = config.hourStop

				// 处理跨天的时间段
				if (endHour < startHour) {
					// 如 22-2 表示 22:00-24:00 和 00:00-02:00
					if (currentHour >= startHour) {
						// 22:00-24:00
						return true
					} else if (currentHour < endHour) {
						// 00:00-02:00
						return true
					}
				} else {
					// 正常时间段
					return currentHour >= startHour && currentHour < endHour
				}
				return false
			})

			if (!priceConfig) {
				console.warn(`⚠️ 未找到时间 ${currentHour}:${currentMinute} 的价格配置`)
				// 跳到下一小时
				currentTime += 60 * 60 * 1000
				continue
			}

			// 计算当前时间段的结束时间
			let segmentEnd: number
			const configEndHour = priceConfig.hourStop

			if (configEndHour < priceConfig.hourStart) {
				// 跨天时间段
				if (currentHour >= priceConfig.hourStart) {
					// 在当天部分：到 24:00
					const endOfDay = new Date(currentDate)
					endOfDay.setHours(23, 59, 59, 999)
					segmentEnd = Math.min(endOfDay.getTime(), endTime)
				} else {
					// 在第二天部分：到 configEndHour:00
					const nextDayEnd = new Date(currentDate)
					nextDayEnd.setDate(nextDayEnd.getDate() + (currentHour < configEndHour ? 0 : 1))
					nextDayEnd.setHours(configEndHour, 0, 0, 0)
					segmentEnd = Math.min(nextDayEnd.getTime(), endTime)
				}
			} else {
				// 正常时间段：到 configEndHour:00
				const periodEnd = new Date(currentDate)
				periodEnd.setHours(configEndHour, 0, 0, 0)
				if (periodEnd <= currentDate) {
					periodEnd.setDate(periodEnd.getDate() + 1)
				}
				segmentEnd = Math.min(periodEnd.getTime(), endTime)
			}

			// 计算本段时长（小时）
			const durationMs = segmentEnd - currentTime
			const durationHours = durationMs / (1000 * 60 * 60)

			// 计算本段费用
			const segmentPrice = priceConfig.price * durationHours
			totalPrice += segmentPrice

			console.log(`  💰 时间段 ${priceConfig.hourStart}-${priceConfig.hourStop}:`, {
				单价: priceConfig.price + '元/小时',
				时长: durationHours.toFixed(2) + '小时',
				小计: '¥' + segmentPrice.toFixed(2),
				实际时间: `${currentDate.getHours()}:${currentDate.getMinutes()} - ${new Date(segmentEnd).getHours()}:${new Date(segmentEnd).getMinutes()}`
			})
			// TODO 会员优惠
			currentTime = segmentEnd
		}
	}

	// 优惠券价格（只计算价格，不修改数据）
	if (coupon.value) {
		if (coupon.value.type === 1 || coupon.value.type === 2) {
			totalPrice = Math.max(totalPrice - coupon.value.availableAmount, 0)
		}
		// type 3 和 type 4 不影响价格计算
	}

	// 保留两位小数
	return Number(Math.max(0, totalPrice).toFixed(2))
})

const yudAndE = computed(() => roomPrice.value === 0 || isNaN(roomPrice.value))

/**
 * 获取当前时间对应的价格
 */
const currentTimePrice = computed(() => {
	return getCurrentPrice(roomDetail.value)
})

/**
 * 获取房间详情信息
 * @param id - 房间ID
 */
function getRoomInfo(id: number) {
	uni.showLoading({
		title: '加载中'
	})
	getRoom(id).then(res => {
		if (res && res.data) {
			roomDetail.value = res.data
			currentDateAvailableSlots.value = res.data.orderVOList
			// 处理套餐列表：将星期数字转换为中文显示
			roomDetail.value.packageList = roomDetail.value.packageList.map(item => {
				return {
					...item,
					useDay: item.useDay?.map(day => {
						return weekdays[Number(day) - 1]
					})
				}
			})
			timeSlots.value = res.data.orderVOList.map(item => {
				return {
					startTime: TimeUtils.formatTimestampToMMDDHHmm(Number(item.startTime)),
					endTime: TimeUtils.formatTimestampToMMDDHHmm(Number(item.endTime)),
					orderStatus: item.orderStatus,
				}
			})
			title.value = roomDetail.value.name
			reservationTimeAvailableList.value = getAvailableTimeSegments(roomDetail.value.orderVOList,roomDetail.value.price)
			console.log('时间段:', reservationTimeAvailableList.value)
		}
		console.log(roomDetail.value)
	}).catch(err => {
		uni.showToast({
			title: err.msg || '加载失败',
			icon: 'error',
			duration: 2000
		})
	}).finally(() => {
		uni.hideLoading()
	})
}

/**
 * 获取用户信息
 */
function fetchUserInfo() {
	getUserInfo(Number(useAppStore().storeId)).then(res => {
		userInfo.value = res.data
	}).catch(err => {
		console.log(err)
	})
}

/**
 * 日期选择处理函数
 * @param e - 单选组change事件对象
 */
function handleRadioGroup(e: any) {
	currentRadio.value = e.detail.value
}

/**
 * 更换订单类型
 */
function handleRadioGroupOder(e: any) {
	orderType.value = Number(e.detail.value)
	console.log('订单类型:', orderType.value)
	if (orderType.value !== 1) {
		selectedProducts.value = {}
		cancelSelect.value = true
	}
}

/**
 * 选择优惠券
 */
function selectCouponChange(e: Coupon) {
	coupon.value = e
	// 如果是时长券，立即应用
	if (e.type === 4) {
		// 使用 nextTick 确保在 DOM 更新后执行
		nextTick(() => {
			applyDurationCoupon(e)
		})
	}
}

/**
 * 打开时间选择弹窗
 * @param type - 时间类型：1-开始时间，2-结束时间
 */
function selectPopup(type: 1 | 2) {
	selectTimeType.value = type
	selectPopupRef.value?.open()
}

/**
 * 时间选择器滑动变化处理
 * @param e - picker-view change事件对象
 */
function selectPopupChange(e: any) {
	pickerViewValues.value = [e.detail.value[0], e.detail.value[1], e.detail.value[2]]
}

/**
 * 取消时间选择
 */
function cancel() {
	selectPopupRef.value?.close()
	pickerViewValues.value = [0, 0, 0]
}

const hour = ref<number>(0)

/**
 * 获取时间段
 * @param month - 月份
 * @param startTime - 开始时间 MM/DD
 * @param endTime - 结束时间 09:00
 * returns {number} - 时间段 10:00
 */
function getHourNumber(month: string, startTime: string, endTime: string) {
	const year = new Date().getFullYear()

	// 格式化月份日期，统一替换分隔符为/
	const formattedMonth = month.replace(/-/g, '/')

	// 构建完整的日期时间字符串
	const startDateTimeStr = `${year}/${formattedMonth} ${startTime}:00`
	const endDateTimeStr = `${year}/${formattedMonth} ${endTime}:00`

	// 创建Date对象
	const startDate = new Date(startDateTimeStr)
	const endDate = new Date(endDateTimeStr)

	// 处理跨天情况（如果结束时间小于开始时间，说明是第二天）
	if (endDate < startDate) {
		endDate.setDate(endDate.getDate() + 1)
	}

	// 计算时间差（毫秒）
	const timeDiff = endDate.getTime() - startDate.getTime()

	// 转换为小时并保留两位小数
	const hours = timeDiff / (1000 * 60 * 60)
	return Number(hours.toFixed(2))
}

/**
 * 确认时间选择
 */
function confirm() {
	const month = pickerViewList.value.month[pickerViewValues.value[0]]
	const hours = pickerViewList.value.hour[pickerViewValues.value[1]]
	const minute = pickerViewList.value.minute[pickerViewValues.value[2]]
	const monthStr = `${month.substring(0, 2)}/${month.substring(3, 5)}`
	const hourStr = `${hours > 9 ? hours : '0' + hours}:${minute > 9 ? minute : '0' + minute}`
	if (selectTimeType.value === 1) {
		// 将 xx月xx日 星期xx 转成 MM/DD
		currentRadio.value = monthStr
		time.value.startTime = monthStr
		selectTimeForm.value.startTime = hourStr
	} else {
		// 判断时间段是否合法
		if (!time.value.startTime) {
			// 默认当前 时间
			time.value.startTime = TimeUtils.formatToMMDD()
		}

		const start = TimeUtils.formatMMDDToYYYYMMDD(time.value.startTime, selectTimeForm.value.startTime)
		const end = TimeUtils.formatMMDDToYYYYMMDD(monthStr, hourStr)
		console.log('时间段：', start, '----》', end)
		if (start > end) {
			uni.showToast({
				title: '开始时间不能大于结束时间',
				icon: 'none',
				duration: 2000
			})
			return
		}
		time.value.endTime = monthStr
		selectTimeForm.value.endTime = hourStr
	}
	timeStamp.value = TimeUtils.formatMMDDToYYYYMMDD(monthStr, hourStr)
	selectPopupRef.value?.close()
}

// 添加watch监听开始时间和结束时间的变化
watch(
	() => [selectTimeForm.value.startTime, selectTimeForm.value.endTime, currentRadio.value],
	([newStart, newEnd, newDate]) => {
		if (newStart && newEnd && newDate) {
			hour.value = getHourNumber(newDate, newStart, newEnd)
		}
	},
	{ immediate: true }
)

// 监听时间段列表的变化
watch(() => timeSlots.value, () => {
	// 处理时间段列表 如果里面有订单，那么将该订单中的时间段设置为禁用
	let disabledMap = new Map(); // 使用 Map 来记录所有禁用的小时

	timeSlots.value.forEach(item => {
		// 如果订单处于使用中，并且开始时间和结束时间有效
		if ((item.orderStatus === 3 || item.orderStatus === 2) && item.startTime && item.endTime) {
			// 解析开始和结束时间
			const startHour = parseInt(item.startTime.split(' ')[1].split(':')[0]);
			const endHour = parseInt(item.endTime.split(' ')[1].split(':')[0]);

			const startDate = item.startTime.split(' ')[0];
			const endDate = item.endTime.split(' ')[0];
			if (startDate === endDate) {
				// 同一天内
				for (let i = startHour; i <= endHour; i++) {
					disabledMap.set(i, true);
				}
			} else {
				// 跨天的情况（例如 22:00 到 02:00）
				// 从 startHour 到 23
				for (let i = startHour; i <= 23; i++) {
					disabledMap.set(i, true);
				}
				// 从 0 到 endHour
				for (let i = 0; i <= endHour; i++) {
					disabledMap.set(i, true);
				}
			}
		}
	});

	// 更新 timeHours 的禁用状态
	timeHours.value = timeHours.value.map(item => {
		return {
			...item,
			disable: disabledMap.has(item.time)
		};
	});

	console.log(timeHours.value);
});

/**
 * 套餐选中状态变化处理
 * @param e - change事件对象
 */
function changeChecked(e: TaoCanModel) {
	selectedProducts.value = e
	// 更新订单类型
	handleRadioGroupOder({ detail: { value: 1 } })
	cancelSelect.value = false
	// 更新结束时间
	const cH: number = e.hours || 0
	selectTimeForm.value.endTime = TimeUtils.formatTimestampToYearMonthDayHour(timeStamp.value + cH * 60 * 60 * 1000).hour
}

function handlePopupCoupon() {
	if (couponsPopupRef.value) couponsPopupRef.value.open()
}
const reservationRef = ref<any>()
const payTypeRef = ref<number>(1)
/**
 * 处理订单请求数据
 * @param orderNo - 订单号
 * @param payTypeF 支付方式 1 微信 2 余额
 */
function handleOrderData(orderNo: string | undefined, payTypeF: number): Pay {
	const pay: Pay = {} as Pay
	pay.deposit = roomDetail.value.deposit // 押金
	pay.type = orderType.value // 订单类型 1 套餐 2 预付 3 团购
	pay.orderNo = orderNo
	pay.orderStatus = undefined
	pay.orderSource = 0
	pay.payStatus = undefined
	pay.roomId = roomId.value
	pay.startTime = TimeUtils.formatMMDDToYYYYMMDD(time.value.startTime, selectTimeForm.value.startTime)
	pay.endTime = TimeUtils.formatMMDDToYYYYMMDD(time.value.endTime, selectTimeForm.value.endTime)
	pay.balancePay = payTypeF === 2 ? roomPrice.value : undefined
	pay.cashPay = payTypeF === 1 ? roomPrice.value : undefined
	pay.totalAmount = roomPrice.value
	pay.couponId = coupon.value ? coupon.value.id : undefined
	pay.userId = userInfo.value.id || uni.getStorageSync('loginInfo').userId
	pay.storeId = Number(useAppStore().storeId)
	// 场地费 -- 根据选择的时段计算
	pay.venueFee = roomDetail.value.price.map((item: RoomPriceItem) => {
		// TODO 将小时转成数字舍去分钟 暂定
		const startTime = Number(selectTimeForm.value.startTime.split(':')[0])
		if (startTime === item.hourStart) {
			return item
		}
		return item
	})[0].price
	const order: TaoCanModel = selectedProducts.value ? selectedProducts.value : {}
	const detailVos = order ? typeof order.detailVOS !== 'undefined' ? order.detailVOS : [] : []
	pay.packageId = orderType.value === 1 ? order.id : undefined // 套餐id
	// 订单详情
	delete order.id
	pay.details = [order]
	// 商品详情
	pay.goods = detailVos.map(item => {
		const d: OrderGoods[] = []
		if (item.goodsList && item.goodsList.length > 0) {
			for (let j = 0; j < item.goodsList.length; j++) {
				const goods = item.goodsList[j];
				d.push({
					id: undefined,
					orderNo: undefined,
					goodsId: goods.id,
					specId: goods.specId,
					num: goods.num,
					price: goods.goodsPrice,
				});
			}
			return d
		}
		return d
	})[0]
	pay.hours = hour.value // 小时数
	pay.isChoose = orderType.value === 1 ? 0 : 1 // 如果orderType === 1 则为0 否则为 1； 0=> 未选商品 1=> 已选商品
	return pay
}

/**
 * 支付处理
 * @param payType - 支付方式 1: 微信支付 2: 余额支付
 */
const isOnePay = ref(true)
async function pay(payType: number) {
	if(orderType.value === 2 && isOnePay.value){
		payTypeRef.value = payType
		reservationRef?.value.open()
		isOnePay.value = false
		return
	}
	const prams = handleOrderData(undefined, payType)
	if (!prams.userId) {
		uni.showToast({
			title: '请先登录',
			icon: 'none',
			duration: 2000
		})
		// 清空缓存
		setTimeout(() => {
			uni.removeStorageSync('loginInfo')
			uni.removeStorageSync('token')
			uni.reLaunch({ url: '/pages/login/index' })
		}, 2000)
		return
	}
	if (!prams.storeId) {
		uni.showToast({
			title: '店铺信息未找到',
			icon: 'none',
			duration: 2000
		})
		return
	}
	const checkTime = checkTimeSlotAvailable(Number(prams.startTime), Number(prams.endTime))
	if (!checkTime.available) {
		uni.showToast({
			title: checkTime.message || '当前所选时间已被占用',
			icon: 'none',
			duration: 2000
		})
		return
	}
	uni.showLoading({ title: '加载中' })
	try {
		const creatOrderRes = await createOrder(prams)
		console.log('创建订单成功:', creatOrderRes)
		if (creatOrderRes.code === 500){
			uni.showToast({
				title: creatOrderRes.msg || '创建订单失败',
				icon: 'none',
			})
		}
		if (payType === 1) {
			try {
				uni.showLoading({ title: '支付中' })
				const payRes = await payWeixinHalfScreen(creatOrderRes.data.orderNo, 'release')
				console.log('支付成功', payRes)
			} catch (err) {
				console.log('支付失败', err)
			} finally {
				uni.hideLoading()
			}
		} else {
			uni.showLoading({ title: '支付中' })
			try {
				const balancePayRes = await balancePay(creatOrderRes.data.orderNo)
				uni.showToast({
					title: balancePayRes.data || '支付成功',
					icon: 'none',
				})
				console.log('余额支付成功:', balancePayRes)
			} catch (err) {
				console.log('余额支付失败：', err)
			} finally {
				uni.hideLoading()
			}
		}
	} catch (err) {
		console.log('创建订单失败', err)
	} finally {
		uni.hideLoading()
	}
}

/**
 * 检查时间段是否可用
 */
function checkTimeSlotAvailable(startTime: number, endTime: number): {
	available: boolean,
	message?: string
}
{
	// 1. 检查时间间隔
	const timeDiff = endTime - startTime
	const minTime = 15 * 60 * 1000 // 15分钟
	console.log('检查时间段:', {
		startTime: new Date(startTime).toLocaleString(),
		endTime: new Date(endTime).toLocaleString(),
		startTimestamp: startTime,
		endTimestamp: endTime
	})

	// 检查是否有订单数据
	console.log('现有订单:', roomDetail.value?.orderVOList?.map(o => ({
		status: o.orderStatus,
		start: new Date(o.startTime).toLocaleString(),
		end: new Date(o.endTime).toLocaleString()
	})))
	if (timeDiff < minTime) {
		return {
			available: false,
			message: `预订时间不能少于15分钟（当前${Math.round(timeDiff / 60000)}分钟）`
		}
	}

	// 2. 检查开始时间是否小于结束时间
	if (startTime >= endTime) {
		return {
			available: false,
			message: '开始时间不能大于或等于结束时间'
		}
	}

	// 3. 如果没有订单，直接可用
	if (!roomDetail.value?.orderVOList?.length) {
		return { available: true }
	}

	const selectedStart = new Date(startTime).getTime()
	const selectedEnd = new Date(endTime).getTime()

	// 4. 检查是否与现有订单冲突
	for (const order of roomDetail.value.orderVOList) {
		if (order.orderStatus !== 2 && order.orderStatus !== 3) {
			continue
		}

		const orderStart = new Date(order.startTime).getTime()
		const orderEnd = new Date(order.endTime).getTime()

		if (isTimeOverlap(selectedStart, selectedEnd, orderStart, orderEnd)) {
			return {
				available: false,
				message: `当前所选时间段已有订单`
			}
		}
	}

	return { available: true }
}

/**
 * 判断两个时间段是否重叠
 * @param start1 - 时间段1的开始时间戳
 * @param end1 - 时间段1的结束时间戳
 * @param start2 - 时间段2的开始时间戳
 * @param end2 - 时间段2的结束时间戳
 * @returns true=重叠，false=不重叠
 */
function isTimeOverlap(start1: number, end1: number, start2: number, end2: number): boolean {
	// 时间段重叠的判断逻辑：
	// 不重叠的情况：一个时间段在另一个时间段之前或之后
	// 即：end1 <= start2（时间段1在时间段2之前）或 end2 <= start1（时间段2在时间段1之前）
	// 所以重叠的条件就是：!(end1 <= start2 || end2 <= start1)
	return !(end1 <= start2 || end2 <= start1)
}

function formatTime(date: Date): string {
	const hours = date.getHours().toString().padStart(2, '0')
	const minutes = date.getMinutes().toString().padStart(2, '0')
	return `${hours}:${minutes}`
}
/**
 * 预定
 * */
async function reservationTimeClick(item: ReservationTimeSegment){
	time.value.endTime = `${item.month}/${item.day}`
	time.value.startTime = `${item.month}/${item.day}`
	selectTimeForm.value.startTime = formatTime(new Date(item.year, item.month - 1, item.day, item.hourStart, 0))
	selectTimeForm.value.endTime = formatTime(new Date(item.year, item.month - 1, item.day, item.hourStop, 0))
	reservationRef?.value.close()
}
/**
 * 页面加载生命周期函数
 * @param location - 页面参数，包含房间ID
 */
const taoChanId = ref<number | null>(null)
onLoad(function (location: any) {
	if (location && location.id) {
		roomId.value = location.id
		getRoomInfo(location.id)
		fetchUserInfo()
	}
	console.log(location)
	if (location && location.taoCanId) {
		taoChanId.value = location.taoCanId
	}
})
</script>
<template>
	<view class="body" :style="{ '--height--': hei }">
		<uni-nav-bar :backgroundColor="'#FDF100FF'" :fixed="true" status-bar :border="false" :title="title"
			leftIcon="home" @clickLeft="onClickLeft">
			<template #left>
				<image :src="ImageInfo.icon_home_white" style="width: 25px;height: 25px" mode="aspectFill"></image>
			</template>
		</uni-nav-bar>
		<radio-group class="submit-order-box-radio" @change="handleRadioGroupOder">
			<scroll-view :scroll-top="50" :scroll-y="true" class="container">
				<view class="room-info-box">
					<view class="room-header">
						<view class="title">{{ roomDetail.name }}</view>
						<view class="status">{{ roomStatus.status }}</view>
					</view>
					<view class="room-price-info">
						<view class="price">￥{{ currentTimePrice.price }}元/小时</view>
						<view class="deposit">
							<view>
								<image src="/static/image/my/deposit.png" mode="heightFix"></image>
								押
							</view>
							{{ roomDetail.deposit }}元
						</view>
						<view class="change">更换</view>
					</view>
					<radio-group class="radio-box" @change="handleRadioGroup">
						<label v-for="(item, index) in dats" :key="index" :class="{ active: currentRadio === item }">
							<radio :value="item" :checked="TimeUtils.formatToMMDD() === item" style="display: none">
							</radio>
							<view>{{ item }}</view>
							<view class="radio-text" v-if="TimeUtils.formatToMMDD() === item">今日</view>
							<view class="radio-text" v-else>{{ weekdays[index] }}</view>
						</label>
					</radio-group>
					<view class="time-input">
						<view class="button">时间</view>
						<view class="view-box">
							<view class="start-time" @click="() => selectPopup(1)">
								<image src="/static/image/edit.png" style="width: 25px;height: 25px" mode="aspectFit">
								</image>
								<text>{{ selectTimeForm.startTime }}</text>
							</view>
							<view class="to">到</view>
							<view class="end-time" @click="() => selectPopup(2)">{{ selectTimeForm.endTime }}</view>
						</view>
					</view>
					<view class="reservation-time-periodOf">
						<view v-for="i in timeHours" :key="i.time">
							<view class="time-period" :style="{ background: i.disable ? '#FF8D1A' : '#A6A6A6' }"></view>
							<view class="time">{{ i.time }}</view>
						</view>
					</view>
					<view class="reservation-time-period-info">
						<view class="color-tag">
							<view style="width: 5px;height: 5px;background: #FF8D1A;border-radius: 10px"></view>
							<view>不可用</view>
						</view>
						<view class="color-tag">
							<view style="width: 5px;height: 5px;background: #A6A6A6;border-radius: 10px"></view>
							<view>可预订</view>
						</view>
						<swiper :autoplay="true" :vertical="true" :disable-touch="false"
							style="height: 31px;width: 60%">
							<swiper-item v-for="(time, index) in timeSlots" :key="index">
								<view class="new-period-time">
									{{ time.startTime }}-{{ time.endTime }} 被预定
								</view>
							</swiper-item>
						</swiper>
						<view style="color: #000000;font-size: 12px">更多</view>
					</view>
				</view>
				<view style="margin-top: 20px;">
					<my-order-card :data="roomDetail.packageList" :create-time="new Date().getTime()"
						:curr-time="timeStamp" :cancel-select="cancelSelect" :cao-can-id="taoChanId"
						@change-checked="changeChecked" :active-show-detail="true"></my-order-card>
				</view>
			</scroll-view>
			<view class="submit-order-box">
				<label v-if="roomDetail.reserve">
					<view class="radio-text">预付开台
						<text class="radio-text2">（按分钟计费，关台后退回剩余金额）</text>
					</view>
					<radio value="2" :checked="orderType === 2"></radio>
				</label>
				<label>
					<view style="display: flex;align-items: center;gap: 10px">
						<view class="radio-text">团购开台</view>
						<image src="/static/image/group.png" style="height: 16px;width: 48px" mode="heightFix"></image>
						<view
							style="font-size: 10px;color: #ffffff;width: 58px;height: 20px;display: flex;align-items: center;justify-content: center;background: #999999;border-radius: 4px">
							等多种卡券
						</view>
					</view>
					<radio value="3" :checked="orderType === 3"></radio>
				</label>
				<view style="height: 50px;align-items: start" class="label-radio">
					<view style="width: 60%">
						<input type="text" placeholder="请输入或粘贴团购码" :readonly="orderType !== 3"
							:disabled="orderType !== 3">
						<text style="color: #FC4848;font-size: 10px;margin-top: 4px">请输入或粘贴团购券码</text>
					</view>
					<image src="/static/image/scanCode.png" style="width: 24px;height: 24px" mode="aspectFit"></image>
				</view>
				<!--			优惠券-->
				<view class="coupon-box">
					<view class="coupon-title">
						<view class="icon-button">
							<image src="/static/image/coupon.png" style="width: 9px;height: 9px" mode="aspectFit">
							</image>
						</view>
						<text style="margin-left: 5px">优惠券</text>
					</view>
					<view class="coupon-item">
						<view class="coupon-item-text" v-if="coupon.id" @click="handlePopupCoupon">
							<text v-if="coupon.type === 1 || coupon.type === 2">{{ coupon.availableAmount }}￥</text>
							<text v-if="coupon.type === 3">{{ coupon.availableAmount }}￥</text>
							<text v-if="coupon.type === 4">{{ coupon.availableAmount }}小时</text>
							<uni-icons type="right" size="15" color="#A6A6A6"></uni-icons>
						</view>
						<view class="coupon-item-text" v-else @click="handlePopupCoupon">选择优惠券</view>
					</view>
				</view>
				<view class="button-box">
					<view class="needed-price">需付：￥{{ roomPrice || 0 }}元</view>
					<!--			明细 button-->
					<!--					<view class="detail-box" style="color: #A6A6A6;font-size: 14px;margin-left: 10px">-->
					<!--						明细-->
					<!--					</view>-->
					<view class="button-group">
						<template v-if="!yudAndE">
							<view class="uniui-weixin" @click="pay(1)">
								<image :src="ImageInfo.icon_weixin"
									style="width: 18px;height: 18px;margin-right: 2px" mode="aspectFill"></image>
								微信支付
							</view>
							<view class="wallet">
								<view class="wallet-text" @click="pay(2)">
									<image :src="ImageInfo.icon_yue" style="width: 18px;height: 18px;"
										mode="aspectFill"></image>
									余额支付
								</view>
								<text>(账户余额￥{{ userInfo.balance }})</text>
							</view>
						</template>
						<template v-else>
							<view class="yud">
								预定
							</view>
						</template>
					</view>
				</view>
			</view>
		</radio-group>
		<uni-popup type="bottom" ref="selectPopupRef" backgroundColor="#FFFFFF">
			<view class="picker-box">
				<view class="header-box">
					<view class="cancel-box" @click="cancel">取消</view>
					<view class="title">预定时间</view>
					<view class="confirm-box active" @click="confirm">确定</view>
				</view>
				<picker-view class="picker-view-box" :value="pickerViewValues" indicatorClass="indicator-class"
					@change="selectPopupChange">
					<picker-view-column>
						<view v-for="(month, index) in pickerViewList.month" :key="index" style="text-align: center"
							:class="{ active: index === pickerViewValues[0] }">{{ month }}
						</view>
					</picker-view-column>
					<picker-view-column>
						<view v-for="(hour, index) in pickerViewList.hour" :key="index" style="text-align: center"
							:class="{ active: index === pickerViewValues[1] }">{{ hour }}时
						</view>
					</picker-view-column>
					<picker-view-column>
						<view v-for="(minute, index) in pickerViewList.minute" :key="index" style="text-align: center"
							:class="{ active: index === pickerViewValues[2] }">{{ minute }}分
						</view>
					</picker-view-column>
				</picker-view>
			</view>
		</uni-popup>
		<my-coupon-popup ref="couponsPopupRef" @confirm="selectCouponChange"></my-coupon-popup>
		<uni-popup ref="reservationRef" type="bottom">
			<view class="reservation-box">
				<view class="header">
					<uni-title type="h1" title="预约时间"></uni-title>
					<uni-icons type="closeempty" size="20" color="#A6A6A6" @click="()=>reservationRef.close()"></uni-icons>
				</view>
				<view class="card">
					<view v-for="(time,index) in reservationTimeAvailableList" :key="index"
								:class="[(time.orderStatus && (time.orderStatus === 3 ? 'yellow' : time.orderStatus === 2 ? 'green' : 'green')) ?? 'green']"
								@click="()=>reservationTimeClick(time)"
					>
						<text>{{`${time.year}年${time.month}月${time.day}日 ${time.hourStart}:00-${time.hourStop}:00`}}</text>
						<view v-if="time.orderStatus">
							<text v-if="time.orderStatus === 3">消费中</text>
							<text v-if="time.orderStatus === 2">已预定</text>
						</view>
						<view v-else>空闲</view>
					</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>
<style scoped lang="scss">
.body {
	height: 100vh;
	width: 100vw;
	background-color: $uni-color-yellow;

	.container {
		width: 100vw;
		padding: 6px 12px;
		box-sizing: border-box;
		height: calc(100vh - var(--height--) - 44px - 270px);

		.room-info-box {
			width: 100%;
			height: auto;
			padding: 14px 8px;
			box-sizing: border-box;
			border-radius: 8px;
			background-color: #ffffff;

			.room-header {
				display: flex;
				justify-content: space-between;
				align-items: center;
				width: 100%;
				height: 30px;
				margin-bottom: 8px;

				.title {
					font-size: 16px;
					font-weight: bold;
				}

				.status {
					width: 92px;
					height: 25px;
					font-size: 14px;
					border-radius: 4px;
					display: flex;
					justify-content: center;
					align-items: center;
					background: #75D254;
				}
			}

			.room-price-info {
				display: flex;
				align-items: center;
				gap: 10px;

				.price {
					background: #000;
					color: #fff;
					font-size: 12px;
					padding: 5px 10px;
					border-radius: 4px;
					text-align: center;
					min-width: 50px;
				}

				.deposit {
					display: flex;
					align-items: center;
					border-radius: 4px;
					padding-right: 5px;
					font-size: 12px;
					border: 1px solid #000;

					&>view {
						height: 21px;
						background: #FFEB3B;
						border-radius: 4px;
						font-size: 12px;
						padding: 3px 5px;
						box-sizing: border-box;
						display: flex;
						align-items: center;
						margin-right: 10px;

						&>image {
							width: 16px;
							height: 16px;
							margin-right: 2px;
						}
					}
				}

				.change {
					margin-left: auto;
					justify-self: end;
					padding: 4px 14px;
					font-size: 12px;
					background: #ffeb3b;
					border-radius: 21px;
				}
			}

			.radio-box {
				width: 100%;
				display: grid;
				grid-template-columns: repeat(7, 1fr);
				gap: 10px;
				font-size: 10px;
				margin: 8px 0;

				&>label {
					width: 100%;
					display: flex;
					flex-direction: column;
					align-items: center;
					justify-content: center;
					min-height: 32px;
					background: #CCCCCC;
					color: #ffffff;
					border-radius: 4px;

					&.active {
						background: #ffeb3b;
						color: #000000;
					}
				}
			}

			.reservation-time-periodOf {
				width: 100%;
				height: 15px;
				display: flex;
				align-items: center;
				font-size: 8px;
				margin-bottom: 8px;

				&>view {
					width: calc(100% / 24);
					text-align: right;

					& .time-period {
						width: calc(100% - 1px);
						height: 5px;
						background: #cccccc;
					}

					&:not(:last-child) .time-period {
						border-right: 1px solid #FFFFFF;
					}

					&:first-child {
						.time-period {
							border-bottom-left-radius: 7px;
							border-top-left-radius: 7px;
						}
					}

					&:last-child {
						.time-period {
							border-bottom-right-radius: 7px;
							border-top-right-radius: 7px;
						}
					}
				}

			}

			.reservation-time-period-info {
				display: flex;
				align-items: center;
				gap: 5px;

				.color-tag {
					display: flex;
					align-items: center;
					font-size: 12px;

					&>view:first-child {
						margin-right: 3px;
					}
				}

				.new-period-time {
					font-size: 11px;
					height: 31px;
					display: flex;
					align-items: center;
					color: #FFC300;
				}
			}

			.time-input {
				width: 100%;
				display: flex;
				align-items: center;
				margin-bottom: 8px;

				.button {
					padding: 4px 15px;
					border-radius: 4px;
					background: #FFC300;
					font-size: 12px;
				}

				.view-box {
					flex: 1;
					display: flex;
					align-items: center;
					justify-content: space-between;
					padding-left: 14px;
					box-sizing: border-box;
					gap: 5px;

					.start-time {
						flex: 1;
						display: flex;
						align-items: center;
						justify-content: center;
						gap: 5px;
						border-radius: 20px;
						border: 1px solid #FFC300;
						color: #FF8D1A;
						padding: 4px 12px;
						box-sizing: border-box;
						font-size: 20px;
						font-weight: bold;
					}

					.end-time {
						flex: 1;
						display: flex;
						align-items: center;
						justify-content: center;
						gap: 5px;
						border-radius: 20px;
						border: 1px solid #999999;
						color: #999999;
						padding: 4px 12px;
						box-sizing: border-box;
						font-size: 20px;
						font-weight: bold;
					}
				}
			}
		}


	}

	.submit-order-box {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		width: 100%;
		height: 270px;
		background: white;
		padding-top: 14px;
		padding-left: 9px;
		padding-right: 9px;
		border-top-left-radius: 8px;
		border-top-right-radius: 8px;
		box-sizing: border-box;

		.submit-order-box-radio {
			width: 100%;
		}

		label,
		.coupon-box,
		.label-radio {
			width: 100%;
			height: 30px;
			display: flex;
			align-items: center;
			justify-content: space-between;

			.radio-text,
			.coupon-title {
				font-size: 16px;
				font-weight: bold;
				display: flex;
				align-items: center;
				color: #333333;

				.radio-text2 {
					font-size: 12px;
					color: #666666;
				}

				.icon-button {
					width: 15px;
					height: 15px;
					border-radius: 4px;
					background: #FFE644;
					display: flex;
					align-items: center;
					justify-content: center;
				}
			}

			input {
				width: 100%;
				height: 30px;
				border-radius: 4px;
				border: 1px solid #e5e5e5;
				padding-left: 16px;
				box-sizing: border-box;

				&::placeholder {
					font-size: 12px;
					color: #999999;
				}
			}

			.coupon-item-text {
				font-size: 12px;
				display: flex;
				align-items: center;
				justify-content: center;
				gap: 5px;
				color: #FF5733;

			}
		}

		.button-box {
			height: 50px;
			width: 100%;
			display: flex;
			align-items: center;

			.needed-price {
				color: #FF5733;
			}

			.button-group {
				height: 50px;
				margin-left: auto;
				display: flex;
				align-items: center;
				font-size: 14px;

				.uniui-weixin {
					height: inherit;
					display: flex;
					align-items: center;
					justify-content: center;
					padding: 5px 8px;
					box-sizing: border-box;
					border-top-left-radius: 8px;
					border-bottom-left-radius: 8px;
					background: #FFEB3B;
					color: #28C445;
				}

				.yud {
					height: inherit;
					display: flex;
					align-items: center;
					justify-content: center;
					padding: 3px 16px;
					box-sizing: border-box;
					border-radius: 8px;
					background: #FFEB3B;
				}

				.wallet {
					height: inherit;
					background: #333333;
					color: #ffffff;
					padding: 5px 8px;
					box-sizing: border-box;
					border-top-right-radius: 8px;
					border-bottom-right-radius: 8px;
					font-size: 9px;
					text-align: center;

					.wallet-text {
						display: flex;
						align-items: flex-end;
						justify-content: center;
						gap: 2px;
						font-size: 14px;
						height: 30px;
					}
				}

			}
		}

	}

	.picker-box {
		width: 100vw;
		height: 30vh;
		padding: 8px;
		box-sizing: border-box;

		.header-box {
			width: 100%;
			height: 20%;
			display: flex;
			align-items: center;
			justify-content: space-between;

			.cancel-box,
			.confirm-box {
				font-size: 14px;
			}
		}

		.picker-view-box {
			width: 100%;
			height: 80%;
		}

		:deep(.indicator-class) {
			background: #FFC30010;
			height: 44px;

		}

		.active {
			color: #FFC300 !important;
		}
	}

	.coupons-box {
		width: 100%;
		height: 50vh;
		padding: 10px 6px;
		box-sizing: border-box;
		position: relative;
		background: white;

		.coupon-item {}
	}

	.reservation-box {
		width: 100vw;
		height: 40vh;
		padding: 10px 6px;
		margin-bottom: 6px;
		box-sizing: border-box;
		background: linear-gradient(180deg, #FDF100 10%,#f5f5f5 50%);
		.header {
			width: 100%;
			display: flex;
			align-items: center;
			justify-content: space-between;
		}
		.card{
			width: 100%;
			height: calc(100% - 40px);
			overflow-y: auto;
			display: flex;
			flex-direction: column;
			padding: 11px 8px;
			box-sizing: border-box;
			border-radius: 4px;
			background: white;
			& > view {
				width: 100%;
				display: flex;
				justify-content: space-between;
				align-items: center;
				padding: 7px;
				font-size: 17px;
				font-weight: bold;
				box-sizing: border-box;
				border-radius: 8px;
				margin-bottom: 10px;
				color: #333333;
				&.yellow {
					background: #fdf100;
				}
				&.green {
					background: #75d254;
				}
			}

		}
	}
}
</style>