<template>
	<view
			class="stepper"
			:class="[customClass, sizeClass]"
			:style="customStyle"
	>
		<!-- 减按钮 -->
		<view
				class="stepper-btn stepper-btn-minus"
				:class="{
				'disabled': currentValue <= min || disabled,
				[minusClass]: minusClass
			}"
				:style="minusStyle"
				@click.stop="handleMinus"
		>
			<slot name="minus">
				<text class="btn-text" :style="btnTextStyle">-</text>
			</slot>
		</view>

		<!-- 输入框 -->
		<view
				class="stepper-input-wrapper"
				:class="inputWrapperClass"
				:style="inputWrapperStyle"
		>
			<input
					type="number"
					:value="currentValue.toString()"
					@input.stop="handleInput"
					@blur.stop="handleBlur"
					class="stepper-input"
					:class="inputClass"
					:style="[inputStyle, { width: inputWidth }]"
					:disabled="!editable || disabled"
					:placeholder="placeholder"
					:placeholder-style="placeholderStyle"
			/>
		</view>

		<!-- 加按钮 -->
		<view
				class="stepper-btn stepper-btn-plus"
				:class="{
				'disabled': currentValue >= max || disabled,
				[plusClass]: plusClass
			}"
				:style="plusStyle"
				@click.stop="handlePlus"
		>
			<slot name="plus">
				<text class="btn-text" :style="btnTextStyle">+</text>
			</slot>
		</view>
	</view>
</template>

<script setup lang="ts">
import { ref, watch, computed, type CSSProperties } from 'vue'

// 定义组件属性接口
interface StepperProps {
	modelValue?: number
	min?: number
	max?: number
	step?: number
	editable?: boolean
	inputWidth?: string
	disabled?: boolean
	placeholder?: string
	size?: 'large' | 'normal' | 'small'
	customClass?: string
	customStyle?: CSSProperties
	minusClass?: string
	minusStyle?: CSSProperties
	plusClass?: string
	plusStyle?: CSSProperties
	inputWrapperClass?: string
	inputWrapperStyle?: CSSProperties
	inputClass?: string
	inputStyle?: CSSProperties
	btnTextStyle?: CSSProperties
	placeholderStyle?: string
	btnColor?: string
	inputBgColor?: string
	borderColor?: string
	borderRadius?: string
	textColor?: string
}

// 定义事件类型
interface Emits {
	(e: 'update:modelValue', value: number): void
	(e: 'change', value: number): void
	(e: 'input', value: number): void
	(e: 'minus', value: number): void
	(e: 'plus', value: number): void
}

// 输入事件类型
interface InputEvent {
	detail: {
		value: string
	}
}

const props = withDefaults(defineProps<StepperProps>(), {
	modelValue: 0,
	min: 0,
	max: 999,
	step: 1,
	editable: true,
	inputWidth: '60px',
	disabled: false,
	placeholder: '',
	size: 'normal',
	customClass: '',
	customStyle: () => ({}),
	minusClass: '',
	minusStyle: () => ({}),
	plusClass: '',
	plusStyle: () => ({}),
	inputWrapperClass: '',
	inputWrapperStyle: () => ({}),
	inputClass: '',
	inputStyle: () => ({}),
	btnTextStyle: () => ({}),
	placeholderStyle: '',
	btnColor: '',
	inputBgColor: '',
	borderColor: '',
	borderRadius: '',
	textColor: ''
})

const emit = defineEmits<Emits>()

const currentValue = ref<number>(props.modelValue)

// 尺寸对应的类名
const sizeClass = computed((): string => `stepper-size-${props.size}`)

// 监听外部值变化
watch(() => props.modelValue, (newVal: number) => {
	if (newVal !== currentValue.value) {
		currentValue.value = newVal
	}
})

/**
 * 处理减少按钮点击
 */
const handleMinus = (): void => {
	if (props.disabled || currentValue.value <= props.min) return

	let newValue: number = currentValue.value - props.step
	if (newValue < props.min) {
		newValue = props.min
	}

	updateValue(newValue)
	emit('minus', newValue)
}

/**
 * 处理增加按钮点击
 */
