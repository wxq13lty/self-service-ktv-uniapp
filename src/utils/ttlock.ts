/**
 * 通通锁蓝牙插件封装
 * 文档: https://mp.weixin.qq.com/wxopen/plugindevdoc?appid=wx43d5971c94455481
 */

let plugin: any = null
let isScanning = false
let scanCallback: ((device: TTLockDevice) => void) | null = null
let scanTimer: ReturnType<typeof setTimeout> | null = null
let currentDevice: TTLockDevice | null = null
let isOperating = false

const UNLOCK_ACTION = 3 // 开锁
const LOCK_ACTION = 6 // 闭锁
const OPERATION_TIMEOUT_MS = 15000

export interface TTLockDevice {
  lockMac: string
  lockName: string
  lockVersion?: string | Record<string, any>
  batteryLevel?: number
  lockStatus?: number
  rssi?: number
}

export interface TTLockResult {
  success: boolean
  errorCode?: number
  errorMsg?: string
  data?: any
}

export interface TTLockPassageModeConfig {
  type: number
  repeatWeekOrDays: number[]
  startDate: number
  endDate: number
}

function normalizeMac(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value.trim().toLowerCase()
}

function normalizeLockDataForOption(payload: any) {
  if (typeof payload === 'string') return payload
  if (payload && typeof payload === 'object' && typeof payload.lockData === 'string') {
    return payload.lockData
  }
  return payload
}

export function initTTLock(): any {
  // #ifdef MP-WEIXIN
  if (!plugin) {
    try {
      plugin = requirePlugin('ttlock-plugin')
      console.log('[TTLock] 插件加载成功')
      plugin.setShowLog(true, (...args: any[]) => {
        console.log('[TTLock]', ...args)
      })
    } catch (error) {
      console.error('[TTLock] 插件加载失败:', error)
      throw new Error('TTLock plugin load failed, please check plugin config')
    }
  }
  // #endif

  // #ifndef MP-WEIXIN
  console.warn('[TTLock] 非微信小程序环境，插件不可用')
  // #endif

  return plugin
}

export function getTTLock(): any {
  if (!plugin) {
    return initTTLock()
  }
  return plugin
}

export async function checkBluetoothPermission(): Promise<boolean> {
  return new Promise((resolve) => {
    // #ifdef MP-WEIXIN
    uni.getSetting({
      success: (res) => {
        if (res.authSetting['scope.bluetooth']) {
          console.log('[TTLock] Bluetooth permission granted')
          resolve(true)
          return
        }

        uni.authorize({
          scope: 'scope.bluetooth',
          success: () => {
            console.log('[TTLock] 蓝牙权限授权成功')
            resolve(true)
          },
          fail: (err) => {
            console.error('[TTLock] 蓝牙权限未授权', err)
            uni.showModal({
              title: 'Bluetooth Permission Required',
              content: '请开启蓝牙权限以连接智能门锁',
              success: (modalRes) => {
                if (modalRes.confirm) {
                  uni.openSetting()
                }
              }
            })
            resolve(false)
          }
        })
      },
      fail: () => {
        resolve(false)
      }
    })
    // #endif

    // #ifndef MP-WEIXIN
    resolve(false)
    // #endif
  })
}

export function startScanLock(
  onDeviceFound: (device: TTLockDevice) => void,
  timeout: number = 10000
): Promise<TTLockDevice[]> {
  return new Promise(async (resolve, reject) => {
    // #ifndef MP-WEIXIN
    reject(new Error('仅支持微信小程序环境'))
    return
    // #endif

    // #ifdef MP-WEIXIN
    if (isScanning) {
      console.warn('[TTLock] 正在扫描中，请先停止')
      reject(new Error('Scanning is already in progress'))
      return
    }

    const hasPermission = await checkBluetoothPermission()
    if (!hasPermission) {
      reject(new Error('Bluetooth permission not granted'))
      return
    }

    const p = getTTLock()
    isScanning = true
    scanCallback = onDeviceFound
    const foundDevices: TTLockDevice[] = []

    console.log('[TTLock] 开始扫描蓝牙锁...')

    scanTimer = setTimeout(() => {
      if (isScanning) {
        stopScanLock()
        resolve(foundDevices)
      }
    }, timeout)

    p.startScanBleDevice((lockData: any) => {
      console.log('[TTLock] 发现设备:', lockData)

      const lockMac = String(lockData.lockMac || lockData.MAC || lockData.deviceId || '').trim()
      if (!lockMac) {
        console.warn('[TTLock] 扫描到的设备缺少 MAC，已忽略', lockData)
        return
      }

      const device: TTLockDevice = {
        lockMac,
        lockName: lockData.lockName || lockData.deviceName || '未知设备',
        lockVersion: lockData.lockVersion,
        batteryLevel: lockData.batteryLevel ?? lockData.electricQuantity,
        lockStatus: lockData.lockStatus,
        rssi: lockData.rssi
      }

      const normalizedMac = normalizeMac(device.lockMac)
      const exists = foundDevices.find(d => normalizeMac(d.lockMac) === normalizedMac)
      if (!exists) {
        foundDevices.push(device)
      }

      if (scanCallback) {
        scanCallback(device)
      }
    })
    // #endif
  })
}

