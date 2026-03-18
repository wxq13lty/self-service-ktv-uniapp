/** 套餐
 价格 + 押金 + 优惠券 + 会员折扣
 预付 如果已经开始订单过后10分钟 假设 一个小时 100 元 预付 100 / 60 = 6元/分钟 将扣除 6元 最终返回金额 100 - 6 = 94元
 预付金额 + 押金
 团购
 平台金额 + 押金
 venueFee -》总额
 * */
import type {TaoCanModel} from "@/model/TaoCanModel";
import type {RoomPriceItem, StoreRoomItem, StoreRoomOrderModel} from "@/api/types/store";
import {TimeUtils} from "@/utils/TimeUtils";
/**
 * 判断套餐在指定时间是否可用
 * @param data - 套餐数据对象，包含 startHour 和 endHour 等属性
 * @param compareTime - 可选参数，用于比较的时间（支持 Date、string、number 类型）
 *                      如果不传则默认使用当前时间
 * @returns {boolean} - true 表示套餐在该时间可用，false 表示不可用
 *
 * @example
 * // 套餐可用时间为 10:00-22:00
 * isAvailable(packageData, '2026-03-10 15:00:00') // true
 * isAvailable(packageData, '2026-03-10 23:00:00') // false
 * isAvailable(packageData) // 判断当前时间是否可用
 */
export function isAvailable(data: TaoCanModel, compareTime?: Date | string | number): boolean {
    // 获取当前套餐可用时间，格式如 "01:12"
    const startHour = data.startHour || '00:00'
    const endHour = data.endHour || '23:59'

    // 如果开始和结束都是 00:00，可能表示全天可用
    if (startHour === '00:00' && endHour === '00:00') {
        return true
    }

    // 获取用于比较的时间
    // 获取用于比较的时间
    let compareDate = parseTime(compareTime)
    // 获取比较时间的小时和分钟（使用本地时间）
    const compareHour = compareDate.getHours()
    const compareMinute = compareDate.getMinutes()

    console.log('比较时间:', compareHour + ':' + compareMinute)
    console.log('套餐时间:', startHour + '-' + endHour)

    // 将比较时间转换为分钟数
    const compareTimeInMinutes = compareHour * 60 + compareMinute

    // 解析开始时间
    const [startHourStr, startMinuteStr] = startHour.split(':')
    const startTimeInMinutes = parseInt(startHourStr) * 60 + parseInt(startMinuteStr)

    // 解析结束时间
    const [endHourStr, endMinuteStr] = endHour.split(':')
    let endTimeInMinutes = parseInt(endHourStr) * 60 + parseInt(endMinuteStr)

    // 处理跨夜情况
    if (endTimeInMinutes < startTimeInMinutes) {
        return compareTimeInMinutes >= startTimeInMinutes || compareTimeInMinutes < endTimeInMinutes
    } else {
        return compareTimeInMinutes >= startTimeInMinutes && compareTimeInMinutes < endTimeInMinutes
    }
}
/**
 * 判断当前（或所选）时间是否接近套餐结束时间（1小时之内）
 * @param data - 套餐数据
 * @param compareTime - 可选，用于比较的时间，如果不传则使用当前时间
 * @param thresholdMinutes - 阈值分钟数，默认60分钟（1小时）
 * @returns {Object}
 * @value isNearEndTime - 是否接近结束
 * @value minutesUntilEnd - 距离结束的分钟数
 * @example
 * isNearEndTime(packageData) // 判断当前时间是否接近套餐结束1小时
 * isNearEndTime(packageData, '2026-03-10 23:00:00') // 判断指定时间是否接近套餐结束1小时
 * isNearEndTime(packageData, '2026-03-10 23:00:00', 30) // 判断指定时间是否接近套餐结束30分钟
 */
