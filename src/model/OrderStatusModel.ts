import { MColor } from '@/utils/MColor'

export interface OrderStatusModel {
    name: string
    status?: number
    color?: OrderStatusColorModel
}

export interface OrderStatusColorModel {
    background: string | MColor
    color: string | MColor
}

export function roomOrderStatusList(): OrderStatusModel[] {
    return [
        {
            name: '全部'
            // status: undefined,
        }, 
{
            name: '待支付',
            status: 1,
            color: {
                background: 'rgba(255, 247, 244, 1)',
                color: MColor.Red
            }
        }, 
{
            name: '待消费',
            status: 2,
            color: {
                background: 'rgba(225, 247, 236, 1)',
                color: MColor.Green
            }
        }, 
{
            name: '消费中',
            status: 3,
            color: {
                background: 'rgba(255, 250, 207, 1)',
                color: MColor.Orange
            }
        }, 
{
            name: '已完成',
            status: 4,
            color: {
                background: 'rgba(255, 250, 207, 1)',
                color: MColor.Orange
            }
        }, 
{
            name: '已取消',
            status: 5,
            color: {
                background: MColor.LightGray,
                color: MColor.DarkGray
            }
        }
    ]
}

export function goodsOrderStatusList(): OrderStatusModel[] {
    return [
        {
            name: '全部'
            // status: undefined,
        }, 
{
            name: '待支付',
            status: 1,
            color: {
                background: 'rgba(255, 247, 244, 1)',
                color: MColor.Red
            }
        }, 
{
            name: '待消费',
            status: 2,
            color: {
                background: 'rgba(225, 247, 236, 1)',
                color: MColor.Green
            }
        }, 
{
            name: '配送中',
            status: 3,
            color: {
                background: 'rgba(255, 250, 207, 1)',
                color: MColor.Orange
            }
        }, 
{
            name: '已完成',
            status: 4,
            color: {
                background: 'rgba(255, 250, 207, 1)',
                color: MColor.Orange
            }
        }, 
{
            name: '已取消',
            status: 5,
            color: {
                background: MColor.LightGray,
                color: MColor.DarkGray
            }
        }
    ]
}