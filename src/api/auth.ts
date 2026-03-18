import type { AuthListResponse } from '@/api/types/auth'
import type { ApiResponse } from '@/api/types/common'
import { request } from '@/utils/request'
// 权限列表查询
export function getAuthList() {
    return request<ApiResponse<AuthListResponse>>('GET', '/app-api/app/manage/store/role/auth/list')
}