export function isNearEndTime(data: TaoCanModel, compareTime?: Date | string | number, thresholdMinutes: number = 60): { isNearEndTime: boolean, minutesUntilEnd: number} {
    // 获取套餐的结束时间
    const endHour = data.endHour || '23:59'

    // 如果结束时间是 00:00（全天可用），特殊处理
    if (data.startHour === '00:00' && endHour === '00:00') {
        // 全天可用的套餐，没有明确的结束时间，默认返回false
        return {isNearEndTime: false, minutesUntilEnd: 0}
    }

    // 获取用于比较的时间
    let compareDate = parseTime(compareTime)
    // 获取当前时间的小时和分钟
    const currentHour = compareDate.getHours()
    const currentMinute = compareDate.getMinutes()

    // 将当前时间转换为分钟数
    const currentTimeInMinutes = currentHour * 60 + currentMinute

    // 解析结束时间
    const [endHourStr, endMinuteStr] = endHour.split(':')
    let endTimeInMinutes = parseInt(endHourStr) * 60 + parseInt(endMinuteStr)

    // 解析开始时间（用于跨夜判断）
    const startHour = data.startHour || '00:00'
    const [startHourStr, startMinuteStr] = startHour.split(':')
    const startTimeInMinutes = parseInt(startHourStr) * 60 + parseInt(startMinuteStr)

    // 处理跨夜情况
    if (endTimeInMinutes < startTimeInMinutes) {
        // 跨夜情况：结束时间在第二天
        // 如果当前时间在开始时间之后（今天），结束时间是明天
        if (currentTimeInMinutes >= startTimeInMinutes) {
            // 今天的时间段，结束时间是明天的 endTimeInMinutes
            // 计算距离明天结束时间还有多久
            const minutesUntilEnd = (24 * 60 - currentTimeInMinutes) + endTimeInMinutes
            return {
                minutesUntilEnd: minutesUntilEnd,
                isNearEndTime: minutesUntilEnd <= thresholdMinutes
            }
        } else {
            // 当前时间在凌晨，结束时间在今天（跨夜情况的后半段）
            const minutesUntilEnd = endTimeInMinutes - currentTimeInMinutes
            return {
                minutesUntilEnd: minutesUntilEnd,
                isNearEndTime: minutesUntilEnd <= thresholdMinutes
            }
        }
    } else {
        // 正常情况：结束时间在同一天
        // 如果当前时间已经超过结束时间，返回false
        if (currentTimeInMinutes >= endTimeInMinutes) {
            return {
                minutesUntilEnd: 0,
                isNearEndTime: false
            }
        }

        // 计算距离结束时间还有多少分钟
        const minutesUntilEnd = endTimeInMinutes - currentTimeInMinutes
        return {
            minutesUntilEnd: minutesUntilEnd,
            isNearEndTime: minutesUntilEnd <= thresholdMinutes
        }
    }
}
/**
 * 解析时间字符串为 Date 对象
 * @param time - 可选参数，用于比较的时间（支持 Date、string、number 类型）
 * @returns {Date} - 如果时间有效返回 Date 对象，否则返回 Date()
 */
function parseTime(time?: Date | string | number): Date {
    if (!time) {
        return new Date()
    }

    const date = new Date(time)
    if (isNaN(date.getTime())) {
        console.error('无效的时间格式:', time)
        return new Date()
    }
    return date
}
/**
 * 获取当前时间对应的价格
 * @param data - 套餐数据
 * @param compareTime - 可选参数，用于比较的时间（支持 Date、string、number 类型）
 * @returns {Object}
 * @value price - 当前时间对应的价格
 * @value hourStart - 开始时间
 * @value hourStop - 结束时间
 * */
export function getCurrentPrice(data: StoreRoomItem, compareTime?: Date | string | number): RoomPriceItem {
    const compare = parseTime(compareTime)
    // 获取当前小时（0-23）
    const currentHour = compare.getHours()
    if (!data.price){
        return {
            id: 0,
            price: 0,
            hourStart: 0,
            hourStop: 0
        }
    }
    // 遍历价格区间
    for (const item of data.price) {
        let startHour = item.hourStart
        let stopHour = item.hourStop

        // 处理 0 点的情况（24点）
        // if (startHour === 0) startHour = 24
        // if (stopHour === 0) stopHour = 24

        // 判断当前小时是否在区间内
        // 处理跨天的情况（比如 22:00 - 02:00）
        if (stopHour < startHour) {
            // 跨天区间
            if (currentHour >= startHour || currentHour < stopHour) {
                return {
                    id: item.id,
                    price: item.price,
                    hourStart: startHour,
                    hourStop: stopHour
                }
            }
        } else {
            // 正常区间
            if (currentHour >= startHour && currentHour < stopHour) {
                return {
                    id: item.id,
                    price: item.price,
                    hourStart: startHour,
                    hourStop: stopHour
                }
            }
        }
    }

    // 如果没有找到匹配的价格区间，返回默认值
    return { price: 0, hourStart: 0, hourStop:0,id:0}
}
/**
 * 格式化小时数为时间字符串
 * @param hour - 小时数（0-24）
 * @returns {string} - 格式化的时间字符串（如 "00:00"）
 */
