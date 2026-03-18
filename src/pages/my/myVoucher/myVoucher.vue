<script setup lang="ts">
import { computed, ref } from 'vue'
import CouponCard from '@/components/CouponCard/CouponCard.vue'
import Navbar from '@/components/navbar/navbar.vue'

// 当前激活的 tab 索引 (0:可使用, 1:已使用, 2:已过期)
const currentTab = ref(0)

const tabList = ref([
	{ name: '可使用', value: 1 },
	{ name: '已使用', value: 2 },
	{ name: '已过期', value: 3 }
])

// 模拟所有后台数据
const allCoupons = [
	// =======================
	// --- 可使用 (status: 1) ---
	// =======================
	{
		status: 1,
		type: 'money',
		value: '40',
		unit: '¥',
		condition: '满99元可用 每日限1张',
		title: '满减券',
		subtitle: '平台通用',
		validDate: '2025.11.12',
		rule: '节假日不可用',
		tagText: '满减券',
		limitRule: '' // 无规则情况
	},
	{
		status: 1,
		type: 'product',
		imageUrl: 'https://img.js.design/assets/img/65a740a67b5ead1b5f65bbbb.webp',
		condition: 'MIC KTV',
		title: '商品券',
		subtitle: '暖想KTV大学城店',
		validDate: '2025.11.12',
		rule: '节假日可用',
		tagText: '商品券',
		limitRule: '规则：限小包、中包可用' // 【带规则情况】
	},
	{
		status: 1,
		type: 'time',
		value: '1',
		unit: '小时',
		unitPosition: 'right',
		condition: '满99元可用 每日限1张',
		title: '加时券',
		subtitle: '平台通用',
		validDate: '2025.12.30',
		rule: '节假日不可用',
		tagText: '加时券',
		limitRule: '规则：仅限晚场使用' // 【带规则情况】
	},

	// =======================
	// --- 已使用 (status: 2) ---
	// =======================
	{
		status: 2,
		type: 'product',
		value: 'MIC',
		imageUrl: 'https://img.js.design/assets/img/65a740a67b5ead1b5f65bbbb.webp',
		condition: 'MIC KTV',
		title: '商品券',
		subtitle: '暖想KTV大学城店',
		validDate: '2025.11.12',
		rule: '节假日可用',
		tagText: '商品券',
		limitRule: '规则：限小包、中包可用' // 【带规则情况】
	},
	{
		status: 2,
		type: 'money',
		value: '99',
		unit: '¥',
		condition: '满299元可用',
		title: '满减券',
		subtitle: '平台通用',
		validDate: '2025.10.01',
		rule: '节假日不可用',
		tagText: '满减券',
		limitRule: '' // 无规则情况
	},
	{
		status: 2,
		type: 'time',
		value: '3',
		unit: '小时',
		unitPosition: 'right',
		condition: '满300元可用',
		title: '加时券',
		subtitle: '平台通用',
		validDate: '2025.09.15',
		rule: '节假日不可用',
		tagText: '加时券',
		limitRule: '规则：限大包可用' // 【带规则情况】
	},

	// =======================
	// --- 已过期 (status: 3) ---
	// =======================
	{
		status: 3,
		type: 'time',
		value: '2',
		unit: '小时',
		unitPosition: 'right',
		condition: '满199元可用',
		title: '加时券',
		subtitle: '平台通用',
		validDate: '2024.01.01',
		rule: '节假日不可用',
		tagText: '加时券',
		limitRule: '规则：限中包以上可用' // 【带规则情况】
	},
	{
		status: 3,
		type: 'money',
		value: '40',
		unit: '¥',
		condition: '新人专享',
		title: '满减券',
		subtitle: '仅限首单',
		validDate: '2023.11.12',
		rule: '全通用',
		tagText: '满减券',
		limitRule: '' // 无规则情况
	}
]
// 计算属性：根据当前 Tab 自动筛选数据
const filteredList = computed(() => {
	// tabList[currentTab.value].value 获取当前选中的 status 值 (1, 2, 3)
	const targetStatus = tabList.value[currentTab.value].value
	return allCoupons.filter(item => item.status === targetStatus)
})

function changeTab(index: number) {
	currentTab.value = index
}
</script>

<template>
	<Navbar title="我的卡券" :back="true" />

	<view class="switchTab">
		<view v-for="(item, index) in tabList" :key="index" class="tab-item" @click="changeTab(index)">
			<text class="tab-text" :class="{ active: currentTab === index }">{{ item.name }}</text>
			<view v-if="currentTab === index" class="tab-line" />
		</view>
	</view>

	<view class="page-wrapper">
		<view class="content">
			<view class="coupon-list-container">
				<template v-for="(item, index) in filteredList" :key="index">
					<CouponCard :type="item.type" :status="item.status" :value="item.value" :unit="item.unit"
						:unit-position="item.unitPosition" :condition="item.condition" :title="item.title" :subtitle="item.subtitle"
						:limit-rule="item.limitRule" :valid-date="item.validDate" :rule="item.rule" :tag-text="item.tagText"
						:image-url="item.imageUrl" />
				</template>

				<view v-if="filteredList.length === 0" style="padding: 40px; text-align: center; color: #999;">
					暂无相关卡券
				</view>
			</view>
		</view>
	</view>
</template>

<style lang="scss">
page {
	background: rgba(245, 245, 245, 1);
}
</style>

<style lang="scss" scoped>
/* Tab 样式保持不变 */
.switchTab {
	height: 44px;
	background: $uni-color-yellow;
	box-sizing: border-box;
	padding: 0 51px;
	display: flex;
	align-items: center;
	justify-content: space-between;

	.tab-item {
		height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		position: relative;

		.tab-text {
			font-size: 16px;
			font-weight: 400;
			color: $uni-color-midulle-gray;
			line-height: 1.2;
			margin-bottom: 6px;
			transition: color 0.2s;

			&.active {
				color: $uni-color-black;
			}
		}

		.tab-line {
			width: 120%;
			height: 2px;
			background-color: rgba(56, 56, 56, 1);
			border-radius: 2px;
		}
	}
}

.page-wrapper {
	background-color: transparent;
	box-sizing: border-box;
	padding-bottom: calc(env(safe-area-inset-bottom) + $tabbar-height + 15px);
	position: relative;
	z-index: 2;
	display: flex;
	flex-direction: column;
	box-sizing: border-box;
	padding: 8px;

	.content {
		padding-top: 12px;
		background-color: #fff;
		border-radius: 8px;
		box-sizing: border-box;
		padding: 0 8px;

		.coupon-list-container {
			width: 100%;
		}
	}
}
</style>