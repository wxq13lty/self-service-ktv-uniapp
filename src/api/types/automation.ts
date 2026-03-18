// 自动化规则 DTO（请求参数）
export interface AppAutomationRuleDTO {
	/** id，新增不用传 */
	id?: number
	/** 设备编号数组 */
	deviceSn?: string[]
	/** 执行日期数组（周期）：每天[1,2,3,4,5,6,7]，周一[1]等 */
	executionDate?: number[]
	/** 执行时间（HH:mm）："12:30" */
	operationTime?: string
	/** 操作类型：1打开，0关闭 */
	operationType?: number
	/** 状态：1开启，0关闭 */
	state?: number
	/** 分页页码 */
	page?: number
	/** 分页大小 */
	size?: number
}

// 设备信息 VO
export interface DeviceInfoVO {
	/** 设备id */
	deviceId?: number
	/** 设备序号 */
	deviceSn?: string
	/** 设备名称 */
	deviceName?: string
	/** 设备数据 */
	deviceData?: string
	/** 是否公区设备 */
	common?: boolean
	/** 是否绑定房间 */
	bindRoom?: boolean
	/** 类型 */
	type?: number
	/** 店铺id */
	storeId?: number
	/** 状态 1在线 0离线 */
	status?: boolean
	/** 是否通电 1通电 0未通电 */
	power?: boolean
	/** 信号强度 */
	rssi?: number
	/** 房间名称数组 */
	roomName?: string[]
	/** 房间id数组 */
	roomId?: number[]
}

// 自动化规则 VO（列表项）
export interface AppAutomationRuleVO {
	/** id */
	id?: number
	/** 设备编号数组 */
	deviceSn?: string[]
	/** 执行日期数组 */
	executionDate?: number[]
	/** 执行时间（HH:mm） */
	operationTime?: string
	/** 操作类型 */
	operationType?: number
	/** 状态：1开启，0关闭 */
	state?: number
	/** 设备列表 */
	deviceInfoList?: DeviceInfoVO[]
}

// 分页包装
export interface IPageAppAutomationRuleVO {
	size?: number
	records: AppAutomationRuleVO[]
	total: number
	current?: number
	pages?: number
}
