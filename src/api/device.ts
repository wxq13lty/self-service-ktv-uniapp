import type { Device, DeviceInfoVO, DeviceResponse, DeviceTypePageParams, DeviceTypePageResponse } from '@/api/types/device'
import { request } from '@/utils/request'

// 设备列表
export function getDeviceList(data: Device) {
    return request<DeviceResponse>('POST', '/app-api/device/info/list', data)
}
// 添加设备
export function addDevice(data: Device) {
    return request('POST', '/app-api/device/info/add', data)
}

// 获取设备类型分页列表
export function getDeviceTypePage(params: DeviceTypePageParams) {
    return request<DeviceTypePageResponse>('GET', '/admin-api/app/device-type/page', params)
}

// 删除设备
export function deleteDevice(id: number) {
    return request<string>('PUT', `/app-api/device/info/delete?id=${id}`)
}

// 设备详情
export function getDeviceDetail(id: number) {
    return request<DeviceInfoVO>('GET', '/app-api/device/info/view', { id })
}

// 修改设备
export function updateDevice(data: Device) {
    return request('PUT', '/app-api/device/info/update', data)
}

// 打印小票（测试）
export function printTicket(storeId: number, content: string) {
    return request('GET', '/app-api/user/order/printTicket', { storeId, content })
}

// 空调控制
export function controlKT(cmd: string, storeId: number, roomId?: number) {
    const params: Record<string, any> = {
        cmd,
        storeId
    }
    // 只有传入了 roomId 才传递该参数（公区设备无房间ID）
    if (roomId !== undefined) {
        params.roomId = roomId
    }
    return request('GET', '/app-api/user/order/controlKT', params)
}