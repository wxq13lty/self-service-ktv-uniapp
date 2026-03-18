import type {
    InvoiceRequest,
    InvoiceResponse,
    InvoiceTitle,
    invoiceTitleRequest,
    InvoiceTitleResponse
} from '@/api/types/invoice'
import { request } from '@/utils/request'

// 获取发票列表
export function getInvoiceList(data: InvoiceRequest) {
    return request<InvoiceResponse>('POST', '/app-api/user/invoiceRecord/list', data)
}
// 添加抬头
export function addInvoiceTitle(data: InvoiceTitle) {
    return request<InvoiceTitleResponse>('POST', '/app-api/user/invoiceTitle/add', data)
}
export function updateInvoiceTitle(data: InvoiceTitle) {
    return request<InvoiceTitleResponse>('PUT', '/app-api/user/invoiceTitle/update', data)
}
export function deleteInvoiceTitle(data: { id: number }) {
    return request<InvoiceTitleResponse>('PUT', `/app-api/user/invoiceTitle/delete?id=${data.id}`)
}
// 抬头列表
export function getInvoiceTitleList(data: invoiceTitleRequest) {
    return request<InvoiceTitleResponse>('POST', '/app-api/user/invoiceTitle/list', data)
}