export function formatHour(hour: number): string {
    if (hour === 24) {
        return "00:00"
    }
    return `${hour.toString().padStart(2, '0')}:00`
}
/**
 * 将日期数字或字符串数组转换为中文星期显示字符串
 * @param useDay - 星期数组，可以是数字数组(1-7)或字符串数组('1'-'7')
 * @returns 返回格式化的星期字符串，例如：'周一、二、三'，空数组或undefined返回空字符串
 */
export function useDayString(useDay: number[] | string[] |undefined){
    if (useDay && useDay.length === 0 || !useDay){
        return ''
    }
    const dictionary: Record<number, string> = {
        1: '周一',
        2: '二',
        3: '三',
        4: '四',
        5: '五',
        6: '六',
        7: '日'
    }
    useDay = useDay.map(item => Number(item))
    // 重排 由 小到大
    useDay = useDay.sort((a, b) => a - b)
    return useDay
        .map(item => dictionary[Number(item)] || '')
        .filter(Boolean).join('、')
}
/**
 * 判断是不是节假日
 * @param date - 待判断的日期
 * @returns {boolean} - true: 是节假日，false: 不是节假日
 * */
export function isHoliday(date: Date | number = new Date().getTime()): boolean {
    const newDate = new Date(date)
    const year = newDate.getFullYear()
    const month = newDate.getMonth() + 1
    const day = newDate.getDate()

    // 获取星期几（0-6，0代表周日）
    const weekDay = newDate.getDay()

    // 判断是否是周末（周六或周日）
    if (weekDay === 0 || weekDay === 6) {
        return true
    }

    // 格式化成 MMDD 格式便于比较
    const dateStr = `${month.toString().padStart(2, '0')}${day.toString().padStart(2, '0')}`

    // 获取农历日期
    const lunar = getLunarDate(year, month, day)

    // ==================== 固定公历节假日 ====================
    // 元旦：1月1日
    if (dateStr === '0101') return true

    // 劳动节：5月1日
    if (dateStr === '0501') return true

    // 国庆节：10月1日-3日
    if (dateStr >= '1001' && dateStr <= '1003') return true

    // ==================== 农历节假日 ====================
    // 春节：正月初一至初三
    if (lunar.month === 1 && lunar.day >= 1 && lunar.day <= 3) return true

    // 清明节：清明日（4月4日或5日）
    const qingmingDate = getQingmingDate(year)
    if (month === qingmingDate.month && day === qingmingDate.day) return true

    // 端午节：五月初五
    if (lunar.month === 5 && lunar.day === 5) return true

    // 中秋节：八月十五
    if (lunar.month === 8 && lunar.day === 15) return true

    // 默认不是节假日
    return false
}

/**
 * 获取农历日期
 * @param year - 公历年
 * @param month - 公历月（1-12）
 * @param day - 公历日
 * @returns 农历年月日信息
 */
