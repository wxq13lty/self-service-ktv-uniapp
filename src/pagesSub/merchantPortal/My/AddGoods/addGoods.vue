<script setup lang="ts">
import type { addCommodityT, SpecificationGroups } from '@/api/types/commodity'
import { onLoad, onShow } from '@dcloudio/uni-app'
import { reactive, ref } from 'vue'
import {
  addCommodity,
  getCommodityCategoryList,
  getCommodityDetail,
  updateCommodity
} from '@/api/commodity'
import { uploadFile } from '@/api/common'
import Navbar from '@/components/navbar/navbar.vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
const submitForm = ref<addCommodityT>({
  storeId: appStore.merchantStoreId as number,
  imgUri: [],
  bindId: 0,
  name: '',
  inventory: 100,
  purchaseLimit: -1,
  purchaseRestrictionDay: -1,
  balancePay: 1,
  memberDiscount: 1,
  scoreCommodity: 0,
  availableStart: '',
  availableStop: '',
  availableHourStart: 0,
  availableHourStop: 0,
  availableWeek: [],
  specificationGroups: [],
  scorePrice: 101,
  originalPrice: 100,
  discountedPrice: 1,
  unit: ''
})
const categoryList: { text: string, value: number, disabled: boolean }[] = reactive([])
// 创建商品规格 组
const specsList: SpecificationGroups[] = reactive([{ name: '', specifications: [{ name: '', score: 0, originalPrice: 0, discountedPrice: 0, inventory: 0 }],isRemark:0 }],);
interface switchInterface { label: string, desc: string, key: 'balancePay' | 'memberDiscount' | 'scoreCommodity', value: 0 | 1 }
const switchFields: switchInterface[] = reactive([
  { label: '是否支持余额支付', desc: '打开后将允许用户使用余额进行商品购买', key: 'balancePay', value: 0 },
  { label: '是否支持会员打折', desc: '打开后将按照设置的会员折扣进行打折', key: 'memberDiscount', value: 0 },
  {
    label: '是否支持积分兑换',
    desc: '打开后将出现在积分商城，消费1元会获得1积分。同时还需要填写商品的兑换积分，如果填0则不支持兑换。',
    key: 'scoreCommodity',
    value: 0
  }
])
// 备注
const remarkList: SpecificationGroups[] = reactive([{ name: '', specifications: [{ name: '', score: 0, originalPrice: 0, discountedPrice: 0, inventory: 0 }],isRemark:1 }])
// 获取分类列表
function getCategoryList() {
  getCommodityCategoryList(appStore.merchantStoreId as number).then((res) => {
    const resData = res.data?.map((item) => {
      return {
        text: item.name,
        value: item.id,
        disabled: false
      }
    })
    Object.assign(categoryList, resData)
  })
}
function openImagePicker() {
  uni.chooseImage({
    count: 1,
    sizeType: ['original', 'compressed'],
    sourceType: ['album', 'camera'],
    success: async (res) => {
      const { data } = await uploadFile(res.tempFilePaths[0])
      submitForm.value.imgUri = [...submitForm.value.imgUri, data]
    }
  })
}
// 扫码
function openScanCode() {

}

function addNewInput(isRemark:0|1 = 0) {
  if (isRemark === 1){
    remarkList.push({ name: '', specifications: [{ name: '', score: 0, originalPrice: 0, discountedPrice: 0, inventory: 0 }],isRemark:1 })
  }else {
    specsList[0].specifications.push({ name: '', score: 0, originalPrice: 0, discountedPrice: 0, inventory: 0 })
  }
}
async function deleteItem(index: number, children: number, type: number) {
  switch (type) {
    case 1:
      const res = await uni.showModal({
        title:'确定要删除这条选项吗？',
      })
      if (res.confirm){
        if (specsList[index].specifications.length > 1){
          specsList[index].specifications.splice(children, 1);
          break;
        }
        uni.showToast({title:'至少有一条选项',icon:'none'})
      }
      break
    case 2:
      remarkList.splice(index, 1)
      break
    case 3:
      remarkList[index].specifications.splice(children, 1);
  }
}
function changeSwitch(index: number, value: number, key: 'balancePay' | 'memberDiscount' | 'scoreCommodity') {
  switchFields[index].value = value === 1 ? 0 : 1
  submitForm.value[key] = switchFields[index].value
}

