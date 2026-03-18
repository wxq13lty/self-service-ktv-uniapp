import type {
	AppAutomationRuleDTO,
	IPageAppAutomationRuleVO
} from '@/api/types/automation'
import { request } from '@/utils/request'

/**
 * 获取自动化规则列表
 * @param data 查询参数
 */
export function getAutomationRuleList(data: AppAutomationRuleDTO) {
	return request<IPageAppAutomationRuleVO>('POST', '/app-api/automation/rule/list', data)
}

/**
 * 添加自动化规则
 * @param data 规则数据
 */
export function addAutomationRule(data: AppAutomationRuleDTO) {
	return request<number>('POST', '/app-api/automation/rule/add', data)
}

/**
 * 删除自动化规则
 * @param id 规则ID
 */
export function deleteAutomationRule(id: number) {
	return request<string>('GET', '/app-api/automation/rule/delete', { id })
}

/**
 * 修改自动化规则
 * @param data 规则数据（必须包含id）
 */
export function updateAutomationRule(data: AppAutomationRuleDTO) {
	return request<string>('POST', '/app-api/automation/rule/update', data)
}
