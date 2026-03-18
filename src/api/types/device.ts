export interface Device {
    deviceId?: number
    deviceSn?: string
    deviceName?: string
    deviceData?: string
    common?: boolean
    bindRoom?: boolean
    type?: number
    storeId: number
    status?: 0 | 1
    power?: 0 | 1
    rssi?: number
    roomId?: number | number[]
    keyWord?: string
    page?: number
    size?: number
}
export interface DeviceResponse {
    size: number
    msg: string
    data: DeviceData[]
    current: number
    pages: number
}
export interface DeviceData {
    deviceId?: number
    deviceSn?: string
    deviceName?: string
    deviceData?: DeviceData
    common?: boolean
    bindRoom?: boolean
    type?: number
    storeId?: number
    status?: boolean
    power?: number
    rssi?: number
    roomName?: string
    roomId?: number | string | number[]
}

export interface DeviceInfoVO {
    deviceId?: number
    deviceSn?: string
    deviceName?: string
    deviceData?: string
    common?: boolean
    bindRoom?: boolean
    type?: number
    storeId?: number
    status?: boolean
    power?: boolean
    rssi?: number
    roomName?: string[]
    roomId?: number[]
}

// 设备类型分页请求参数
export interface DeviceTypePageParams {
  typeName?: string
  createTime?: string[]
  pageNo: number
  pageSize: number
}

// 设备类型项
export interface DeviceTypeItem {
  id: number
  typeName: string
  sortId?: number
  typeImg: string
  createTime: string
}

// 设备类型分页响应
export interface DeviceTypePageResponse {
  total: number
  list: DeviceTypeItem[]
}