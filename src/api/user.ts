import { request } from '@/utils/request'

// 账号密码登录
export interface LoginPasswordForm {
  username: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  expiresTime: number
  mobile: string
  refreshToken: string
  userId: number
}

// 微信验证手机号登录
export function wxMiniProgramPhone(code: string, jsCode: string) {
  return request<LoginResponse>('GET', `/app-api/app/auth/weixin-mini-app-login/${code}?jsCode=${jsCode}`)
}

// 微信jsCode登录
export function wxMiniProgram(jsCode: string) {
  return request<LoginResponse>('GET', `/auth/wx-mini-program/${jsCode}`)
}

// 获取用户信息
export interface UserInfoInterface {
  id?: number
  username?: string
  phone?: string
  nickname?: string
  avatar?: string
  email?: string
}

export function getUserInfo() {
  return request<UserInfoInterface>('GET', '/auth/user/info')
}

// 管理后台 - 获取用户详情
export interface UserDetailInterface {
  id?: number
  username?: string
  nickname?: string
  mobile?: string
  avatar?: string
  email?: string
  remark?: string
  deptId?: number
  deptName?: string
  postIds?: number[]
  sex?: number
  status?: number
  loginIp?: string
  loginDate?: string
  createTime?: string
}

export function getUserDetail(userId: number) {
  return request<UserDetailInterface>('GET', '/admin-api/system/user/get', { id: userId })
}

// 更新用户信息
export function updateUserInfo(data: UserInfoInterface) {
  return request('POST', '/auth/simple-save', data)
}

// 获取短信验证码
export function getAuthCode(phone: string) {
  return request('POST', '/agent/common/account/getAuthCode', { phone })
}

// 获取短信验证码
export interface PhoneLoginFormInterface {
  phone: string
  codeMessage: string
  jsCode: string
}

export interface PhoneLoginInterface {
  nickname: string
  phone: string
  tokenVal: string
  username: string
}

export function loginByMessage(data: PhoneLoginFormInterface) {
  return request<PhoneLoginInterface>('POST', '/agent/common/account/loginByMessage', data)
}

// 封装微信手机好登录的请求参数接口，一个是登录loginCode，一个是phoneCode
export interface LoginFormParams {
  loginCode: string
  phoneCode: string
}

export interface LoginFormResponse {
  userId: number
  mobile: string
  accessToken: string
  refreshToken: string
  expiresTime: string
}
export function loginByPhoneCode(data: LoginFormParams) {
  return request('POST', '/app-api/app/auth/weixin-mini-app-login', data, {
    'tenant-id': '10001'
  })
}

/**
 * 余额支付
 */
export function balancePay(orderNo: string) {
  return request('GET', `/app-api/user/order/payBalanced?orderNo=${orderNo}`)
}