// 保存
function save() {
	const { name } = submitForm.value
	if (name === '') {
		uni.showToast({
			title: '请填写商品名称',
			icon: 'none'
		})
		return
	}

	// 创建基础表单副本
	const reqForm = {
		...submitForm.value,
		imgUri: JSON.parse(JSON.stringify(submitForm.value.imgUri)),
		specificationGroups: [] // 重新初始化
	}

	// 深拷贝规格组数据
	const specsCopy = JSON.parse(JSON.stringify(specsList))
	const remarksCopy = JSON.parse(JSON.stringify(remarkList))

	// 处理规格数据
	if (specsCopy.length > 0) {
		const specifications = specsCopy[0].specifications || []
		const newList = []

		for (let i = 0; i < specifications.length; i++) {
			// 如果是最后一个且为空，跳过
			if (specifications[i].name === '' && specifications.length - 1 === i) {
				continue
			} else if (specifications[i].name === '') {
				uni.showToast({
					title: '选项名称必填！',
					icon: 'none'
				})
				return
			}
			newList.push(specifications[i])
		}

		// 只有当有有效规格时才添加
		if (newList.length > 0) {
			reqForm.specificationGroups.push({
				name: specsCopy[0].name || '',
				specifications: newList,
				isRemark: 0
			})
		}
	}

	// 处理备注组
	for (let i = 0; i < remarksCopy.length; i++) {
		const data = remarksCopy[i]

		// 检查备注名称
		if (data.name === '') {
			uni.showToast({
				title: '备注名称必填',
				icon: 'none'
			})
			return
		}

		// 处理备注下的规格
		const remarkSpecs = data.specifications || []
		const validRemarkSpecs = []

		for (let j = 0; j < remarkSpecs.length; j++) {
			// 如果是最后一个且为空，跳过
			if (remarkSpecs[j].name === '' && remarkSpecs.length - 1 === j) {
				continue
			} else if (remarkSpecs[j].name === '') {
				uni.showToast({
					title: '备注选项名称必填',
					icon: 'none'
				})
				return
			}
			validRemarkSpecs.push(remarkSpecs[j])
		}

		// 添加到请求表单
		reqForm.specificationGroups.push({
			name: data.name,
			specifications: validRemarkSpecs,
			isRemark: 1
		})
	}

	console.log('提交数据:', reqForm)

	uni.showLoading({
		title: '保存中...'
	})

	// 提交逻辑
	if (reqForm.id) {
		updateCommodity(reqForm)
				.then(() => {
					uni.showToast({
						title: '保存成功',
						icon: 'success'
					})
					setTimeout(() => {
						uni.navigateBack()
					}, 1500)
				})
				.catch((err) => {
					uni.showToast({
						title: err.msg || '保存失败',
						icon: 'none'
					})
				})
				.finally(() => {
					uni.hideLoading()
				})
	} else {
		addCommodity(reqForm)
				.then((res) => {
					if (res.code === 0) {
						uni.showToast({
							title: '添加成功',
							icon: 'success'
						})
						setTimeout(() => {
							uni.navigateBack()
						}, 1500)
					} else {
						uni.showToast({
							title: res.msg || '添加失败',
							icon: 'none'
						})
					}
				})
				.catch((err) => {
					uni.showToast({
						title: err.msg || '添加失败',
						icon: 'none'
					})
				})
				.finally(() => {
					uni.hideLoading()
				})
	}
}
// 删除图片
function deleteImage(index: number) {
  submitForm.value.imgUri.splice(index, 1)
}
const gid = ref<number | undefined>(undefined)
function getDetail(id: number) {
  getCommodityDetail(id).then((res) => {
    if (res.data) {
      const resData: addCommodityT = res.data
      submitForm.value = {
        ...resData
      }
      switchFields[0].value = submitForm.value.balancePay as 0|1;
      switchFields[1].value = submitForm.value.memberDiscount as 0|1;
      switchFields[2].value = submitForm.value.scoreCommodity as 0|1;
      if (resData.specificationGroups.length > 0) {
        resData.specificationGroups.forEach((item)=>{
          if (item.isRemark === 1){
            Object.assign(remarkList,[item])
          }else {
            Object.assign(specsList,[item])
          }
        })
        // Object.assign(specsList, resData.specificationGroups.splice(0, resData.specificationGroups.length - 1))
        // // 拿取最后一个
        // Object.assign(remarkList, [resData.specificationGroups.pop()])
      }
    }
  }).catch((err) => {
    console.debug(err, 'err')
  })
}
const handleSwitchChange = (key:'balancePay' | 'memberDiscount' | 'scoreCommodity',e:any)=> {
  const index = switchFields.findIndex((item:switchInterface)=>item.key === key);
  if (index === -1) return;
  switchFields[index].value = e.detail.value ? 1: 0;
  submitForm.value[key] = switchFields[index].value
}
onShow(() => {
  if (!appStore.merchantStoreId) {
    uni.navigateBack()
  }
  getCategoryList()
})
onLoad(({ id }: any) => {
  if (id !== undefined) {
    gid.value = id
    getDetail(id)
  }
})
</script>

