// utils/debounce.ts (建议放在小程序的工具类文件夹中)
/**
 * 微信小程序适配版防抖函数
 * @param fn 要防抖的函数
 * @param delay 防抖延迟时间(ms)
 * @returns 防抖后的函数（带cancel方法）
 */
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number = 300
) {
  // 小程序中定时器标识为any类型，避免类型报错
  let timer: any = null;

  // 防抖核心函数，保留this指向和参数传递
  const debouncedFunc = function (this: ThisParameterType<T>, ...args: Parameters<T>) {
    // 清除之前的定时器，重新计时
    if (timer) clearTimeout(timer);
    
    // 小程序中直接使用setTimeout，无需window前缀
    timer = setTimeout(() => {
      fn.apply(this, args);
      timer = null; // 执行后清空定时器，避免内存泄漏
    }, delay);
  };

  // 手动取消防抖的方法（比如页面卸载时调用）
  debouncedFunc.cancel = function () {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };

  return debouncedFunc;
}