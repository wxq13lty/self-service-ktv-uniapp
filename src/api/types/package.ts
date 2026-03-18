export interface StorePackageQuery {
  id?: number
  name?: string
  times?: number
  price?: number
  startHour?: number
  endHour?: number
  roomId?: number[]
  roomType?: number
  storeId: number
  limitQuantity?: number
  useDay?: number[]
  sort?: number
  isRenewal?: number
  balancePay?: number
  isHoliday?: number
  state?: number
  days?: number
  hours?: number
  packageType?: number
  page: number
  size: number
}

export interface GoodsList {
  id?: number
  goodsId: number
  specId: number[]
  detailId: number
  goodsName?: string
  num: number
  price?: number
  goodsPrice?: number
}

export interface DetailList {
  id?: number
  packageId?: number
  /** 1-套餐商品 2-自选商品 */
  chooseType: 1 | 2
  optionalNum: number
  num: number
  goodsList: GoodsList[]
}

export interface StorePackageItem {
  id?: number
  name: string
  times: number
  price: number
  startHour: string
  endHour: string
  roomId: number[]
  roomType: number | null
  storeId: number
  limitQuantity: number
  useDay: number[]
  sort: number
  isRenewal: number
  balancePay: number
  isHoliday: number
  state: number
  days: number
  hours: number
  packageType: number
  meiTuan: string
  douYin: string
  detailList: DetailList[]
  detailVOS?: DetailList[]
}

export interface StorePackageForm extends StorePackageItem { }