<template>
  <view>
    <Navbar title="新增商品" :back="true" />
    <view class="yellowBg" />

    <view v-if="submitForm" class="page-wrapper">
      <view class="content">
        <view class="card">
          <view class="label-row">
            封面图
            <text class="sub-label">(200*200px)</text>
          </view>
          <view class="image-uploader">
            <template v-if="submitForm.imgUri">
              <view v-for="(img, index) in submitForm.imgUri" :key="img" class="look-image">
                <image :src="img" mode="aspectFit" style="width: 100%;height: 100%;border-radius: 8px;" />
                <view class="delete-icon" @tap="deleteImage(index)" />
              </view>
            </template>
            <view class="add-btn">
              <view>
                <view class="placeholder-icon" @tap="openImagePicker">
                  <image src="@/static/image/merchantPortal/venues/cam.png" mode="aspectFit" class="camera-img" />
                  <text>添加照片</text>
                </view>
              </view>
            </view>
          </view>
        </view>
        <view class="card">
          <view class="form-group">
            <view class="label-row">商品名称</view>
            <view class="input-box">
              <input v-model="submitForm.name" type="text" placeholder="请输入商品名称">
            </view>
            <view class="helper-text">名称尽量简短，易区分。太长了不好，特别是喇叭播放有房间名称时。</view>
          </view>
          <view class="form-group">
            <view class="label-row">商品分类</view>
            <view class="input-box select-box">
              <uni-data-select v-model="submitForm.bindId" :localdata="categoryList" placeholder="请选择"
                               style="width: 100%;border: none" mode="none" />
            </view>
          </view>
          <view class="form-group">
            <view class="label-row">商品单位</view>
            <view class="input-box">
              <input v-model="submitForm.unit" type="text" placeholder="请输入">
            </view>
            <view class="helper-text">例如：个、瓶、件、只，表达商品的计量单位</view>
          </view>
          <view class="form-group">
            <view class="label-row">商品条码</view>
            <view class="input-box select-box">
              <input type="text" placeholder="请输入">
              <image src="@/static/image/merchantPortal/venues/cam.png" class="scan-icon" mode="aspectFit"
                     @tap="openScanCode" />
            </view>
          </view>
        </view>
        <view class="card">
          <view class="form-group">
            <view class="label-row">商品规格</view>
            <view class="grey-box">
              <input v-model="specsList[0].name" class=" input" placeholder="请输入">
            </view>
            <view class="helper-text">例如：220ml 330ml 500ml，至少填写1个规格，5个字以内</view>
          </view>
          <view class="form-group">
            <view class="label-row">备注</view>
            <view class="grey-box">
              <view v-if="remarkList.length > 0" class="tags-row">
                <template v-for="(item, index) in remarkList" :key="index">
                  <input v-model="item.name" class="white-block">
                  <button v-if="index !== 0" class="delete-btn" @click.stop="deleteItem(index, -1, 2)">
                    删除
                  </button>
                  <button @click="addNewInput(1)" type="primary" v-else class="delete-btn primary">新增</button>
                </template>
              </view>
            </view>
            <view class="helper-text">例如：常温 冷藏 加热，5个字以内，备注可以为空</view>
          </view>
        </view>

        <view class="card">
          <view class="label-row">商品库存与价格</view>
          <view class="grey-box matrix-box grey-box1">
            <view class="row-label-box">
              <view class="label-row row">规格</view>
              <view class="label-row row">选项</view>
              <view class="label-row row">积分</view>
              <view class="label-row row">售价</view>
              <view class="label-row row">库存</view>
              <view class="label-row row">操作</view>
            </view>
            <scroll-view :scroll-x="true" style="width: 100%;" class="row-scroll" upper-threshold="10">
              <div class="row-scroll-box">
                <view v-for="(item1, index1) in specsList[0].specifications" :key="index1" class="scroll-inner1">
                  <view class="matrix-cell1"> <text>{{ specsList[0].name }}</text></view>
                  <input v-model="item1.name" class="matrix-cell1" @blur="addNewInput(0)">
                  <input v-model="item1.score" class="matrix-cell1">
                  <input v-model="item1.originalPrice" class="matrix-cell1">
                  <input v-model="item1.inventory" class="matrix-cell1">
                  <button class="delete-btn" @click="deleteItem(0,index1,1)">删除</button>
                </view>
              </div>
            </scroll-view>
          </view>
        </view>

        <view class="card">
          <view v-for="(item, index) in switchFields" :key="index" class="switch-item-wrapper">
            <view class="switch-box">
              <view class="switch-row-main">
                <view class="label-row switch-label">{{ item.label }}</view>
                <switch :checked="item.value === 1" @change="(e)=>handleSwitchChange(item.key,e)"></switch>
              </view>
              <view v-if="item.desc" class="helper-text-switch">{{ item.desc }}</view>
            </view>
          </view>
        </view>

        <view class="footer-btns">
          <button type="default" class="btn cancel-btn">取消</button>
          <button type="primary" class="btn confirm-btn" @click="save">保存</button>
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
$text-light: rgba(0, 0, 0, 0.4);
$bg-grey: #F5F5F5;
$block-height: 32px; // 白块的标准高度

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

