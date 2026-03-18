// 接口响应根数据类型
export interface ApiResponse<T> {
  code: number
  data?: T
  msg: string
  success: boolean
}

// 列表数据类型
export interface ListInterface<T> {
  list: T[]
  records: T[]
  total: number
}
