import type { ApiResponse } from '@/api/types/common'
import { isManualLogout } from '@/utils'

// 接口请求配置
const baseURL = 'http://192.168.2.120:9200'
// const baseURL = 'http://192.168.0.18:9200'
// const baseURL = 'http://192.168.2.17:9200'
// const baseURL = 'https://api.micktv.cn'

export const fileUrl = `${baseURL}/files/`

const publicApiUrls = [
	'/auth/wx-mini-program', // 微信jsCode登录
	'/auth/wx-mini-program-phone', // 微信授权手机号登录
	'/agent/common/account/getAuthCode', // 获取验证码
	'/agent/common/account/loginByMessage', // 验证码登录
	'/agent/article/view', // 各种协议和文本
	'/app-api/app/auth/weixin-mini-app-login' // 微信手机号一键登录
]

// 错误代码映射
const errorMap: { [key: number]: string } = {
	3003: '用户被锁定',
	3004: '用户未注册',
	3007: '验证码错误'
}

// 去登录页
function navToLogin() {
	// 清除登录信息
	uni.removeStorageSync('token')

	// 如果当前页面不是登录页面，则跳转到登录页面
	const pages = getCurrentPages()
	const route = pages[pages.length - 1].route
	if (route !== 'pages/login/index') {
		const { path, query } = uni.getLaunchOptionsSync()
		uni.setStorageSync('launchOptions', { path, query })
		uni.navigateTo({
			url: '/pages/login/index'
		})
	}
}

// 通过jsCode静默登录，如果登录后发现还没有手机号，则跳转登录页面
let loginPromise: Promise<boolean> | null = null
function jsCodeLogin() {
	return new Promise<boolean>((resolve, reject) => {
		uni.login({
			provider: 'weixin', // 使用微信登录
			success({ code }) {
				console.log('code', code)
				uni.request({
					method: 'POST',

					url: `${baseURL}/app-api/app/auth/wxLoginByCode?code=${code}`,
					header: {
						'tenant-id': '10001'
					},
					timeout: 30 * 1000,
					success: (res) => {
						const resData = (res.data || {}) as ApiResponse<LoginResponse>
						if (resData.code === 0) {
							const data = resData.data
							// 如果有手机号，保存登录信息
							// if (data?.phone) {
							uni.setStorageSync('token', data?.accessToken)
							uni.setStorageSync('loginInfo', data)
							resolve(true)
						} else {
							// 否则跳到登录页
							navToLogin()

							uni.showToast({
								icon: 'none',
								title: '此操作需要登录',
								duration: 5000
							})
						}
						// } else {
						//   reject(false)
						// }
					},
					fail: (err) => {
						uni.showToast({
							icon: 'error',
							title: err.errMsg || '登录失败',
							duration: 5000
						})
						reject(false)
					}
				})
			},
			fail: (err) => {
				console.error('uni.login failed', err)
				uni.showToast({
					icon: 'none',
					title: `微信登录失败:${err.errMsg}`,
					duration: 3000
				})
				reject(false)
			}
		})
	})
}

// 接口请求封装
type RequestMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'
export function request<T = any>(method: RequestMethod, url: string, data = {}): Promise<ApiResponse<T>> {
	return new Promise(async (resolve, reject) => {
		// // 订单相关、领取券码接口需要获取手机号授权
		const loginInfo = uni.getStorageSync('loginInfo')
		if ((url.includes('/order/') || url.includes('coupon/code/consume')) && !loginInfo.mobile) {
			navToLogin()
			uni.showToast({
				icon: 'none',
				title: '此操作需要登录',
				duration: 5000
			})
			return reject(new Error('该操作需要登录'))
		}
		let token = uni.getStorageSync('token')

		// H5管理端环境：直接使用storage中的token，不走微信登录
		// #ifdef H5
		const isAdminH5 = !window.location.hash.includes('embed=true')
		if (isAdminH5 && !token) {
			uni.showToast({
				icon: 'none',
				title: '请先登录管理端',
				duration: 3000
			})
			return reject(new Error('管理端未登录'))
		}
		// #endif

		// #ifndef H5
		// 如果既没有token也不在公共api列表，则直接登录
		if (!token && !publicApiUrls.some(item => url.includes(item))) {
			if (isManualLogout()) {
				console.log('[request] skip silent login because manual logout', { url })
				return reject(new Error('手动退出后不自动登录'))
			}
			// navToLogin()
			if (!loginPromise) {
				loginPromise = jsCodeLogin()
			}
			try {
				await loginPromise
				// eslint-disable-next-line unused-imports/no-unused-vars
			} catch (e) {
				return reject(new Error('自动登录失败'))
			}
			token = uni.getStorageSync('token')
		}
		// #endif
		uni.request({
			method,
			url: `${baseURL}${url}`,
			data,
			header: {
				'Authorization': `Bearer ${token}`,
				'tenant-id': '10001'
			},
			timeout: 30 * 1000,
			success: async (res) => {
				const data = (res.data || {}) as ApiResponse<T>
				if (Array.isArray(data) || data.code === 0) {
					loginPromise = null
					resolve(data)
				} else {
					// 未登录/登录过期，登录后重试请求
					if ([3000, 3001, 401].includes(data.code)) {
						if (isManualLogout()) {
							console.log('[request] skip relogin because manual logout', { url, code: data.code })
							return resolve(data)
						}
						// navToLogin()
						if (!loginPromise) {
							loginPromise = jsCodeLogin()
						}
						await loginPromise
						// @ts-expect-error 重试请求
						request.call(this, ...arguments).then(resolve).catch(reject)
					} else if (errorMap[data.code]) { // 错误代码
						uni.showToast({
							icon: 'error',
							title: errorMap[data.code],
							duration: 3000
						})
						resolve(data) // 改为resolve，让业务错误也能在then中处理
					} else {
						uni.showToast({
							icon: 'error',
							title: data.msg || '请求失败',
							duration: 3000
						})
						resolve(data) // 改为resolve，让业务错误也能在then中处理
					}
				}
			},
			fail: (res) => {
				uni.showToast({
					icon: 'error',
					title: res.errMsg || '请求失败',
					duration: 3000
				})
				reject(res.errMsg)
			},
			complete: () => {

			}
		})
	})
}

// 文件上传封装
export function uploadFile<T = any>(url: string, filePath: string, formData: FormData, name = 'file'): Promise<ApiResponse<T>> {
	return new Promise((resolve, reject) => {
		const token = uni.getStorageSync('token')
		uni.uploadFile({
			url: baseURL + url,
			filePath,
			formData,
			name,
			header: {
				Authorization: `Bearer ${token}`
			},
			timeout: 60 * 1000,
			success: (res) => {
				const resData = JSON.parse(res.data || '{}') as ApiResponse<T>
				if (resData.code === 0 || resData.code === 200) {
					resolve(resData)
				} else {
					uni.showToast({
						icon: 'error',
						title: resData.msg || '请求失败',
						duration: 5000
					})
					reject(resData)
				}
			},
			fail: (res) => {
				reject(res.errMsg)
			}
		})
	})
}