export function stopScanLock(): void {
  // #ifdef MP-WEIXIN
  if (!isScanning) return

  const p = getTTLock()
  p.stopScanBleDevice()

  if (scanTimer) {
    clearTimeout(scanTimer)
    scanTimer = null
  }

  isScanning = false
  scanCallback = null
  console.log('[TTLock] 停止扫描')
  // #endif
}

function isTTLockSuccess(res: any): boolean {
  if (!res || typeof res !== 'object') return false
  if (res.success === true) return true
  if (res.errorCode === 0) return true
  if (res.code === 0) return true
  return false
}

function executePluginOperation(
  actionName: string,
  executor: (pluginInstance: any) => Promise<any> | any
): Promise<TTLockResult> {
  return new Promise((resolve, reject) => {
    // #ifndef MP-WEIXIN
    reject(new Error('仅支持微信小程序环境'))
    return
    // #endif

    // #ifdef MP-WEIXIN
    if (isOperating) {
      reject(new Error('Another lock operation is in progress'))
      return
    }

    isOperating = true
    stopScanLock()

    let settled = false

    const done = (result: TTLockResult) => {
      if (settled) return
      settled = true
      isOperating = false
      resolve(result)
    }

    const fail = (error: Error) => {
      if (settled) return
      settled = true
      isOperating = false
      reject(error)
    }

    const timer = setTimeout(() => {
      done({
        success: false,
        errorMsg: `${actionName}操作超时，请重试`
      })
    }, OPERATION_TIMEOUT_MS)

    const handleResult = (res: any) => {
      clearTimeout(timer)
      if (isTTLockSuccess(res)) {
        console.log(`[TTLock] ${actionName}成功`, res)
        done({
          success: true,
          data: res
        })
        return
      }

      console.error(`[TTLock] ${actionName}失败`, res)
      done({
        success: false,
        errorCode: res?.errorCode,
        errorMsg: res?.errorMsg || `${actionName}失败`,
        data: res
      })
    }

    const handleError = (error: any) => {
      clearTimeout(timer)
      console.error(`[TTLock] ${actionName}异常`, error)
      fail(new Error(error?.message || error?.errorMsg || `${actionName}过程发生异常`))
    }

    try {
      const p = getTTLock()
      const result = executor(p)
      if (result && typeof result.then === 'function') {
        result.then(handleResult).catch(handleError)
        return
      }
      handleResult(result)
    } catch (error: any) {
      handleError(error)
    }
    // #endif
  })
}

function controlDevice(
  device: TTLockDevice,
  lockData: any,
  actionType: number,
  actionName: '开锁' | '关锁'
): Promise<TTLockResult> {
  return new Promise((resolve, reject) => {
    // #ifndef MP-WEIXIN
    reject(new Error('仅支持微信小程序环境'))
    return
    // #endif

    // #ifdef MP-WEIXIN
    if (isOperating) {
      reject(new Error('Another lock operation is in progress'))
      return
    }

    isOperating = true
    currentDevice = device

    console.log(`[TTLock] 开始${actionName}..`, device.lockMac)

    const p = getTTLock()
    stopScanLock()

    let settled = false

    const done = (result: TTLockResult) => {
      if (settled) return
      settled = true
      isOperating = false
      resolve(result)
    }

    const fail = (error: Error) => {
      if (settled) return
      settled = true
      isOperating = false
      reject(error)
    }

    const timer = setTimeout(() => {
      done({
        success: false,
        errorMsg: `${actionName}操作超时，请重试`
      })
    }, OPERATION_TIMEOUT_MS)

    const handleControlResult = (res: any) => {
      clearTimeout(timer)

      if (isTTLockSuccess(res)) {
        // 插件返回动作和请求动作不一致时，按失败处理，避免“关锁触发开锁”
        const actualAction = Number(res?.controlAction)
        if (Number.isFinite(actualAction) && actualAction !== actionType) {
          console.error(`[TTLock] ${actionName}动作不一致`, {
            requestedAction: actionType,
            actualAction,
            result: res
          })
          done({
            success: false,
            errorCode: res?.errorCode,
            errorMsg: `${actionName}动作异常(请求:${actionType}, 实际:${actualAction})`
          })
          return
        }

        console.log(`[TTLock] ${actionName}成功`, res)
        done({
          success: true,
          data: res
        })
        return
      }

      console.error(`[TTLock] ${actionName}失败`, res)
      done({
        success: false,
        errorCode: res?.errorCode,
        errorMsg: res?.errorMsg || `${actionName}失败`
      })
    }

    const handleControlError = (error: any) => {
      clearTimeout(timer)
      console.error(`[TTLock] ${actionName}异常`, error)
      fail(new Error(error?.message || error?.errorMsg || `${actionName}过程发生异常`))
    }

    try {
      // 优先走官方 Demo 的 option 方式：controlLock({ controlAction, lockData, ... })
      const optionCallResult = p.controlLock({
        controlAction: actionType,
        lockData: normalizeLockDataForOption(lockData),
        serverTime: Date.now()
      })

      if (optionCallResult && typeof optionCallResult.then === 'function') {
        console.log(`[TTLock] ${actionName}调用方式: option`)
        optionCallResult.then(handleControlResult).catch(handleControlError)
        return
      }

      // 降级兼容历史调用方式
      console.log(`[TTLock] ${actionName}调用方式: legacy-fallback`)
      p.controlLock(lockData, actionType, handleControlResult)
    } catch (error: any) {
      handleControlError(error)
    }
    // #endif
  })
}

