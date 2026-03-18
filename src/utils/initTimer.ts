/**
 * 格式化时间数组：
 * - [12, 0]       → "12:00"
 * - [23, 59, 59]  → "23:59:59"
 * - 其他无效输入 → "00:00"
 */
export function formatTime(timeArr: number[] | undefined): string {
    // 1. 安全校验
    if (!Array.isArray(timeArr) || timeArr.length < 2) {
        return '00:00'
    }

    const [hour = 0, minute = 0, second] = timeArr

    const hStr = String(hour).padStart(2, '0')
    const mStr = String(minute).padStart(2, '0')

    // 2. 根据是否有秒（即数组长度是否 >=3）决定格式
    if (timeArr.length >= 3 && second !== undefined && second !== null) {
        const sStr = String(second).padStart(2, '0')
        return `${hStr}:${mStr}:${sStr}`
    } else {
        return `${hStr}:${mStr}`
    }
}
/**
 * 格式化日期数组 [2023, 1, 1] -> "2023-01-01"
 * @param timers
 * @param hour
 * @param chinese
 */
export function formatDate(timers: any, hour: boolean = false,chinese: boolean = false) {
    // 处理时间戳或日期字符串
    if (timers && !Array.isArray(timers)) {
        const date = new Date(timers);
        if (isNaN(date.getTime())) {
            return '0000-00-00';
        }

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        if (hour) {
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            const seconds = String(date.getSeconds()).padStart(2, '0');
            if (chinese){
                return `${year}年${month}月${day}日 ${hours}:${minutes}:${seconds}`;
            }
            return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
        }
        return `${year}-${month}-${day}`;
    }

    // 处理数组 [year, month, day, ...]
    if (Array.isArray(timers) && timers.length >= 3) {
        const [year, month, day, hours = 0, minutes = 0, seconds = 0] = timers;
        if (hour) {
            return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        }
        return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }

    return '0000-00-00';
}