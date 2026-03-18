<script setup lang="ts">

import {formatDate} from "@/utils/initTimer";
import type {DepositDetailItem} from "@/api/types/deposit";
const props = defineProps({
	details: {
		type: Array<DepositDetailItem>,
		required: true
	},
	nickname: {
		type: String,
	},
	expireTime: {
		type: String,
		required: true
	},
	isNumberBox: {
		type: Boolean,
		default: true
	}
})
const emits = defineEmits(['change'])
function handNumber(e:number,id:number|undefined) {
	emits('change',e,id)
}
</script>

<template>
	<view class="card-box">
		<view class="card">
			<view class="title"><text>{{props.nickname}}</text> <text class="count">共{{props.details.length}}条</text></view>
			<view class="line"></view>
			<view class="item" v-for="item in props.details" :key="item.id">
				<image mode="aspectFit" :src="item?.imgUri?.[0]"></image>
				<view class="content">
					<view class="goodsName"><text>{{item.goodsName}} {{item?.specNames?.[0]}} </text><view class="text">瓶</view></view>
					<view class="expireTime">到期：{{formatDate(props.expireTime, false)}}</view>
				</view>
				<view class="total">
					<view class="total-number">剩余 {{item.remainingNum}}瓶 </view>
					<!--						进步器-->
					<uni-number-box v-if="props.isNumberBox" @change="(e:number)=>handNumber(e,item.id)" v-model="item.totalNum" :min="0"></uni-number-box>
				</view>
			</view>
			<view class="line"></view>
		</view>
	</view>
</template>

<style scoped lang="scss">
.card-box {
	width: 100vw;
	padding: 0 10px;
	box-sizing: border-box;
}
.card {
	width: 100%;
	height: auto;
	padding: 14px;
	box-sizing: border-box;
	margin-top: 16px;
	border-radius: 8px;
	background: white;
	position: relative;
	left: 0;
	right: 0;
	.title {
		font-size: 16px;
		color: #000;
		display: flex;
		justify-content: space-between;
		align-items: center;
		.count{
			font-size: 14px;
			color: #999999;
		}
	}
	.line{
		width: 100%;
		height: 1px;
		background: #CCCCCC;
		margin: 10px 0;
	}
	.item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		height: 64px;
		&> image {
			min-width: 60px;
			max-width: 60px;
			height: 60px;
			border-radius: 4px;
			margin-right: 4px;
			background: #777777;
		}
		.content {
			display: flex;
			flex: 1;
			height: inherit;
			flex-direction: column;
			justify-content: space-around;
			align-items: flex-start;
			.goodsName{
				font-size: 14px;
				font-weight: 400;
				display: flex;
				align-items: center;
				gap: 4px;
				color: #000000;
				&>.text {
					font-size: 14px;
					font-weight: 400;
					padding: 2px 4px;
					border-radius: 4px;
					background: #E5E5E5;
					color: #999999;
				}
			}
			.expireTime{
				font-size: 10px;
				color: #999999;
			}
		}
		.total {
			display: flex;
			flex:1;
			flex-direction: column;
			justify-content: center;
			align-items: flex-end;
			gap: 7px;
			.total-number {
				font-size: 12px;
				color: red;
			}
		}
	}
}
</style>