.card {
  background: $uni-color-bg-write;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 12px;
  box-sizing: border-box;
}

.label-row {
  padding-left: 10px;
  font-size: 15px;
  font-weight: 700;
  color: $uni-color-black;
  margin-bottom: 10px;
  display: flex;
  align-items: center;

  .sub-label {
    font-weight: 400;
    color: $text-light;
    font-size: 12px;
    margin-left: 6px;
  }
}

.form-group {
  margin-bottom: 18px;

  &:last-child {
    margin-bottom: 0;
  }
}

.helper-text {
  padding-left: 10px;
  margin-top: 6px;
  font-size: 11px;
  color: #999;
  line-height: 1.4;
}

/* --- 输入框通用样式 --- */
.input-box {
  width: 100%;
  height: 44px;
  background: $bg-grey;
  border-radius: 8px;
  padding: 0 12px;
  box-sizing: border-box;
  display: flex;
  align-items: center;

  input {
    flex: 1;
    font-size: 14px;
    color: $uni-color-black;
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
    font-size: 14px;
  }

  .scan-icon {
    width: 20px;
    height: 20px;
  }
}

/* --- 核心修改：灰色容器与白块样式 (图1效果) --- */
.grey-box {
  width: 100%;
  background: $bg-grey;
  border-radius: 8px;
  padding: 12px;
  box-sizing: border-box;
}

.delete-btn {
  background: #dd524d;
  color: #FFFFFF;
  border-radius: 6px;
  padding: 0 5px;
  width: 45px;
  font-size: 12px;
  margin: 0;
  outline: none;
}
.primary {
  background: #4cd964;
}
.tags-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;

}

