<script setup lang="ts">
import {getOffsetTopInParent} from "@/utils/MUtils";
import {ref, getCurrentInstance, type ComponentInternalInstance, onMounted, nextTick, computed, watch} from "vue";
import {onLoad} from "@dcloudio/uni-app";
import {ImageInfo} from "@/utils/ImageInfo";
import {getCommodityCategoryList, getCommodityListBySpecification} from "@/api/commodity";
import {useAppStore} from "@/stores/app";
import type {addCommodityT, Classification} from "@/api/types/commodity";
import type {DetailOrder, PayOrder} from "@/api/types/pay";
import MyStepper from "@/components/my-steppeer/my-stepper.vue";
import type {UnwrapRefSimple} from "@vue/reactivity";

// ==================== 基础变量声明 ====================
const instance: ComponentInternalInstance | null = getCurrentInstance() // 获取当前组件实例
const currentCategoryId = ref<number | undefined>(undefined) // 当前选中的分类ID
const scrollIntoViewId = ref<string>('') // 用于锚点跳转
const isScrolling = ref(false) // 防止滚动事件频繁触发

// 顶部导航栏相关变量
const cassVars = ref({
	paddingTop: 0,
	height: 0
})
const categoryList = ref<Classification[]>([]) // 分类列表

// 扩展商品类型，添加数量字段
interface addCommodityTNew extends addCommodityT {
	num: number
}

const goodsList = ref<{ name: string, list: addCommodityTNew[], categoryId: number }[]>([]) // 按分类组织的商品列表
const storeId = ref<number | null>(useAppStore().storeId) // 店铺ID

// 声明 scrollTimeout 为 ref 类型
const scrollTimeout = ref<any>(null)
// 使用 Map 整理数据 - 以分类ID为key
const map = new Map<number, { name: string, list: addCommodityTNew[], categoryId: number }>()

// ==================== API 数据获取函数 ====================

/**
 * 获取商品分类列表
 * */
async function fetchCommodityCategoryList() {
	if (storeId.value !== null) {
		uni.showLoading({title: '加载中...'})
		const res = await getCommodityCategoryList(storeId.value)
		if (res.code === 0) {
			categoryList.value = res.data || []
			uni.hideLoading()
		} else {
			uni.hideLoading()
			uni.showToast({
				title: res.msg || '获取商品分类失败！',
				icon: 'none'
			})
		}
	}
}

/**
 * 获取商品列表
 * @param categoryListId 可选，指定要选中的分类ID
 * */
async function fetchGoodsList(categoryListId: number | undefined = undefined) {
	try {
		// 如果没有分类数据，直接返回
		if (!categoryList.value.length) {
			return
		}

		const response = await getCommodityListBySpecification(currentCategoryId.value, storeId.value)
		if (response.code !== 0 || !response.data) {
			uni.showToast({
				title: response.msg || '获取商品列表失败！',
				icon: 'none'
			})
			console.log('获取商品列表失败===>', response)
			return
		}

		// 将商品数据按分类组织到 Map 中
		response.data.forEach(goods => {
			const category = categoryList.value.find(item => item.id === goods.bindId)
			if (!category) return // 如果没有找到分类，跳过

			const categoryId = category.id!
			const categoryName = category.name

			if (map.has(categoryId)) {
				const existingData = map.get(categoryId)
				existingData!.list.push({...goods, num: 0})
			} else {
				map.set(categoryId, {
					name: categoryName!,
					list: [{...goods, num: 0}],
					categoryId: categoryId!
				})
			}
		})

		// 转换为需要的格式 - 按分类ID排序
		goodsList.value = []
		// 按照 categoryList 的顺序排列，保持一致性
		categoryList.value.forEach(category => {
			const data = map.get(category.id!)
			if (data) {
				goodsList.value.push({
					name: data.name,
					list: data.list,
					categoryId: category.id!
				})
			} else {
				// 如果没有商品，也添加一个空分类，保持结构完整
				goodsList.value.push({
					name: category.name!,
					list: [],
					categoryId: category.id!
				})
			}
		})
		// 设置默认选中的分类
		if (!categoryListId) {
			currentCategoryId.value = goodsList.value[0].categoryId
		} else {
			currentCategoryId.value = categoryListId
		}
		console.log('整理后的商品列表:', goodsList.value)

	} catch (e: any) {
		uni.showToast({
			title: e.msg || '获取商品列表失败！',
			icon: 'none'
		})
		console.log('获取商品列表失败===>', e)
	}
}