export function unlock(device: TTLockDevice, lockData: any): Promise<TTLockResult> {
    console.log('[TTLock] 开始开锁...', UNLOCK_ACTION)
  return controlDevice(device, lockData, UNLOCK_ACTION, '开锁')
}

export function lock(device: TTLockDevice, lockData: any): Promise<TTLockResult> {
  console.log('[TTLock] 开始关锁...', LOCK_ACTION)
  return controlDevice(device, lockData, LOCK_ACTION, '关锁')
}

export function setLockTime(lockData: any, serverTime: number = Date.now()): Promise<TTLockResult> {
  return executePluginOperation('校准锁时间', p =>
    p.setLockTime({
      lockData: normalizeLockDataForOption(lockData),
      serverTime
    }))
}

export function getLockStatus(lockData: any): Promise<TTLockResult> {
  return executePluginOperation('查询锁状态', p =>
    p.getLockStatus({
      lockData: normalizeLockDataForOption(lockData)
    }))
}

export function configPassageMode(lockData: any, config: TTLockPassageModeConfig): Promise<TTLockResult> {
  return executePluginOperation('设置常开模式', p =>
    p.configPassageMode({
      lockData: normalizeLockDataForOption(lockData),
      config
    }))
}

export function getPassageMode(lockData: any): Promise<TTLockResult> {
  return executePluginOperation('查询常开模式', p =>
    p.getPassageMode({
      lockData: normalizeLockDataForOption(lockData)
    }))
}

export function clearPassageMode(lockData: any): Promise<TTLockResult> {
  return executePluginOperation('清空常开模式', p =>
    p.clearPassageMode({
      lockData: normalizeLockDataForOption(lockData)
    }))
}

export function setAutomaticLockingPeriod(lockData: any, seconds: number): Promise<TTLockResult> {
  return executePluginOperation('设置自动闭锁时间', p =>
    p.setAutomaticLockingPeriod({
      lockData: normalizeLockDataForOption(lockData),
      seconds
    }))
}

export function getAutomaticLockingPeriod(lockData: any): Promise<TTLockResult> {
  return executePluginOperation('查询自动闭锁时间', p =>
    p.getAutomaticLockingPeriod({
      lockData: normalizeLockDataForOption(lockData)
    }))
}

export function getAllValidPasscode(lockData: any): Promise<TTLockResult> {
  return executePluginOperation('查询有效密码', p =>
    p.getAllValidPasscode({
      lockData: normalizeLockDataForOption(lockData)
    }))
}

export function getAdminPasscode(lockData: any): Promise<TTLockResult> {
  return executePluginOperation('查询管理员密码', p =>
    p.getAdminPasscode({
      lockData: normalizeLockDataForOption(lockData)
    }))
}

export function resetLock(lockData: any): Promise<TTLockResult> {
  return executePluginOperation('重置智能锁', p =>
    p.resetLock({
      lockData: normalizeLockDataForOption(lockData)
    }))
}

export function addICCard(
  lockData: any,
  startDate: number,
  endDate: number,
  callback?: (result: any) => void
): Promise<TTLockResult> {
  return executePluginOperation('添加IC卡', p =>
    p.addICCard({
      startDate,
      endDate,
      lockData: normalizeLockDataForOption(lockData),
      callback
    }))
}

export function modifyAdminPasscode(lockData: any, passcode: string): Promise<TTLockResult> {
  return executePluginOperation('修改管理员密码', p =>
    p.modifyAdminPasscode({
      lockData: normalizeLockDataForOption(lockData),
      newPasscode: passcode
    }))
}

export function finishOperation(): void {
  // #ifdef MP-WEIXIN
  try {
    const p = getTTLock()
    p.finishOperations()
  } catch (error) {
    console.warn('[TTLock] finishOperation 执行异常:', error)
  } finally {
    currentDevice = null
    console.log('[TTLock] 操作完成')
  }
  // #endif
}

export function stopAllOperations(): void {
  // #ifdef MP-WEIXIN
  try {
    const p = getTTLock()
    p.stopAllOperations()
  } catch (error) {
    console.warn('[TTLock] stopAllOperations 执行异常:', error)
  }

  isScanning = false
  isOperating = false
  currentDevice = null
  scanCallback = null

  if (scanTimer) {
    clearTimeout(scanTimer)
    scanTimer = null
  }

  console.log('[TTLock] Stop all operations')
  // #endif
}

export function getScanStatus(): boolean {
  return isScanning
}

export function getOperationStatus(): boolean {
  return isOperating
}

export function getCurrentDevice(): TTLockDevice | null {
  return currentDevice
}
