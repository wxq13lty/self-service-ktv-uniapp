/**
 * 从 URL 中获取查询参数
 * @param {string} [url] - 要解析的 URL
 * @returns {object} 包含所有查询参数的对象
 */
export function getQueryParams(url: string): object {
  // 如果没有提供 URL，则使用当前页面的 URL
  const queryString = url ? url.split('?')[1] : ''

  if (!queryString) {
    return {}
  }

  const params: { [key: string]: any } = {}
  const pairs = queryString.split('&')

  for (const pair of pairs) {
    const [key, value] = pair.split('=')
    if (key) {
      // 解码 URL 编码的字符
      const decodedKey = key
      const decodedValue = value ? value.replace(/\+/g, ' ') : ''

      // 处理重复参数（转换为数组）
      if (decodedKey in params) {
        if (Array.isArray(params[decodedKey])) {
          params[decodedKey].push(decodedValue)
        } else {
          params[decodedKey] = [params[decodedKey], decodedValue]
        }
      } else {
        params[decodedKey] = decodedValue
      }
    }
  }

  return params
}

/**
 * 获取单个查询参数的值
 * @param {string} name - 要获取的参数名
 * @param {string} [url] - 可选参数，要解析的 URL
 * @returns {string|Array|null} 参数值（如果参数重复则返回数组，不存在返回 null）
 */
export function getQueryParam(name: string, url: string): string | Array<any> | null {
  const params: { [key: string]: any } = getQueryParams(url)
  return params[name] !== undefined ? params[name] : null
}

/**
 * 处理小数精度问题
 * @param {number} num - 要处理的数字
 * @param {number} [precision] - 保留的小数位数，默认为12位
 * @returns {number} 处理后的数字
 */
export function fixPrecision(num: number, precision: number = 12): number {
  // 检查输入是否为有效数字
  if (typeof num !== 'number' || isNaN(num)) {
    throw new TypeError('输入必须是一个有效的数字')
  }

  // 处理精度参数
  if (typeof precision !== 'number' || precision < 0 || precision % 1 !== 0) {
    throw new TypeError('精度必须是一个非负整数')
  }

  // 特殊情况处理：整数或精度为0时直接取整
  if (precision === 0) {
    return Math.round(num)
  }

  // 使用科学计数法避免浮点数运算问题
  const multiplier = 10 ** precision
  const adjustedNum = (Math.round(num * multiplier) / multiplier).toFixed(precision)

  // 转换为数字类型返回，避免返回字符串
  return parseFloat(adjustedNum)
}

/**
 * 将HH:mm格式的时间转换为小时数（含小数）
 * @param {string} timeStr - HH:mm格式的时间字符串
 * @returns {number} 小时数（包含小数部分）
 * @throws {Error} 当输入格式无效时抛出错误
 */
export function timeToHours(timeStr: string): number {
  // 参数校验
  if (!timeStr || typeof timeStr !== 'string') {
    throw new Error('时间参数必须是字符串')
  }

  // 正则表达式验证HH:mm格式
  const timePattern = /^([01]?\d|2[0-3]):([0-5]\d)$/
  if (!timePattern.test(timeStr)) {
    throw new Error('时间格式无效，请使用HH:mm格式（24小时制）')
  }

  try {
    // 分割小时和分钟
    const [hours, minutes] = timeStr.split(':').map(Number)

    // 计算总小时数（分钟转换为小时的小数部分）
    return fixPrecision(hours + (minutes / 60))
  } catch (error: any) {
    throw new Error(`时间转换失败: ${error.message}`)
  }
}

/**
 * 将小时数（含小数）转换为 HH:mm 格式的时间字符串
 * @param {number} hours - 小时数（非负，可大于24，将取模24）
 * @returns {string} HH:mm 格式的时间字符串
 * @throws {Error} 参数无效时抛出错误
 */
export function hoursToTime(hours: number): string {
  // 参数校验
  if (typeof hours !== 'number' || !isFinite(hours) || isNaN(hours)) {
    throw new TypeError('小时数必须为有限的数值')
  }

  if (hours < 0) {
    throw new Error('小时数不能为负数')
  }

  // 支持超过24小时的情况，取模24
  const normalized = hours % 24
  let hour = Math.floor(normalized)
  let minute = Math.round((normalized - hour) * 60)

  // 处理四舍五入导致的 60 分钟情况
  if (minute === 60) {
    hour = (hour + 1) % 24
    minute = 0
  }

  const hh = hour.toString().padStart(2, '0')
  const mm = minute.toString().padStart(2, '0')
  return `${hh}:${mm}`
}

export const MANUAL_LOGOUT_FLAG = 'manualLogout'

/**
 * 设置手动退出标记
 */
export function setManualLogout(flag: boolean): void {
  if (flag) {
    uni.setStorageSync(MANUAL_LOGOUT_FLAG, true)
    return
  }

  uni.removeStorageSync(MANUAL_LOGOUT_FLAG)
}

/**
 * 是否处于手动退出后的游客态
 */
export function isManualLogout(): boolean {
  return uni.getStorageSync(MANUAL_LOGOUT_FLAG) === true
}

/**
 * 是否已登录
 */
export function isLoggedIn(): boolean {
  return !!uni.getStorageSync('token')
}