.image-uploader {
  display: flex;
  flex-wrap: wrap;

  .add-btn {
    width: 100px;
    height: 100px;
    background: $bg-grey;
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
        width: 28px;
        height: 28px;
        margin-bottom: 6px;
      }

      text {
        font-size: 12px;
        color: $text-light;
      }
    }
  }

  .look-image {
    width: 100px;
    height: 100px;
    border-radius: 8px;
    margin-right: 5px;
    position: relative;

    .delete-icon {
      position: absolute;
      top: 0;
      right: 0;
      width: 20px;
      height: 20px;
      line-height: 16px;
      text-align: center;
      font-size: 16px;
      background: rgba(224, 224, 224, 1);
      color: rgba(125, 125, 125, 1);
      border-top-right-radius: 8px;
      border-bottom-left-radius: 4px;

      &:after {
        content: "×";
      }
    }
  }
}

:deep(.uni-select) {
  border: none;
  padding-left: 0;
  padding-right: 0;
}

// 统一的白色数据块样式
.white-block {
  background: #FFFFFF;
  border-radius: 6px;
  height: $block-height;
  min-width: 60px;
  padding: 0 10px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: #333;
  // 静态展示无需点击效果，如果需要可加 active
}

/* --- 核心修改：矩阵表格样式 (图2效果) --- */
.matrix-box {
  display: flex;
  flex-direction: column;
  gap: 10px;

  .matrix-row {
    display: flex;
    align-items: center;
    height: $block-height;

    .row-label {
      width: 40px;
      font-size: 14px;
      color: #333;
      margin-right: 25px;
      flex-shrink: 0;
    }

    .row-scroll {
      width: calc(100% - 40px - 25px - 10px - 10px);
    }

    //.matrix-cell {
    //	width: 60px; // 固定宽度，对齐美观
    //	flex-shrink: 0;
    //	// 复用 .white-block 的所有样式
    //}
  }
}

/* --- 开关部分 --- */
.switch-item-wrapper {
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
}

.switch-box {
  width: 100%;
  background: $bg-grey;
  border-radius: 8px;
  padding: 12px;
  box-sizing: border-box;

  .switch-row-main {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .switch-label {
      margin-bottom: 0;
      padding-left: 0;
      font-size: 14px;
      font-weight: 700;
    }
  }

  .helper-text-switch {
    margin-top: 8px;
    font-size: 11px;
    color: #999;
    line-height: 1.4;
  }

  .custom-switch {
    width: 44px;
    height: 24px;
    background: #E0E0E0;
    border-radius: 54px;
    position: relative;
    transition: all 0.3s;

    .slider {
      width: 20px;
      height: 20px;
      background: #FFF;
      border-radius: 50%;
      position: absolute;
      top: 2px;
      left: 2px;
      transition: all 0.3s;
    }

    &.active {
      background: #43CF7C;
      transition: all 0.3s;

      .slider {
        left: calc(100% - 22px);
        transition: all 0.3s;
      }
    }
  }

}

.footer-btns {
  margin-top: 40px;
  display: flex;
  justify-content: space-between;
  padding: 0 20px;

  .btn {
    width: 45%;
    height: 44px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    font-weight: 500;
    border: none;
    outline: none;

    &:after {
      border: none;
      outline: none;
    }

    &.cancel-btn {
      background: linear-gradient(90deg, #E8E8E8 0%, #D4D4D4 100%);
      color: #666;
    }

    &.confirm-btn {
      background: linear-gradient(90deg, #FFF280 0%, #FFE600 100%);
      color: #333;
    }
  }
}

.row {
  width: 45px;
  height: 32px;
  margin-bottom: 10px;
}

.grey-box1 {
  flex-direction: row;

  .row-scroll-box {
    width: calc(100% - 40px);
    overflow-x: scroll;
    gap: 10px;
    display: flex;
    flex-wrap: nowrap;
    flex-direction: row !important;

    .scroll-inner1 {
      width: calc(100% / 3);

      .matrix-cell1 {
        background: #fff;
        border-radius: 6px;
        height: 32px;
        padding: 0 10px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
        color: #333;
        width: 60px;
        margin-bottom: 10px;
      }
    }
  }
}
</style>