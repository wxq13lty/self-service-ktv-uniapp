// timeUtils.ts
export const TimeUtils = {
  /**
   * 获取当前毫秒级时间戳（13位）
   */
  getTimeStamp(): number {
    return Date.now()
  },

  /**
   * 时间戳转自定义格式时间
   * @param timestamp 时间戳或Date对象
   */
  timeStampToTime(timestamp: string | number | Date): string {
    const date = new Date(timestamp)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0') // 月份从0开始
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    const seconds = String(date.getSeconds()).padStart(2, '0')

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
  },

  /**
   * 将时间转换为时间戳
   */
  timeToTimeStamp(timeStr: string): number {
    // 替换字符是为了兼容iOS系统
    let newTime = timeStr.replace(/-|\./g, '/')
    newTime = newTime.replace(/年/g, '/').replace(/月/g, '/').replace(/日/g, '')

    // 处理不完整的日期字符串
    if (newTime.length === 4) newTime += '/01/01 00:00:00'
    if (newTime.length === 7) newTime += '/01 00:00:00'
    if (newTime.length === 10) newTime += ' 00:00:00'

    return Date.parse(newTime)
  },

  /**
   * 判断是否为今天
   */
  isToday(timeStr: string): boolean {
    const inputDate = new Date(timeStr.replace(/-/g, '/'))
    const today = new Date()
    return inputDate.toDateString() === today.toDateString()
  },

  /**
   * 比较两个时间大小
   */
  compareTimes(time1: string, time2: string): boolean {
    return this.timeToTimeStamp(time1) > this.timeToTimeStamp(time2)
  },
  /**
   * 获取今天以及后7天时间
   * @return {Array}
   * */
  getTodayAndAfterSevenDays(chinese: boolean = false): string[] {
    const days: string[] = [] // 存放日期 下标 0 为今天 1 为周二 2 为周三 以此类推
    const date = new Date()
    if (chinese){
      for (let i = 0; i < 7; i++) {
        // 创建新的日期对象，避免引用问题
        const currentDate = new Date(date)
        // 添加 i 天
        currentDate.setDate(date.getDate() + i)

        // 格式化日期为 月日 今天 明天 后天 周一 周二 周三周四 五六日
        const month = (currentDate.getMonth() + 1).toString().padStart(2, '0')
        const day = currentDate.getDate().toString().padStart(2, '0')
        let dayC = ''
        switch (currentDate.getDay()) {
          case 1:
            dayC = '周一'
            break
          case 2:
            dayC = '周二'
            break
          case 3:
            dayC = '周三'
            break
          case 4:
            dayC = '周四'
            break
          case 5:
            dayC = '周五'
            break
          case 6:
            dayC = '周六'
            break
          case 0:
            dayC = '周日'
            break
        }
        // 今天 明天 后天
        if (currentDate === new Date()){
          dayC = '今天'
        }else if (currentDate.getTime() - new Date().getTime() === 24 * 60 * 60 * 1000){
          dayC = '明天'
        }else if (currentDate.getTime() - new Date().getTime() === 2 * 24 * 60 * 60 * 1000){
          dayC = '后天'
        }
        days.push(`${month}月${day}日 ${dayC}`)
      }
      return days
    }
    for (let i = 0; i < 7; i++) {
      // 创建新的日期对象，避免引用问题
      const currentDate = new Date(date)
      // 添加 i 天
      currentDate.setDate(date.getDate() + i)

      // 格式化日期为 MM/DD
      const month = (currentDate.getMonth() + 1).toString().padStart(2, '0')
      const day = currentDate.getDate().toString().padStart(2, '0')
      days.push(`${month}/${day}`)
    }

    return days
  },
  /**
   *  格式化日期为 MM/DD
   * */
  formatToMMDD(): string {
    const date = new Date()
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    return `${month}/${day}`
  },
  /**
   * 格式化日期 MM/DD -> YYYY-MM-DD HH:mm:ss
   * */
  formatMMDDToYYYYMMDD(dateStr: string,hour: string = ''): number {
    try {
      // 1. 清理日期字符串，提取月份和日期
      let month = '', day = ''

      if (dateStr.includes('/')) {
        [month, day] = dateStr.split('/')
      } else if (dateStr.includes('-')) {
        [month, day] = dateStr.split('-')
      } else if (dateStr.includes('月')) {
        const matches = dateStr.match(/(\d{1,2})月(\d{1,2})日/)
        if (matches) {
          month = matches[1]
          day = matches[2]
        }
      } else {
        console.error('不支持的日期格式:', dateStr)
        return NaN
      }

      // 2. 验证月份和日期
      month = month.trim()
      day = day.trim()

      if (!month || !day || isNaN(Number(month)) || isNaN(Number(day))) {
        console.error('无效的日期数字:', {month, day})
        return NaN
      }

      // 3. 构建完整日期时间字符串
      const year = new Date().getFullYear()
      const hourStr = hour || '00:00'

      // 确保小时格式正确
      const [hours, minutes] = hourStr.split(':')
      const formattedHour = `${hours.padStart(2, '0')}:${(minutes || '00').padStart(2, '0')}`

      const dateTimeStr = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')} ${formattedHour}:00`

      // 4. 创建Date对象（替换-为/以兼容iOS）
      const date = new Date(dateTimeStr.replace(/-/g, '/'))

      // 5. 验证日期是否有效
      if (isNaN(date.getTime())) {
        console.error('无效的日期时间:', dateTimeStr)
        return NaN
      }

      return date.getTime()

    } catch (error) {
      console.error('formatMMDDToYYYYMMDD 错误:', error, {dateStr, hour})
      return NaN
    }
  },
  /**格式化日期 时间戳 -> {year:YYYY-MM-DD,hour:HH:mm}*/
  formatTimestampToYearMonthDayHour(timestamp: number): {year: string,hour: string} {
    if (timestamp === 0){
      return {
        year: '',
        hour: ''
      }
    }
    const date = new Date(timestamp)
    return {
      year: `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`,
      hour: `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
    }
  },
  /**将时间戳转成MM月DD日 HH:mm*/
  formatTimestampToMMDDHHmm(timestamp: number): string {
    const date = new Date(timestamp)
    return `${(date.getMonth() + 1).toString().padStart(2, '0')}月${date.getDate().toString().padStart(2, '0')}日 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
  },
  /**
   * 将时间字符串（HH:mm）转换为小时数（支持小数）
   * @param time 时间字符串，格式：HH:mm 或 H:mm
   * @returns 小时数，例如：09:30 -> 9.5，23:45 -> 23.75
   */
  timeToHour(time: string): number {
    if (!time) return 0

    // 分割小时和分钟
    const [hours, minutes] = time.split(':').map(Number)

    // 验证数字有效性
    if (isNaN(hours) || isNaN(minutes)) {
      console.warn('时间格式错误:', time)
      return 0
    }

    // 计算小时数（小时 + 分钟/60）
    return hours + (minutes / 60)
  },
  /**
   * 将时间戳转为时间字符串 yyyy.MM.dd
   * @param timestamp 时间戳
   * @returns 时间字符串
   * */
  timestampToYYYYMMDD(timestamp: number): string {
    const date = new Date(timestamp)
    return `${date.getFullYear()}.${(date.getMonth() + 1).toString().padStart(2, '0')}.${date.getDate().toString().padStart(2, '0')}`
  }
}