const handlePlus = (): void => {
	if (props.disabled || currentValue.value >= props.max) return

	let newValue: number = currentValue.value + props.step
	if (newValue > props.max) {
		newValue = props.max
	}

	updateValue(newValue)
	emit('plus', newValue)
}

/**
 * 处理输入事件
 */
const handleInput = (event: InputEvent): void => {
	if (!props.editable || props.disabled) return

	let value: number | string = event.detail.value

	if (value !== '') {
		value = parseInt(value, 10)
		if (isNaN(value)) {
			value = props.min
		}
	} else {
		value = props.min
	}

	emit('input', value as number)
}

/**
 * 处理失焦事件
 */
const handleBlur = (event: InputEvent): void => {
	let value: number | string = event.detail.value

	if (value === '') {
		value = props.min
	} else {
		value = parseInt(value, 10)
		if (isNaN(value)) {
			value = props.min
		}
	}

	// 限制在最小值和最大值之间
	let newValue: number = value as number
	if (newValue < props.min) {
		newValue = props.min
	}
	if (newValue > props.max) {
		newValue = props.max
	}

	// 按步长取整
	if (props.step > 1) {
		const remainder: number = (newValue - props.min) % props.step
		if (remainder !== 0) {
			if (remainder < props.step / 2) {
				newValue = newValue - remainder
			} else {
				newValue = newValue + (props.step - remainder)
			}
		}
	}

	updateValue(newValue)
}

/**
 * 更新值
 */
const updateValue = (newValue: number): void => {
	if (newValue === currentValue.value) return

	currentValue.value = newValue
	emit('update:modelValue', newValue)
	emit('change', newValue)
}
</script>

<style lang="scss" scoped>
.stepper {
	display: inline-flex;
	align-items: center;

	// 默认样式
	&:not(.custom-style) {
		background-color: #f5f5f5;
		border-radius: 4px;
		overflow: hidden;

		.stepper-btn {
			width: 30px;
			height: 30px;
			display: flex;
			align-items: center;
			justify-content: center;
			background-color: v-bind('btnColor || "#ffffff"');
			border: 1px solid v-bind('borderColor || "#e5e5e5"');
			cursor: pointer;
			user-select: none;
			transition: all 0.3s;

			&:active {
				background-color: #f0f0f0;
			}

			&.disabled {
				opacity: 0.5;
				cursor: not-allowed;

				&:active {
					background-color: v-bind('btnColor || "#ffffff"');
				}
			}

			.btn-text {
				font-size: 18px;
				font-weight: bold;
				line-height: 1;
				color: v-bind('textColor || "#333"');
			}

			&-minus {
				border-radius: v-bind('borderRadius ? borderRadius + " 0 0 " + borderRadius : "4px 0 0 4px"');
				border-right: none;
			}

			&-plus {
				border-radius: v-bind('borderRadius ? "0 " + borderRadius + " " + borderRadius + " 0" : "0 4px 4px 0"');
				border-left: none;
			}
		}

		.stepper-input-wrapper {
			background-color: v-bind('inputBgColor || "#ffffff"');
		}

		.stepper-input {
			height: 30px;
			border: 1px solid v-bind('borderColor || "#e5e5e5"');
			border-left: none;
			border-right: none;
			text-align: center;
			font-size: 14px;
			background-color: transparent;
			padding: 0;
			margin: 0;
			color: v-bind('textColor || "#333"');

			&[type="number"] {
				-moz-appearance: textfield;

				&::-webkit-inner-spin-button,
				&::-webkit-outer-spin-button {
					-webkit-appearance: none;
					margin: 0;
				}
			}

			&:disabled {
				background-color: #f5f5f5;
				color: #999;
				cursor: not-allowed;
			}
		}
	}

	// 尺寸变体
	&-size {
		&-large {
			.stepper-btn {
				width: 40px;
				height: 40px;

				.btn-text {
					font-size: 24px;
				}
			}

			.stepper-input {
				height: 40px;
				font-size: 16px;
			}
		}

		&-small {
			.stepper-btn {
				width: 24px;
				height: 24px;

				.btn-text {
					font-size: 14px;
				}
			}

			.stepper-input {
				height: 24px;
				font-size: 12px;
			}
		}
	}
}
</style>