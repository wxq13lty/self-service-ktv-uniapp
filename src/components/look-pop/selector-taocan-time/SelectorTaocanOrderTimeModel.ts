export interface SelectorTaocanOrderTimeModel {
    startTime: number// 开始时间 时间戳 毫秒
    endTime: number// 结束时间 时间戳 毫秒
    status?: SelectorTaocanOrderStatus // 可选状态
}

export enum SelectorTaocanOrderStatus {
    None, // 空闲 
    Clear, // 清洁
    Disable// 禁用
}