// ==================== 滚动相关函数 ====================

/**
 * 优化后的滚动监听函数 - 批量获取所有元素位置
 * @param scrollTop 当前滚动位置
 */
async function updateActiveCategoryByScroll(scrollTop: number) {
	if (!instance?.proxy || !categoryList.value.length || isScrolling.value) return

	try {
		// 批量获取所有分类标题的位置
		const promises = categoryList.value.map((category) =>
				getOffsetTopInParent(instance, `category-title-${category.id}`, 'goods-scroll-view')
		)

		const positions = await Promise.all(promises)

		// 找到当前可见的分类
		for (let i = 0; i < positions.length; i++) {
			const currentTop = positions[i]
			const nextTop = positions[i + 1] ?? Infinity
			const category = categoryList.value[i]

			// 如果当前分类的顶部在可视区域内（考虑一些偏移量）
			// 或者当前分类即将进入可视区域
			if (currentTop <= 100 && nextTop > 50) {
				if (currentCategoryId.value !== category.id) {
					currentCategoryId.value = category.id ?? undefined
				}
				break
			}
		}
	} catch (error) {
		console.error('获取元素位置失败:', error)
	}
}

/**
 * 商品列表滚动事件
 * @param event 滚动事件对象
 */
function onGoodsScroll(event: any) {
	if (isScrolling.value) return

	const scrollTop = event.detail.scrollTop
	// 使用防抖，避免频繁计算
	if (scrollTimeout.value) {
		clearTimeout(scrollTimeout.value)
	}
	scrollTimeout.value = setTimeout(() => {
		updateActiveCategoryByScroll(scrollTop)
	}, 50)
}

/**
 * 点击分类标签滚动到对应位置
 * @param categoryId 目标分类ID
 */
function scrollToCategory(categoryId: number) {
	if (!categoryId) return

	// 设置滚动状态，避免滚动事件干扰
	isScrolling.value = true

	// 更新选中状态
	currentCategoryId.value = categoryId
	scrollIntoViewId.value = `category-${categoryId}`

	// 滚动完成后重置状态
	setTimeout(() => {
		isScrolling.value = false
		// 清空 scrollIntoViewId，避免干扰后续滚动
		scrollIntoViewId.value = ''
	}, 500) // 比动画时间长一点
}

// ==================== 商品弹窗相关 ====================

const good = ref<addCommodityTNew>({} as addCommodityTNew) // 当前选中的商品
const goodPopupRef = ref() // 商品详情弹窗引用

// 规格选择相关
const active1 = ref<number|null>(null) // 选中的第一个规格ID
const active2 = ref<number|null>(null) // 选中的第二个规格ID
const specId1 = ref<number>(0) // 第一个规格ID（存储用）
const specId2 = ref<number>(0) // 第二个规格ID（存储用）
const price = ref<number>(0) // 当前单价
const showPrice = ref<number>(0) // 显示的价格（冗余字段）
const count = ref<number>(0) // 当前选择的数量

// 计算最终价格
const totalPrice = computed(() => {
	// 价格 = 单价 × 数量
	return (price.value || 0) * (count.value || 0)
})

// 构建订单详情数据
const formDataTem = computed<DetailOrder>(() => {
	return {
		id: undefined,
		orderNo: undefined,
		specInventoryId: good.value.inventory,
		goodsId: good.value.id!,
		specId: [specId1.value, specId2.value].filter(id => id > 0), // 过滤掉0值
		num: count.value,
		price: totalPrice.value,
	}
})

/**
 * 打开商品详情弹窗
 * @param item 商品对象
 * @param num 当前数量
 */
