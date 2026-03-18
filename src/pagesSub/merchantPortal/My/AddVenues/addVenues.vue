<script setup lang="ts">
	import type { RoomClassificationForm, RoomClassificationItem, StoreRoomForm } from '@/api/types/store'
	import { onMounted, reactive, ref } from 'vue'
	import { uploadFile } from '@/api/common'
	import { getRoomClassificationList, getRoomTypeList, saveStoreRoom } from '@/api/store'
	import Navbar from '@/components/navbar/navbar.vue'
	import { useAppStore } from '@/stores/app'
	import { hoursToTime, timeToHours } from '@/utils'

	const appStore = useAppStore()
	const categoryList = ref<RoomClassificationItem[]>([])
	const typeList = ref<RoomClassificationForm[]>([])
	const quickTypes = [{ label: 'KTV', value: 1 }]

	// 初始化表单数据
	const formData = reactive<Partial<StoreRoomForm>>({
		bindId: appStore.merchantStoreId!,
		bannerUri: [],
		name: '',
		type: undefined,
		micKey: '',
		micKeySec: '',
		classification: undefined,
		description: '',
		price: [
			{ availableHourStart: undefined, availableHourStop: undefined, originalPrice: undefined },
			{ availableHourStart: undefined, availableHourStop: undefined, originalPrice: undefined }
		],
		prepaidPrice: undefined,
		lowAttenuation: undefined,
		deposit: undefined,
		sort: undefined,
		administratorPowerOnTime: undefined,
		liftStart: 60,
		disableTimeStart: '',
		disableTimeStop: '',
		cleaning: true,
		reserve: true,
		consumptionNormallyOpen: true,
		automaticPowerOn: true,
		changeSite: true,
		tag: []
	})

	const switchFields = [
		{ label: '是否开启保洁', prop: 'cleaning', desc: '关闭后订单结束场地不会变成待保洁状态。' },
		{ label: '是否可预定', prop: 'reserve', desc: '关闭后用户下单只能从当前时间开始，不能修改开始时间。' },
		{ label: '消费中门禁常开', prop: 'consumptionNormallyOpen', desc: '开启后有订单的情况下门禁是常开的。' },
		{ label: '订单开始自动通电', prop: 'automaticPowerOn', desc: '打开后，订单到了开始时间，会自动通电开门，不管客户是否到现场' },
		{ label: '允许更换场地', prop: 'changeSite', desc: '打开后，订单开始之前或开始5分钟内，允许客户更换单价<=当前场地的新场地。' }
	]
	// 添加续订规则
	function addRenewalRule() {
		formData.price?.push({ availableHourStart: undefined, availableHourStop: undefined, originalPrice: undefined })
	}
	// 多选逻辑
	function toggleQuickType(type: number) {
		formData.type = type
	}

	function toggleSwitch(key: string) {
		formData[key] = !formData[key]
	}

	function handleCategoryChange(e: any) {
		formData.classification = categoryList.value[e.detail.value].id
	}
	function handleTypeChange(e: any) {
		formData.typeId = typeList.value[e.detail.value].id
	}

	function addImage() {
		const total = formData.bannerUri?.length || 0
		uni.chooseImage({
			count: 9 - total,
			success: async (res) => {
				const { data } = await uploadFile(res.tempFilePaths[0])
				formData.bannerUri?.push(data)
			}
		})
	}

	function removeImage(index: number) {
		formData.bannerUri?.splice(index, 1)
	}

	function removeTag(index: number) {
		formData.tag?.splice(index, 1)
	}

	function handleAddTag() {
		uni.showModal({
			title: '添加标签',
			editable: true,
			placeholderText: '请输入标签名称',
			success: (res) => {
				if (res.confirm && res.content) {
					formData.tag?.push(res.content)
				}
			}
		})
	}

	function handleCancel() {
		uni.navigateBack()
	}

	async function handleSave() {
		uni.showLoading({
			title: '加载中',
			mask: true
		})
		try {
			const params = {
				...formData,
				price: formData.price?.map(item => ({
					...item,
					name: `${formData.name}(${item.availableHourStart}-${item.availableHourStop})`,
					scorePrice: item.originalPrice,
					discountedPrice: item.originalPrice,
					storeId: appStore.merchantStoreId!,
					availableHourStart: item.availableHourStart, // ? timeToHours(item.availableHourStart as any) : undefined,
					availableHourStop: item.availableHourStop // ? timeToHours(item.availableHourStop as any) : undefined,
				}))
			}
			const res = await saveStoreRoom(params)
			if (res.data) {
				uni.showToast({ title: '保存成功', icon: 'success' })
				uni.navigateBack()
			} else {
				uni.showToast({ title: `保存失败：${res.msg}`, icon: 'none' })
			}
		} catch (e) {
			uni.showToast({ title: `保存失败：${e}`, icon: 'none' })
		}
	}

	// 获取分类列表
	async function fetchRoomClassificationList() {
		const res = await getRoomClassificationList(appStore.merchantStoreId!)
		categoryList.value = res.data || []
	}

	// 获取类型列表
	async function fetchRoomTypeList() {
		const res = await getRoomTypeList(appStore.merchantStoreId!)
		typeList.value = res.data || []
	}

	function initFormData() {
		const storeRoom = appStore.currentStoreRoom
		if (storeRoom) {
			Object.assign(formData, {
				...storeRoom,
				// storeId: appStore.merchantStoreId!,

				// 转换详情数据为表单数据
				price: storeRoom.price.map(item => ({
					availableHourStart: item.hourStart,
					availableHourStop: item.hourStop,
					originalPrice: item.price
				})),
				disableTimeStart: storeRoom.disableTimeStart?.map(item => item < 10 ? `0${item}` : item).join(':'),
				disableTimeStop: storeRoom.disableTimeStop?.map(item => item < 10 ? `0${item}` : item).join(':')
			})
		}
	}

	onMounted(() => {
		initFormData()
		fetchRoomClassificationList()
		fetchRoomTypeList()
	})
