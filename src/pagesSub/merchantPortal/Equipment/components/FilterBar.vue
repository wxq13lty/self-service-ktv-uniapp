<script setup lang="ts">
import { ref } from 'vue'

defineProps({
	venueList: { type: Array, default: () => [] },
	typeList: { type: Array, default: () => [] }
})

const emits = defineEmits(['change'])

const activeDropdown = ref('') // 'venue' | 'type' | ''

const currentVenue = ref('')
const selectedVenueName = ref('全部场地')

const currentType = ref('')
const selectedTypeName = ref('全部类型')

function toggleDropdown(type: string) {
	if (activeDropdown.value === type) {
		activeDropdown.value = ''
	} else {
		activeDropdown.value = type
	}
}

function closeDropdown() {
	activeDropdown.value = ''
}

function selectVenue(val: string, name: string) {
	currentVenue.value = val
	selectedVenueName.value = name
	activeDropdown.value = ''
	emitChange()
}

function selectType(val: string, name: string) {
	currentType.value = val
	selectedTypeName.value = name
	activeDropdown.value = ''
	emitChange()
}

function emitChange() {
	emits('change', {
		venue: currentVenue.value,
		type: currentType.value
	})
}
</script>

<template>
	<view class="filter-row">
		<view class="filter-wrapper long">
			<view class="filter-item" @click.stop="toggleDropdown('venue')">
				<text>{{ selectedVenueName }}</text>
				<view class="arrow-down" :class="{ rotated: activeDropdown === 'venue' }" />
			</view>
			<view v-if="activeDropdown === 'venue'" class="dropdown-options">
				<view class="option-item" :class="{ active: currentVenue === '' }" @click.stop="selectVenue('', '全部场地')">
					全部场地
				</view>
				<view v-for="(item, index) in venueList" :key="index" class="option-item"
					:class="{ active: currentVenue === item }" @click.stop="selectVenue(item, item)">
					{{ item }}
				</view>
			</view>
		</view>

		<view class="filter-wrapper short">
			<view class="filter-item" @click.stop="toggleDropdown('type')">
				<text>{{ selectedTypeName }}</text>
				<view class="arrow-down" :class="{ rotated: activeDropdown === 'type' }" />
			</view>
			<view v-if="activeDropdown === 'type'" class="dropdown-options">
				<view class="option-item" :class="{ active: currentType === '' }" @click.stop="selectType('', '全部类型')">
					全部类型
				</view>
				<view v-for="(item, index) in typeList" :key="index" class="option-item"
					:class="{ active: currentType === item.name }" @click.stop="selectType(item.name, item.name)">
					{{ item.name }}
				</view>
			</view>
		</view>

		<view v-if="activeDropdown" class="dropdown-mask" @click="closeDropdown" />
	</view>
</template>

<style lang="scss" scoped>
.filter-row {
	display: flex;
	justify-content: space-between;
	margin-top: 20px;
	margin-bottom: 12px;
	position: relative;
	z-index: 10; // 保证下拉菜单在最上层，但不超过底部导航

	.filter-wrapper {
		position: relative;

		&.long {
			width: 45%;
		}

		&.short {
			width: 35%;
		}

		.filter-item {
			height: 25px;
			background: #FFF;
			border: 1px solid #CCC;
			border-radius: 4px;
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 0 9px;
			font-size: 12px;
			color: #333;
			position: relative;
			z-index: 12; // 高于遮罩

			.arrow-down {
				width: 0;
				height: 0;
				border-left: 4px solid transparent;
				border-right: 4px solid transparent;
				border-top: 4px solid #666;
				transition: transform 0.3s;

				&.rotated {
					transform: rotate(180deg);
				}
			}
		}

		.dropdown-options {
			position: absolute;
			top: 28px;
			left: 0;
			width: 100%;
			background: #FFF;
			border: 1px solid #EEE;
			border-radius: 4px;
			box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
			z-index: 12;
			max-height: 200px;
			overflow-y: auto;

			.option-item {
				padding: 8px 10px;
				font-size: 12px;
				color: #666;
				border-bottom: 1px solid #f5f5f5;

				&:last-child {
					border-bottom: none;
				}

				&.active {
					color: #FFC300;
					background: #FFFBE6;
				}
			}
		}
	}
}

.dropdown-mask {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 11;
	background: transparent;
}
</style>