function handleStepperChange(item: addCommodityTNew, num: number) {
	console.log('打开弹窗 - 商品:', item.name, '数量:', num)
	// 如果数量为0，直接从购物车移除
	good.value = {...item, num: num}
	console.log('商品详情:', item)

	// 设置第一个规格（价格相关）
	if (item.specificationGroups && item.specificationGroups.length > 0) {
		const firstGroup = item.specificationGroups[0]
		if (firstGroup.specifications && firstGroup.specifications.length > 0) {
			const firstSpec = firstGroup.specifications[0]
			active1.value = firstSpec.id!
			specId1.value = firstSpec.id!
			price.value = firstSpec.originalPrice || 0
			showPrice.value = firstSpec.originalPrice || 0
		}
	}

	// 设置第二个规格（备注，没有价格）
	if (item.specificationGroups && item.specificationGroups.length > 1) {
		const secondGroup = item.specificationGroups[1]
		if (secondGroup.specifications && secondGroup.specifications.length > 0) {
			const secondSpec = secondGroup.specifications[0]
			active2.value = secondSpec.id!
			specId2.value = secondSpec.id!
			// 备注规格不设置价格
		}
	}

	count.value = num

	console.log('初始化状态:', {
		price: price.value,
		showPrice: showPrice.value,
		count: count.value,
		specId1: specId1.value,
		specId2: specId2.value
	})

	goodPopupRef.value.open()
}

/**
 * 从购物车移除商品
 * @param goodsId 商品ID
 */
function removeFromCart(goodsId: number) {
	if (!formData.value.detailList) return

	formData.value = {
		...formData.value,
		detailList: formData.value.detailList.filter(item => item.goodsId !== goodsId)
	}

	// 同时重置商品列表中对应商品的数量为1（或者0，根据需求）
	const goodsItem = goodsList.value.flatMap(category =>
			category.list.filter(goods => goods.id === goodsId)
	)[0]

	if (goodsItem) {
		goodsItem.num = 0
	}

	uni.showToast({
		title: '已从购物车移除',
		icon: 'none'
	})
}

/**
 * 选择规格
 * @param item 规格项
 * @param type 规格类型（1:价格规格，2:备注规格）
 */
function handleSpcifcation(item: any, type: number) {
	console.log('选择规格 - 类型:', type, '规格:', item)

	if (type === 1) {
		// 价格相关的规格
		active1.value = item.id
		specId1.value = item.id
		price.value = item.originalPrice || 0
		showPrice.value = item.originalPrice || 0
	} else {
		// 备注规格，没有价格
		active2.value = item.id
		specId2.value = item.id
		// 不修改 price 和 showPrice
	}

	console.log('规格选择后:', {
		price: price.value,
		showPrice: showPrice.value,
		count: count.value,
		total: price.value * count.value
	})
}

// ==================== 购物车相关 ====================

// 购物车数据（订单预览）
const formData = ref<PayOrder>({
	userOrderNo:'',
	totalAmount: 0,
	orderType: 2,
	actualAmount: 0,
	couponId: undefined,
	deliveryType: undefined,
	detailList: [],
	discountAmount: 0,
	expireTime: undefined,
	orderStatus: undefined,
	packageId: undefined,
	payType: 0,
	pickCode: undefined,
	roomId: undefined,
	storeId: useAppStore().storeId!,
})

// 计算购物车商品数量（排除数量为0的商品）
const goodsNumber = computed(() => {
	if (formData.value && formData.value.detailList.length > 0) {
		// 过滤掉数量为0的商品（理论上不会存在，但以防万一）
		const validItems = formData.value.detailList.filter(item => item.num > 0)
		return validItems.length
	}
	return 0
})

// 计算购物车商品总价
const goodsPrice = computed(() => {
	if (formData.value && formData.value.detailList.length > 0) {
		return formData.value.detailList.reduce((acc, item) => {
			console.log('计算商品总价:',item.price)
			return acc + item.price * item.num
		}, 0)
	}
	return 0
})

/**
 * 确认添加商品到购物车（从弹窗确认）
 */