function getLunarDate(year: number, month: number, day: number): {
    year: number;      // 农历年
    month: number;     // 农历月（1-12，闰月用负数表示？这里统一用正数，通过isLeap判断）
    day: number;       // 农历日
    isLeap: boolean;   // 是否是闰月
    festival?: string; // 农历节日
}
{
    // 1900-2100年农历数据表
    // 每个元素代表一年的农历数据：前12位表示每月天数(0=29天,1=30天)，后4位表示闰月信息
    const lunarInfo = [
        0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2, // 1900-1909
        0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977, // 1910-1919
        0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970, // 1920-1929
        0x06566,0x0d4a0,0x0ea50,0x06e95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d7,0x0c950, // 1930-1939
        0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557, // 1940-1949
        0x06ca0,0x0b550,0x15355,0x04da0,0x0a5b0,0x14573,0x052b0,0x0a9a8,0x0e950,0x06aa0, // 1950-1959
        0x0aea6,0x0ab50,0x04b60,0x0aae4,0x0a570,0x05260,0x0f263,0x0d950,0x05b57,0x056a0, // 1960-1969
        0x096d0,0x04dd5,0x04ad0,0x0a4d0,0x0d4d4,0x0d250,0x0d558,0x0b540,0x0b6a0,0x195a6, // 1970-1979
        0x095b0,0x049b0,0x0a974,0x0a4b0,0x0b27a,0x06a50,0x06d40,0x0af46,0x0ab60,0x09570, // 1980-1989
        0x04af5,0x04970,0x064b0,0x074a3,0x0ea50,0x06b58,0x055c0,0x0ab60,0x096d5,0x092e0, // 1990-1999
        0x0c960,0x0d954,0x0d4a0,0x0da50,0x07552,0x056a0,0x0abb7,0x025d0,0x092d0,0x0cab5, // 2000-2009
        0x0a950,0x0b4a0,0x0baa4,0x0ad50,0x055d9,0x04ba0,0x0a5b0,0x15176,0x052b0,0x0a930, // 2010-2019
        0x07954,0x06aa0,0x0ad50,0x05b52,0x04b60,0x0a6e6,0x0a4e0,0x0d260,0x0ea65,0x0d530, // 2020-2029
        0x05aa0,0x076a3,0x096d0,0x04bd7,0x04ad0,0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45, // 2030-2039
        0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0, // 2040-2049
        0x04b60,0x0a4e0,0x0d260,0x0ea65,0x0d530,0x05aa0,0x076a3,0x096d0,0x04af6,0x04ad0, // 2050-2059
        0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45,0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577, // 2060-2069
        0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0,0x04b60,0x0a4e0,0x0d260,0x0ea65,0x0d530, // 2070-2079
        0x05aa0,0x076a3,0x096d0,0x04af6,0x04ad0,0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45, // 2080-2089
        0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0, // 2090-2099
        0x04b60,0x0a4e0,0x0d260,0x0ea65,0x0d530,0x05aa0,0x076a3,0x096d0                 // 2100-2107
    ]

    // 农历节日
    const lunarFestivals: Record<string, string> = {
        '1-1': '春节',
        '1-15': '元宵节',
        '2-2': '龙抬头',
        '5-5': '端午节',
        '7-7': '七夕节',
        '7-15': '中元节',
        '8-15': '中秋节',
        '9-9': '重阳节',
        '12-8': '腊八节',
        '12-23': '小年',
        '12-30': '除夕'
    }

    // 检查年份是否在有效范围内
    if (year < 1900 || year > 2100) {
        throw new Error('年份超出范围（1900-2100）')
    }

    // 获取指定年份的农历数据
    function getLunarYearData(year: number): {
        monthDays: number[],  // 每月天数
        leapMonth: number     // 闰月月份（0表示无闰月）
    } {
        const data = lunarInfo[year - 1900]
        const monthDays: number[] = []

        // 解析每月天数（前12位）
        for (let i = 0; i < 12; i++) {
            monthDays.push((data >> (12 - i - 1)) & 0x01 ? 30 : 29)
        }

        // 解析闰月信息（后4位）
        const leapMonth = data & 0x0f

        return { monthDays, leapMonth }
    }

    // 计算公历日期到1900年1月31日的天数
    function getSolarDays(year: number, month: number, day: number): number {
        let days = 0
        const monthDays = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

        // 计算年份天数
        for (let y = 1900; y < year; y++) {
            days += isLeapYear(y) ? 366 : 365
        }

        // 计算月份天数
        for (let m = 0; m < month - 1; m++) {
            days += monthDays[m]
        }

        // 加上当月天数
        days += day - 1

        return days
    }

    // 判断闰年
    function isLeapYear(y: number): boolean {
        return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
    }

    // 计算农历日期
    function calculateLunar(solarDays: number): {
        year: number,
        month: number,
        day: number,
        isLeap: boolean
    } {
        let lunarYear = 1900
        let lunarDays = solarDays

        // 确定农历年份
        while (lunarDays >= 0) {
            const { monthDays, leapMonth } = getLunarYearData(lunarYear)
            let yearDays = monthDays.reduce((sum, days) => sum + days, 0)

            // 如果有闰月，加上闰月天数
            if (leapMonth > 0) {
                yearDays += monthDays[leapMonth - 1]
            }

            if (lunarDays < yearDays) {
                break
            }

            lunarDays -= yearDays
            lunarYear++
        }

        // 确定农历月份和日期
        const { monthDays, leapMonth } = getLunarYearData(lunarYear)
        let lunarMonth = 1
        let isLeap = false

        // 遍历月份
        for (let m = 0; m < 12; m++) {
            const monthDay = monthDays[m]

            // 检查是否有闰月
            if (leapMonth > 0 && m + 1 === leapMonth && !isLeap) {
                // 先处理闰月
                if (lunarDays < monthDay) {
                    isLeap = true
                    break
                }
                lunarDays -= monthDay
                // 再处理下一个月
                continue
            }

            if (lunarDays < monthDay) {
                lunarMonth = m + 1
                break
            }

            lunarDays -= monthDay
            lunarMonth = m + 2
        }

        return {
            year: lunarYear,
            month: lunarMonth,
            day: lunarDays + 1,
            isLeap
        }
    }

    // 计算公历天数
    const solarDays = getSolarDays(year, month, day)

    // 转换为农历
    const lunar = calculateLunar(solarDays)

    // 检查是否有农历节日
    const festivalKey = `${lunar.month}-${lunar.day}`
    const festival = lunarFestivals[festivalKey]

    return {
        ...lunar,
        festival
    }
}