</script>

<template>
	<Navbar :title="formData.id ? &quot;编辑场地&quot; : &quot;新增场地&quot;" :back="true" />
	<view class="yellowBg" />

	<view class="page-wrapper">
		<view class="content">
<view class="section-header">
				<view class="highlighter" />
				<text class="title-text">基本信息</text>
			</view>

			<view class="card">
				<view class="label-row">场地照片 <text class="sub-label">(200*200px)</text></view>
				<view class="image-uploader">
					<view v-for="(img, index) in formData.bannerUri" :key="index" class="img-item">
						<image :src="img" mode="aspectFill" />
						<view class="delete-btn" @click="removeImage(index)">×</view>
					</view>
					<view v-if="(formData.bannerUri?.length || 0) < 9" class="add-btn" @click="addImage">
						<view class="placeholder-icon">
							<image
								src="https://img.js.design/assets/img/68fad1f9ba276a0e8a4ee7c5.png#a81c476ec4ea0773f6d38c889fa73e9c"
								mode="aspectFit" class="camera-img" />
							<text>添加照片</text>
						</view>
					</view>
				</view>
			</view>

			<view class="card">
				<view class="form-group">
					<view class="label-row">场地名称</view>
					<view class="input-box">
						<input v-model="formData.name" type="text" placeholder="请输入场地名称"
							placeholder-class="input-placeholder">
					</view>

					<view class="type-pills">
						<view v-for="(type, index) in quickTypes" :key="index" class="pill"
							:class="{ active: formData.type === type.value }" @click="toggleQuickType(type.value)">
							{{ type.label }}
						</view>
					</view>
					<view class="helper-text">名称尽量简短，易区分。太长了不好，特别是喇叭播放有房间名称时。</view>
				</view>

				<view class="form-group">
					<view class="label-row">点歌机KEY1<text class="required">*</text></view>
					<view class="input-box">
						<input v-model="formData.micKey" type="text" placeholder="请输入">
					</view>
				</view>
				<view class="form-group">
					<view class="label-row">点歌机KEY2<text class="required">*</text></view>
					<view class="input-box">
						<input v-model="formData.micKeySec" type="text" placeholder="请输入">
					</view>
				</view>

				<view class="form-group">
					<view class="label-row">分类</view>
					<picker mode="selector" :range="categoryList" range-key="name" @change="handleCategoryChange">
						<view class="input-box select-box">
							<text v-if="formData.classification">{{ categoryList.find(item => item.id === formData.classification)?.name || formData.classification }}</text>
							<text v-else class="input-placeholder">请选择</text>
							<image class="arrow-down"
								src="https://img.js.design/assets/img/691656b2668e1a1795c47946.png" mode="aspectFit" />
						</view>
					</picker>
				</view>

				<view class="form-group">
					<view class="label-row">类型</view>
					<picker mode="selector" :range="typeList" range-key="name" @change="handleTypeChange">
						<view class="input-box select-box">
							<text v-if="formData.typeId">{{ typeList.find(item => item.id === formData.typeId)?.name || formData.typeId }}</text>
							<text v-else class="input-placeholder">请选择</text>
							<image class="arrow-down"
								src="https://img.js.design/assets/img/691656b2668e1a1795c47946.png" mode="aspectFit" />
						</view>
					</picker>
				</view>

				<view class="form-group">
					<view class="label-row">场地介绍</view>
					<view class="input-box">
						<textarea v-model="formData.description" auto-height class="multi-line-input"
							placeholder="请输入" />
					</view>
				</view>
			</view>

			<view class="card">
				<view class="label-row">
					<text>续订单价</text>
					<image
						src="https://img.js.design/assets/img/68fed37940d5d2a02e9c6466.png#9355a67bcf258e2bb1d02034d806041c"
						class="add-rule-icon" mode="aspectFit" @click="addRenewalRule" />
				</view>
				<view v-for="(rule, index) in formData.price" :key="index" class="renewal-row">
					<picker mode="time" :value="hoursToTime(rule.availableHourStart || 0)" @change="(e: any) => rule.availableHourStart = timeToHours(e.detail.value || 0)">
						<view class="time-box">
							<text v-if="rule.availableHourStart === undefined" class="placeholder">选择时间</text>
							<text v-else>{{ hoursToTime(rule.availableHourStart || 0) }}</text>
							<image src="@/static/image/merchantPortal/venues/time.png" class="time-icon" />
						</view>
					</picker>
					<text class="divider-text">到</text>
					<picker mode="time" :value="hoursToTime(rule.availableHourStop || 0)" @change="(e: any) => rule.availableHourStop = timeToHours(e.detail.value || 0)">
						<view class="time-box">
							<text v-if="rule.availableHourStop === undefined" class="placeholder">选择时间</text>
							<text v-else>{{ hoursToTime(rule.availableHourStop || 0) }}</text>
							<image src="@/static/image/merchantPortal/venues/time.png" class="time-icon" />
						</view>
					</picker>
					<input v-model="rule.originalPrice" type="number" class="price-input" placeholder="请输入">
					<text class="unit-text">元/小时</text>
				</view>
			</view>

			<view class="card">
				<view class="form-group">
					<view class="label-row">预付费价格</view>
					<view class="input-box">
						<input v-model="formData.prepaidPrice" type="number" placeholder="请输入">
						<text class="suffix">元</text>
					</view>
					<view class="helper-text">顾客可以选择xxxxxxxxxxxxxxxxxxxx</view>
				</view>
				<view class="form-group">
					<view class="label-row">预付最低消费</view>
					<view class="input-box">
						<input v-model="formData.lowAttenuation" type="number" placeholder="请输入">
						<text class="suffix">元</text>
					</view>
					<view class="helper-text">最低消费门槛xxxxxxxxxxxxxxxxxxxx</view>
				</view>
				<view class="form-group">
					<view class="label-row">押金</view>
					<view class="input-box">
						<input v-model="formData.deposit" type="number" placeholder="请输入">
						<text class="suffix">元</text>
					</view>
					<view class="helper-text">最低消费门槛xxxxxxxxxxxxxxxxxxxx</view>
				</view>
				<view class="form-group">
					<view class="label-row">排序号</view>
					<view class="input-box">
						<input v-model="formData.sort" type="number" placeholder="请输入">
					</view>
					<view class="helper-text">数字越小，排序号越靠前</view>
				</view>
				<view class="form-group">
					<view class="label-row">管理员临时开电时间</view>
					<view class="input-box">
						<input v-model="formData.administratorPowerOnTime" type="number" placeholder="请输入">
						<text class="suffix">分钟</text>
					</view>
					<view class="helper-text">管理员打开电源后，如果指定时间后还没有订单，那么会自动关电。0=不限时间</view>
				</view>
				<view class="form-group">
					<view class="label-row">允许提前多久开始</view>
					<view class="input-box">
						<input v-model="formData.liftStart" type="number">
						<text class="suffix">分钟</text>
					</view>
					<view class="helper-text">注：比如原xxxxxxxxxxxx</view>
				</view>

				<view class="form-group">
					<view class="label-row">禁用时间</view>
					<view class="disable-time-row">
						<image src="@/static/image/merchantPortal/venues/calendar.png" class="calendar-icon" />

						<view class="time-range-group">
							<picker class="picker-flex" mode="time" :value="formData.disableTimeStart"
								@change="(e: any) => formData.disableTimeStart = e.detail.value">
								<view class="time-select">{{ formData.disableTimeStart || '开始时间' }}</view>
							</picker>
							<text class="divider">至</text>
							<picker class="picker-flex" mode="time" :value="formData.disableTimeStop"
								@change="(e: any) => formData.disableTimeStop = e.detail.value">
								<view class="time-select">{{ formData.disableTimeStop || '结束时间' }}</view>
							</picker>
						</view>
					</view>
					<view class="helper-text">注：xxxxxxxxxxxxxxxxxxxxxxxxxxx</view>
				</view>
			</view>

			<view class="card">
				<view v-for="(item, index) in switchFields" :key="index" class="switch-box"
					:class="{ 'mb-16': index !== switchFields.length - 1 }">
					<view class="switch-row-main">
						<view class="label-row switch-label">{{ item.label }}</view>
						<view class="custom-switch" :class="{ active: formData[item.prop as keyof typeof formData] }"
							@click="toggleSwitch(item.prop)">
							<view class="slider" />
						</view>
					</view>
					<view v-if="item.desc" class="helper-text">{{ item.desc }}</view>
				</view>
			</view>

			<view class="card">
				<view class="label-row">场地标签</view>
				<view class="tags-container">
					<view v-for="(tag, index) in formData.tag" :key="index" class="tag-item">
						{{ tag }}
						<view class="close-icon" @click="removeTag(index)">×</view>
					</view>
					<view class="add-tag-btn" @click="handleAddTag">
						加标签
					</view>
				</view>
			</view>

			<view class="footer-btns">
				<view class="btn cancel-btn" @click="handleCancel">取消</view>
				<view class="btn confirm-btn" @click="handleSave">保存</view>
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
	// 变量
	$text-light: rgba(0, 0, 0, 0.4);
	$bg-grey: #F5F5F5;

	.yellowBg {
		height: 20px;
		background: $uni-color-yellow;
	}

	.page-wrapper {
		background-color: transparent;
		box-sizing: border-box;
		padding: 12px;
		padding-bottom: calc(env(safe-area-inset-bottom) + 60px);
	}

	// 标题样式
	.section-header {
		position: relative;
		height: 28px;
		width: 100px;
		margin-bottom: 12px;
		margin-left: 4px;

		.title-text {
			position: relative;
			z-index: 2;
			font-size: 24px;
			font-weight: 700;
			color: $uni-color-text-black;
			line-height: 28px;
		}

		.highlighter {
			position: absolute;
			bottom: 0;
			left: 0;
			width: 96px;
			height: 14px;
			border-radius: 20px;
			background: linear-gradient(93.18deg, rgba(255, 210, 218, 0) 0%,  rgba(255, 235, 59, 1) 100%);
			z-index: 1;
		}
	}

	.card {
		background: $uni-color-bg-write;
		border-radius: 8px;
		padding: 10px 16px;
		margin-bottom: 12px;
		box-sizing: border-box;
	}

	.label-row {
		font-size: 14px;
		font-weight: 700;
		color: $uni-color-text-black;
		margin-bottom: 8px;
		margin-left: 10px;
		display: flex;
		align-items: center;

		.sub-label {
			font-weight: 400;
			color: $text-light;
			font-size: 12px;
			margin-left: 4px;
		}

		.required {
			color: #FF4D4F;
			margin-left: 2px;
		}

		.add-rule-icon {
			width: 25px;
			height: 25px;
			margin-left: auto;
		}
	}

	.form-group {
		margin-bottom: 16px;

		&:last-child {
			margin-bottom: 0;
		}
	}

	.helper-text {
		margin-left: 10px;
		margin-top: 6px;
		font-size: 10px;
		color: $text-light;
		line-height: 1.4;
	}

	// 输入框
	.input-box {
		width: 100%;
		min-height: 40px;
		background: $bg-grey;
		border-radius: 8px;
		padding: 8px 10px;
		box-sizing: border-box;
		display: flex;
		align-items: center;

		input {
			flex: 1;
			font-size: 14px;
			color:$uni-color-text-black;
		}

		.multi-line-input {
			width: 100%;
			font-size: 14px;
			color:$uni-color-text-black;
			min-height: 20px;
		}

		.suffix {
			font-size: 14px;
			color:$uni-color-text-black;
			margin-left: 8px;
		}

		&.select-box {
			justify-content: space-between;
		}

		.arrow-down {
			width: 12px;
			height: 12px;
		}

		.input-placeholder {
			color: $text-light;
		}
	}

	// 1. 类型胶囊
	.type-pills {
		display: flex;
		gap: 10px;
		margin-top: 8px;

		.pill {
			padding: 4px 16px;
			background: #EEEEEE;
			border-radius: 14px;
			font-size: 12px;
			color: #666;
			transition: all 0.2s;

			&.active {
				background: $uni-color-yellow;
				color:$uni-color-text-black;
				font-weight: 500;
			}
		}
	}

	// 2. 续订单价行
	.renewal-row {
		display: flex;
		align-items: center;
		margin-bottom: 10px;

		.time-box {
			width: 75px;
			height: 24px;
			background: #FFFFFF;
			border: 1px solid #E5E5E5;
			border-radius: 2px;
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 12px;
			color:$uni-color-text-black;
			padding: 0 4px;

			.time-icon {
				width: 14px;
				height: 14px;
				margin-left: 4px;
			}

			.placeholder {
				color: #ccc;
			}
		}

		.divider-text {
			margin: 0 6px;
			font-size: 12px;
			color: #666;
		}

		.price-input {
			flex: 1;
			height: 28px;
			background: $bg-grey;
			border-radius: 8px;
			margin-left: 10px;
			padding: 0 8px;
			font-size: 14px;
			text-align: center;
		}

		.unit-text {
			font-size: 14px;
			font-weight: 400;
			margin-left: 10px;
			color:$uni-color-text-black;
		}
	}

	// 3. 禁用时间行
	.disable-time-row {
		height: 40px;
		background: $bg-grey;
		border-radius: 8px;
		display: flex;
		align-items: center;
		padding: 0 10px;

		.calendar-icon {
			width: 24px;
			height: 24px;
			margin-right: 12px;
		}

		.time-range-group {
			flex: 1;
			display: flex;
			align-items: center;
			justify-content: space-between;

			.picker-flex {
				flex: 1;
			}

			.time-select {
				height: 29px;
				line-height: 29px;
				background: rgba(255, 255, 255, 1);
				opacity: 0.6;
				border-radius: 4px;
				font-size: 14px;
				color:$uni-color-text-black;
				text-align: center;
				margin: 0 2px;
			}

			.divider {
				margin: 0 10px;
				font-weight: 500;
				color:$uni-color-text-black;
			}
		}
	}

	// 4. 标签区域
	.tags-container {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;

		.tag-item {
			height: 30px;
			padding: 0 11px 0 17px;
			background: rgba(255, 235, 64, 1);
			border-radius: 17.55px;
			font-size: 12px;
			color:$uni-color-text-black;
			display: flex;
			align-items: center;
			position: relative;

			.close-icon {
				margin-left: 4px;
				font-size: 14px;
				line-height: 1;
				color:$uni-color-text-black;
				position: relative;
				top: -1px;
			}
		}

		.add-tag-btn {
			height: 30px;
			padding: 0 16px;
			border: 1px solid $uni-color-yellow;
			border-radius: 17.55px;
			font-size: 12px;
			color:$uni-color-text-black;
			display: flex;
			align-items: center;
			background: #fff;
		}
	}

	// 图片上传
	.image-uploader {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;

		.img-item {
			position: relative;
			width: 85px;
			height: 85px;

			image {
				width: 100%;
				height: 100%;
				border-radius: 8px;
			}

			.delete-btn {
				position: absolute;
				top: 0;
				right: 0;
				width: 12px;
				height: 12px;
				background: #E0E0E0;
				border-radius: 0 8px 0 4px;
				color: #fff;
				font-size: 10px;
				display: flex;
				align-items: center;
				justify-content: center;
			}
		}

		.add-btn {
			width: 85px;
			height: 85px;
			background: #F5F5F5;
			border-radius: 8px;
			border: 1px dashed #BFBFBF;
			display: flex;
			align-items: center;
			justify-content: center;

			.placeholder-icon {
				display: flex;
				flex-direction: column;
				align-items: center;

				.camera-img {
					width: 24px;
					height: 24px;
					margin-bottom: 4px;
				}

				text {
					font-size: 10px;
					color: $text-light;
				}
			}
		}
	}

	// 开关
	.switch-box {
		width: 100%;
		min-height: 47px;
		background: $bg-grey;
		border-radius: 8px;
		padding: 9px 10px;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		justify-content: center;

		&.mb-16 {
			margin-bottom: 16px;
		}

		.switch-row-main {
			display: flex;
			justify-content: space-between;
			align-items: center;
			height: 21px;

			.switch-label {
				margin-bottom: 0;
				font-size: 14px;
				font-weight: 700;
				color:$uni-color-text-black;
			}
		}

		.custom-switch {
			width: 44px;
			height: 21px;
			background:$uni-color-light-gray;
			border-radius: 54px;
			display: flex;
			align-items: center;
			position: relative;
			transition: background 0.3s;
			padding: 2px;

			.slider {
				width: 26px;
				height: 17px;
				background: #FFF;
				border-radius: 54px;
				position: absolute;
				top: 50%;
				transform: translateY(-50%);
				left: 2px;
				transition: left 0.3s;
			}

			&.active {
				background: #43CF7C;

				.slider {
					left: calc(100% - 26px - 2px);
				}
			}
		}
	}

	// 底部按钮
	.footer-btns {
		margin-top: 20px;
		display: flex;
		justify-content: space-between;
		padding: 0 40px;

		.btn {
			width: 100px;
			height: 43px;
			border-radius: 8px;
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 16px;
			font-weight: 500;

			&.cancel-btn {
				background: linear-gradient(90deg, #E8E8E8 0%, #D4D4D4 100%);
			}

			&.confirm-btn {
				background: linear-gradient(90deg, #FFF280 0%, #FFE600 100%);
			}
		}
	}
</style>