function handleConfirm() {
	console.log('确认添加前 - 状态:', {
		price: price.value,
		count: count.value,
		total: totalPrice.value,
		specId1: specId1.value,
		specId2: specId2.value,
		good: good.value.name
	})

	// 如果数量为0，则移除商品
	if (count.value === 0) {
		removeFromCart(good.value.id!)
		goodPopupRef.value.close()
		resetPopupState()
		return
	}

	const newItem = {
		id: undefined,
		orderNo: undefined,
		specInventoryId: good.value.inventory,
		goodsId: good.value.id!,
		specId: [specId1.value, specId2.value].filter(id => id > 0),
		num: count.value,
		price: totalPrice.value,
	}

	console.log('新商品数据:', newItem)

	// 检查购物车中是否已存在相同规格的商品
	const existingIndex = formData.value.detailList?.findIndex(item =>
			item.goodsId === newItem.goodsId &&
			JSON.stringify(item.specId) === JSON.stringify(newItem.specId)
	) ?? -1

	if (existingIndex !== -1 && formData.value.detailList) {
		// 更新现有商品的数量和价格
		const updatedList = [...formData.value.detailList]
		updatedList[existingIndex] = {
			...updatedList[existingIndex],
			num: newItem.num,
			price: newItem.price
		}
		formData.value = {
			...formData.value,
			detailList: updatedList
		}
	} else {
		// 添加新商品
		formData.value = {
			...formData.value,
			detailList: formData.value.detailList ?
					[...formData.value.detailList, newItem] :
					[newItem]
		}
	}

	// 更新商品列表中对应商品的数量
	const goodsItem = goodsList.value.flatMap(category =>
			category.list.filter(goods => goods.id === good.value.id)
	)[0]

	if (goodsItem) {
		goodsItem.num = count.value
	}

	console.log('购物车数据:', formData.value)

	// 关闭弹窗并重置状态
	goodPopupRef.value.close()
	resetPopupState()
}

/**
 * 重置弹窗状态
 */
function resetPopupState() {
	active1.value = null
	active2.value = null
	specId1.value = 0
	specId2.value = 0
	price.value = 0
	showPrice.value = 0
	count.value = 0
	good.value = {} as addCommodityTNew
}

/**
 * 处理商品列表中的数量变化（直接加减，不经过弹窗）
 * @param item 商品对象
 * @param num 新数量
 */
function handleGoodsStepperChange(item: addCommodityTNew, num: number) {
	console.log('商品数量变化 - 商品:', item.name, '数量:', num)

	// 如果数量为0，直接从购物车移除
	if (num === 0) {
		removeFromCart(item.id!)
		return
	}

	// 更新商品列表中显示的数量
	item.num = num

	// 查找购物车中是否已存在该商品（简化处理：只比较goodsId，不考虑规格）
	const existingIndex = formData.value.detailList?.findIndex(cartItem =>
			cartItem.goodsId === item.id
	) ?? -1

	if (existingIndex !== -1 && formData.value.detailList) {
		// 更新现有商品的数量和价格
		const updatedList = [...formData.value.detailList]

		// 计算单价（假设价格不变，只更新数量）
		const unitPrice = updatedList[existingIndex].price / item.num

		updatedList[existingIndex] = {
			...updatedList[existingIndex],
			num: num,
			price: unitPrice * num
		}

		formData.value = {
			...formData.value,
			detailList: updatedList
		}
	} else {
		// 购物车中不存在，添加新商品
		// 这里需要构建一个默认的商品规格
		console.log('商品：',item)
		const newItem = {
			id: undefined,
			orderNo: undefined,
			specInventoryId: item.inventory,
			goodsId: item.id!,
			// 默认选择第一个规格（如果有）
			specId: item.specificationGroups && item.specificationGroups.length > 0
					? [item.specificationGroups[0].specifications?.[0]?.id].filter(id => id > 0)
					: [],
			num: num,
			price: item.originalPrice * num,
		}

		formData.value = {
			...formData.value,
			detailList: formData.value.detailList ?
					[...formData.value.detailList, newItem] :
					[newItem]
		}
	}

	console.log('更新后的购物车:', formData.value)
}