/**
 * 获取清明节日期
 * 清明节通常在4月4日或5日
 */
function getQingmingDate(year: number): { month: number; day: number } {
    // 简化计算：通常4月4日或5日
    // 精确计算需要复杂的公式，这里简单处理
    if (year % 4 === 0) {
        return { month: 4, day: 4 } // 闰年4月4日
    } else {
        return { month: 4, day: 5 } // 平年4月5日
    }
}

/**
 * 价格段可用性结果
 */
export interface ReservationTimeSegment {
    year: number;
    month: number;
    day: number;
    hourStart: number;  // 开始小时
    hourStop: number;   // 结束小时
    price: number;      // 单价（元/小时）
    available: boolean; // 是否可用
    orderStatus: number|null;
}

/**
 * 获取还未被预定和使用的时间段
 * @param orderVOList 订单列表
 * @param tims 价格段列表
 * @returns 每个价格段的可用性
 */
export function getAvailableTimeSegments(orderVOList: StoreRoomOrderModel[], tims: RoomPriceItem[]): ReservationTimeSegment[] {
    // 边界判断
    if (!orderVOList || !tims) {
        return [];
    }
    // 取当天零点的时间戳（用于计算偏移）
    const now = new Date();
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    // 使用所有订单（不再过滤状态）
    const allOrders = orderVOList;

    // 将每个价格段转换为分钟区间（从当天零点开始）
    const segments = tims.map(item => {
        let startMin = item.hourStart * 60;
        let endMin = item.hourStop * 60;
        // 如果结束小时 <= 开始小时，说明跨天，结束时间加上24小时
        if (item.hourStop <= item.hourStart) {
            endMin += 24 * 60;
        }
        return {
            ...item,
            startMin,
            endMin,
        };
    });

    // 将订单转换为分钟区间，并保留订单状态
    const orderIntervals = allOrders.map(order => ({
        startMin: (Number(order.startTime) - dayStart) / (60 * 1000),
        endMin: (Number(order.endTime) - dayStart) / (60 * 1000),
        status: order.orderStatus,
    }));

    // 判断每个价格段是否与任何订单重叠，并记录订单状态
    return segments.map(seg => {
        // 查找第一个重叠的订单（理论上一个时间段最多被一个订单占用）
        const overlappingOrder = orderIntervals.find(order =>
            Math.max(seg.startMin, order.startMin) < Math.min(seg.endMin, order.endMin)
        );

        const available = !overlappingOrder;           // 无重叠订单则可用
        const orderStatus = overlappingOrder ? overlappingOrder.status : null; // 无订单时返回 null

        return {
            year: now.getFullYear(),
            month: now.getMonth() + 1,
            day: now.getDate(),
            hourStart: seg.hourStart,
            hourStop: seg.hourStop,
            price: seg.price,
            available,
            orderStatus,
        };
    });
}