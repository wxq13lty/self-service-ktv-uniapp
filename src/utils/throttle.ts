/**
 * 正确的节流函数（固定时间内只执行一次）
 * @param fn 要节流的函数
 * @param interval 节流间隔时间(ms)
 * @returns 节流后的函数（带cancel方法）
 */
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  interval: number = 500
) {
  let timer: any = null;
  // 标记是否处于冷却期
  let isCooling = false;

  const throttledFunc = function (this: ThisParameterType<T>, ...args: Parameters<T>) {
    // 如果处于冷却期，直接返回
    if (isCooling) return;

    // 立即执行一次目标函数
    fn.apply(this, args);
    // 标记进入冷却期
    isCooling = true;
    // 间隔时间后，解除冷却期
    timer = setTimeout(() => {
      isCooling = false;
      timer = null;
    }, interval);
  };

  // 手动取消节流（可选，组件卸载时用）
  throttledFunc.cancel = function () {
    if (timer) clearTimeout(timer);
    timer = null;
    isCooling = false;
  };

  return throttledFunc;
}