/**
 * 去结算
 */
async function handleGoToPay(){
	// 存储购物车数据
	try {
		await uni.setStorage({key:'cartData', data:formData.value})
		// TODO 跳转到支付页面
		uni.navigateTo({url:'/pages/order/goods/PageGoodsCheckout'})
	}catch (e){
		console.error('存储购物车数据失败:',e)
	}
}

// ==================== 生命周期 ====================
onLoad(async (option) => {
	if (option && option.orderNo){
		formData.value.userOrderNo = option.orderNo
	}
	const {top, height} = uni.getMenuButtonBoundingClientRect()
	cassVars.value = {paddingTop: top, height}
	await fetchCommodityCategoryList()
	await fetchGoodsList()
})
</script>

<template>
	<!-- 顶部导航栏 -->
	<navbar title="商品点单"></navbar>
	<view class="container" :style="{
		height: `calc(100vh - ${cassVars.paddingTop}px - ${cassVars.height}px)`
	}">
		<!-- 购物车图标（顶部右侧） -->
		<view class="shop-card-box">
			<image :src="ImageInfo.shopCard" mode="aspectFit"></image>
			<uni-badge class="uni-badge-left-margin" text="1" absolute="rightTop" size="small">
				<view class="box">
					<text class="box-text">已点</text>
				</view>
			</uni-badge>
		</view>

		<!-- 分类标签 - 横向滚动 -->
		<scroll-view :scroll-x="true" class="tag">
			<view class="tag-wrapper">
				<view
						class="tag-item"
						:class="[item.id === currentCategoryId ? 'active' : '']"
						v-for="item in categoryList"
						:key="item.id!"
						@click="scrollToCategory(item.id!)"
				>
					<text>{{ item.name }}</text>
				</view>
			</view>
		</scroll-view>

		<!-- 商品列表 - 支持锚点跳转和滚动监听 -->
		<scroll-view
				:scroll-y="true"
				class="goods-list-box"
				:scroll-into-view="scrollIntoViewId"
				:scroll-with-animation="true"
				:style="{
				height: `calc(100vh - ${cassVars.paddingTop}px - ${cassVars.height}px - 85px - 77px)`
			}"
				@scroll="onGoodsScroll"
				scroll-id="goods-scroll-view"
				id="goods-scroll-view"
		>
			<view
					v-for="item in goodsList"
					:key="item.categoryId"
					:id="`category-${item.categoryId}`"
					class="category-section"
			>
				<!-- 分类标题，用于定位 -->
				<view
						:id="`category-title-${item.categoryId}`"
						class="category-title"
						:style="{height: '35px', lineHeight: '35px', fontSize: '20px'}"
				>
					{{ item.name }}
				</view>

				<!-- 商品列表 -->
				<view class="goods">
					<!-- 空状态提示 -->
					<view v-if="item.list.length === 0" class="empty-goods">
						<text>暂无商品</text>
					</view>
					<template v-else>
						<view
								class="goods-item"
								v-for="goods in item.list"
								:key="goods.id"
								:id="`goods-${goods.id}`"
						>
							<view @click.stop="handleStepperChange(goods, goods.num)">
								<!-- 商品图片 -->
								<image :src="goods.imgUri[0]" mode="aspectFit"
											 class="aspectFit"
											 v-if="goods.imgUri  && goods.imgUri.length > 0"
								></image>
								<view class="aspectFit-error">暂无图片</view>
								<!-- 支持余额支付标签 -->
								<view class="is-balance-pay" v-if="goods.balancePay === 1">
									支持余额
								</view>
								<!-- 商品名称和销量 -->
								<view class="goods-name">
									<view class="name">{{ goods.name }}</view>
									<view class="sales-num">已售{{ goods.salesNum || 0 }}</view>
								</view>
								<!-- 价格区域 -->
								<view class="price-box">
									<view class="vip" v-if="goods.memberDiscount === 1">
										<view class="tag">vip</view>
										<view class="price">
											{{ goods.discountedPrice }}
										</view>
									</view>
									<view class="pr">
										<text>原价</text>
										<text class="original-price">￥{{ goods.originalPrice }}</text>
									</view>
								</view>
							</view>
							<!-- 数量调整器 -->
							<view style="width: 100%;display: flex;justify-content: flex-end">
								<my-stepper
										:model-value="goods.num"
										minus-class="minus-class"
										plus-class="plus-class"
										border-color="transparent"
										:custom-style="{'background-color':'transparent'}"
										input-width="20px"
										@change.stop="handleGoodsStepperChange(goods,$event)"
								></my-stepper>
							</view>
						</view>
					</template>
				</view>
			</view>
		</scroll-view>

		<!-- 底部购物车 -->
		<view class="card-goods">
			<view class="card-goods-icon">
				<image :src="ImageInfo.shopCard" mode="aspectFit"></image>
				<uni-badge class="uni-badge-left-margin" absolute="rightTop" size="small">
					<view class="top-right">{{ goodsNumber }}</view>
				</uni-badge>
			</view>
			<view class="card-number">
				<view class="count">总计：<text>{{ goodsPrice }}</text></view>
				<view class="count-number">商品数量：{{ goodsNumber }}</view>
			</view>
			<view class="card-button" @click="handleGoToPay">
				去结算
			</view>
		</view>

		<!-- 商品详情弹窗（底部弹出） -->
		<uni-popup ref="goodPopupRef" type="bottom">
			<view class="popup-box">
				<!-- 关闭按钮 -->
				<view class="close">
					<uni-icons type="closeempty" size="28" @click="goodPopupRef.close()"></uni-icons>
				</view>
				<!-- 弹窗头部：商品图片和基本信息 -->
				<view class="header">
					<image :src="good.imgUri[0]" mode="aspectFit"
								 class="aspectFit"
								 v-if="good.imgUri  && good.imgUri.length > 0"
					></image>
					<view class="aspectFit-error">暂无图片</view>
					<view class="goods-name">
						<view class="name">{{ good.name }}</view>
						<view class="price-munber">
							<view class="price">
								{{ price }}&nbsp;/&nbsp;{{ good.unit }}
							</view>
							<my-stepper
									:model-value="good.num"
									minus-class="minus-class"
									plus-class="plus-class"
									border-color="transparent"
									input-bg-color="transparent"
									:custom-style="{'background-color':'transparent'}"
									input-width="20px"
									@change="(e) => count = e"
									:min="0"
							></my-stepper>
						</view>
					</view>
				</view>
				<!-- 规格选择区域 -->
				<view class="specification">
					<view>规格</view>
					<view class="specification-list" v-if="good && good.specificationGroups">
						<view class="specification-item" v-for="item in good.specificationGroups[0].specifications" :key="item.id"
									@click="handleSpcifcation(item,1)"
									:class="[active1 === item.id ? 'active' : '']"
						>
							{{JSON.parse(item.name)}}{{good.specificationGroups[0].name}}
						</view>
					</view>
				</view>
				<!-- 备注选择区域 -->
				<view class="specification">
					<view>备注</view>
					<view class="specification-list" v-if="good && good.specificationGroups">
						<template v-for="(item,index) in good.specificationGroups" :key="item.id">
							<view class="specification-item"
										:class="[active2 === item.id ? 'active' : '']"
										@click="handleSpcifcation(item,2)"
										v-if="index !== 0"
							>
								<template v-if="index !== 0">
									{{item.name}}
								</template>
							</view>
						</template>
					</view>
				</view>
				<!-- 确认按钮 -->
				<view class="footer">
					<view class="confirm" @click="handleConfirm">确定</view>
				</view>
			</view>
		</uni-popup>
	</view>
