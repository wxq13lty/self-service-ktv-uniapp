## 模式名称	触发条件	适用场景	备注
A. 标准文字模式	传递了 content 属性	普通提示、警告、带一个额外操作（如退款比例）	忽略写在标签内部的自定义代码
B. 完全自定义模式	未传递 content 属性	输入框、复杂的表单、完全不一样的布局	你的代码写在标签内部，完全由你控制


## 属性名	类型	默认值	说明
v-model:show	Boolean	false	(必填) 控制弹窗显示或隐藏
title	String	'温馨提示'	弹窗顶部的标题
content	String	-	(核心) 中间的灰色提示文字。有值则进入标准模式。
desc	String	-	中间的黄色警告文字（仅在标准模式有效）
align	String	'center'	文字对齐方式，'left'(左对齐) 或 'center'(居中)
cancelText	String	'取消'	左边按钮的文字
confirmText	String	'确定'	右边按钮的文字

## 普通场景
<template>
  <UpWindow 
    v-model:show="showSimple" 
    content="您是否确定兑换商品：百威铝罐*15罐"
    @confirm="handleConfirm"
  />
</template>

## 带黄色警告的提示
<template>
  <UpWindow 
    v-model:show="showWarning" 
    title="退款确认"
    align="left"
    content="取消订单不会退款！仅取消！您是否确认？"
    desc="进行中的订单会立即关电并结束" 
    @confirm="handleRefund"
  />
</template>

## 文字下方带个下拉框（如退款比例）
<template>
  <UpWindow 
    v-model:show="showExtra" 
    content="订单退款，不退回团购券...确认此订单退款？"
    @confirm="handleSubmit"
  >
    <template #extra>
      <view style="display: flex; justify-content: space-between; width: 100%; align-items: center;">
        <text style="color: #FF5000;">退款比例</text>
        <view class="my-dropdown">全部退回 v</view>
      </view>
    </template>
  </UpWindow>
</template>

## 完全自定义 在默认插槽处自定义结构与样式
<template>
  <UpWindow 
    v-model:show="showCustom" 
    title="加入黑名单" 
    @confirm="handleBlock"
  >
    <view style="margin: 30px 0;">
      <view style="display: flex; align-items: center;">
        <text style="color: #666;">拉黑理由：</text>
        <input 
          placeholder="请输入理由" 
          style="border-bottom: 1px solid #eee; flex: 1;" 
        />
      </view>
      <view style="text-align: right; color: #ccc; font-size: 12px;">0/50</view>
    </view>
  </UpWindow>
</template>
