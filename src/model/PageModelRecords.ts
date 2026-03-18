export interface PageModelRecords<T> {
    size: number
    total: number
    records: T[]
    pages: number
    current: number
}