</template>

<style lang="scss" scoped>
.container {
	width: 100vw;
	box-sizing: border-box;
	background: #f5f5f5;
	display: flex;
	flex-direction: column;

	.shop-card-box {
		height: 40px;
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: flex-end;
		padding-right: 20px;
		box-sizing: border-box;
		position: relative;
		background: #FDF100;

		image {
			width: 20px;
			height: 20px;
		}

		.box-text {
			font-size: 12px;
			font-weight: bold;
			margin-left: 5px;
		}
	}

	/* 分类标签 */
	.tag {
		width: 100%;
		white-space: nowrap;
		background: #ffffff;

		.tag-wrapper {
			display: inline-flex;
			padding: 10px 20px;
			gap: 10px;
			box-sizing: border-box;

			.tag-item {
				display: inline-block;
				flex-shrink: 0;
				padding: 2px 10px;
				border-radius: 20px;
				background: #f5f5f5;
				font-size: 14px;
				color: #808080;
				transition: all 0.3s;

				text {
					white-space: nowrap;
				}

				&.active {
					color: #333;
					font-size: 16px;
					background: #fdf100;
					box-shadow: 1px 2px 5px rgba(0, 0, 0, 0.4);
				}
			}
		}
	}

	/* 商品列表 */
	.goods-list-box {
		flex: 1;
		width: 100%;
		padding: 15px 8px;
		box-sizing: border-box;

		.category-section {
			margin-bottom: 10px;

			.category-title {
				height: 35px;
				line-height: 35px;
				font-size: 20px;
				font-weight: bold;
				padding-left: 5px;
				background: #f5f5f5;
				position: sticky;
				top: 0;
				z-index: 5;
			}
		}

		.goods {
			width: 100%;
			display: grid;
			gap: 9px;
			grid-template-columns: repeat(2, 1fr);
			justify-content: space-between;

			.goods-item {
				position: relative;
				min-height: 240px;
				width: 100%;
				padding: 16px 12px;
				box-sizing: border-box;
				box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
				border-radius: 8px;
				background: #ffffff;

				&:active {
					opacity: 0.8;
				}

				.aspectFit, .aspectFit-error {
					width: 100%;
					height: 178px;
					border-radius: 5px;
				}

				.aspectFit-error {
					background: #f3f3f3;
					text-align: center;
					line-height: 178px;
					font-size: 12px;
					color: #000000;
				}

				.is-balance-pay {
					position: absolute;
					left: 0;
					top: 0;
					width: 56px;
					height: 20px;
					opacity: 1;
					border-radius: 0 0 8px 0;
					font-size: 12px;
					letter-spacing: 0;
					text-align: center;
					line-height: 20px;
					background: rgba(253, 241, 0, 1);
				}

				.goods-name {
					display: flex;
					align-items: center;
					justify-content: space-between;
					font-size: 14px;
					margin: 9px 0 4px 0;
					color: #000000;

					.sales-num {
						color: #A6A6A6;
						font-size: 10px;
					}
				}

				.price-box {
					margin-bottom: 3px;
					width: 100%;
					display: flex;
					align-items: flex-end;
					height: 25px;
					gap: 10px;

					.vip {
						display: flex;
						align-items: flex-end;
						justify-content: left;

						.tag {
							color: #FFC300;
							border: 1px solid #FF8D1A;
							border-radius: 10px;
							font-size: 10px;
							padding: 2px 8px;
							box-sizing: border-box;
							margin-right: 3px;
							line-height: 1;
						}

						.price {
							font-size: 21px;
							color: #FC4848;
							line-height: 1;

							&:before {
								content: '￥';
								font-size: 12px;
							}
						}
					}

					.pr {
						font-size: 12px;

						.original-price {
							font-size: 10px;
							color: #FF5733;
						}
					}
				}

				:deep(.plus-class), :deep(.minus-class) {
					width: 20px;
					height: 20px;
					border-radius: 50%;
					display: flex;
					align-items: center;
					justify-content: center;
					background: #EEEEEE;
				}

				:deep(.plus-class) {
					background: #fdf100;
				}
			}

			.empty-goods {
				grid-column: span 2;
				height: 100px;
				display: flex;
				align-items: center;
				justify-content: center;
				color: #999;
				font-size: 14px;
			}
		}
	}

	.card-goods {
		width: 100%;
		height: 77px;
		background: #ffffff;
		padding: 19px 15px;
		box-sizing: border-box;
		display: grid;
		align-items: center;
		grid-template-columns: 37px 1fr 1fr;
		gap: 15px;
		.card-goods-icon {
			width: 37px;
			height: 37px;
			border-radius: 50%;
			background: #fdf100;
			display: flex;
			align-items: center;
			justify-content: center;
			position: relative;
			margin-right: 15px;
			image {
				width: 16px;
				height: 16px;
			}
			.top-right {
				position: absolute;
				right: -10px;
				top: -27px;
				width: 12px;
				height: 12px;
				font-size: 10px;
				background: rgba(255, 255, 255, 1);
				border: 1px solid rgba(253, 241, 0, 1);
				color: rgba(255, 87, 51, 1);
				border-radius: 50%;
				display: flex;
				align-items: center;
				justify-content: center;
				font-weight: bold;
			}
		}
		.card-number {
			width: 100%;
			height: 39px;
			display: flex;
			align-items: start;
			flex-direction: column;
			justify-content: space-around;
			.count {
				font-size: 13px;
				color: rgba(51, 51, 51, 1);
				& > text {
					font-size: 12px;
					color: rgba(238, 10, 36, 1);
				}
			}
			.count-number {
				font-size: 12px;
				color: rgba(147, 147, 147, 1);
			}
		}
		.card-button {
			width: 100px;
			height: 39px;
			display: flex;
			align-items: center;
			justify-content: center;
			background: #fdf100;
			font-size: 16px;
			color: rgba(51, 51, 51, 1);
			border-radius: 8px;
			margin-left: auto;
		}
	}
}

