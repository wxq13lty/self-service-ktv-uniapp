export interface ShouFeiModel {
    time: string
    yaJin?: number
    // price: number;
    vipPriceList: ShouFeiItemModel[]
}

export interface ShouFeiItemModel {
    type: number
    name: string
    price: number
}