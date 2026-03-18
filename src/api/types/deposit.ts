export interface DepositDetailItem {
  id?: number
  depositId?: number
  goodsId: number
  specId: number[]
  totalNum: number
  remainingNum: number
  goodsName?: string
  specNames?: string[]
  originalPrice?: number
  imgUri?: string[]
  nickname?: string
  avatar?: string
  mobile?: string
  level?: string
  unit?: string
}

export interface DepositItem {
  id?: number
  userId?: number
  storeId?: number| null
  state: number
  createTime?: string
  expireTime?: string
  parentId?: number
  creator?: string
  /** 1-寄存 2-取出 3-过期*/
  type: 1 | 2 | 3 | number
  depositDetailList: DepositDetailItem[];
  page?: number
  size?: number
  storeName?: string
}

export interface DetailDTOS {
  id?: number
  recordId: number
  detailId: number
  num: number
}

export interface DepositRecordItem {
  id?: number
  depositId: number
  detailDTOS: DetailDTOS[]
}
export interface DepositRecordList extends DepositItem {
  details: DepositDetailItem[]
}