.popup-box {
	width: 100vw;
	height: 50vh;
	padding: 21px 20px;
	box-sizing: border-box;
	position: relative;
	background: linear-gradient(180deg, rgba(255, 246, 61, 1) 0%, rgba(245, 245, 245, 1) 100%);

	.close {
		position: absolute;
		right: 20px;
		top: 21px;
	}

	.header {
		width: 100%;
		height: 96px;
		display: flex;
		align-items: center;

		image, .aspectFit-error {
			width: 96px;
			height: 96px;
			border-radius: 5px;
			margin-right: 10px;
		}

		.aspectFit-error {
			background: #f3f3f3;
			text-align: center;
			line-height: 96px;
			font-size: 12px;
			color: #000000;
		}
		.goods-name {
			display: flex;
			flex: 1;
			flex-direction: column;
			justify-content: space-around;
			height: 100%;
		}
		.price-munber {
			display: flex;
			align-items: center;
			justify-content: space-between;
			.price {
				font-size: 21px;
				color: #FC4848;
				line-height: 1;
				&:before {
					content: '￥';
					font-size: 12px;
				}
			}
			:deep(.plus-class), :deep(.minus-class) {
				width: 20px;
				height: 20px;
				border-radius: 50%;
				display: flex;
				align-items: center;
				justify-content: center;
				background: #EEEEEE;
			}

			:deep(.plus-class) {
				background: #fdf100;
			}
		}
	}
	.specification {
		width: 100%;
		height: auto;
		margin-bottom: 20px;
		box-sizing: border-box;
		& > view:first-child{
			margin-bottom: 10px;
		}
		.specification-list {
			display: grid;
			grid-template-columns: repeat(4, 1fr);
			grid-template-rows: repeat(3, auto);
			gap: 10px;
			align-items: center;
			justify-content: space-around;
			.specification-item {
				width: 100%;
				height: 36px;
				display: flex;
				align-items: center;
				justify-content: center;
				font-size: 14px;
				border-radius: 8px;
				color: #666666;
				background: #F7F7F7;
				&.active {
					background: #fdf100;
					color: #333;
				}
			}
		}
	}
	.footer {
		width: 100%;
		display: flex;
		align-items: center;
		justify-content: flex-end;
		.confirm {
			width: 165px;
			height: 44px;
			border-radius: 8px;
			display: flex;
			align-items: center;
			justify-content: center;
			background: linear-gradient(90deg, rgba(255, 242, 128, 1) 0%, rgba(255, 244, 140, 1) 100%, rgba(255, 230, 0, 1) 100%);
		}
	}
}
</style>