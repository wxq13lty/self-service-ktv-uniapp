export interface StoreModel {
    id?: number
    bindId?: number
    classification?: number
    name?: string
    type?: number
    defaultCommodityId?: number
    description?: string
    state?: string
    micKey?: string
    micKeySec?: string
    lowAttenuation?: number
    deposit?: number
    cleaning?: boolean
    reserve?: boolean
    consumptionNormallyOpen?: boolean
    automaticPowerOn?: boolean
    changeSite?: boolean
    administratorPowerOnTime?: number
    liftStart?: number
    disableTimeStart?: string
    disableTimeStop?: string
    prices?: StoreModelPrices[]
    discountPrices?: StoreModelDiscountPrices[]
}

export interface StoreModelPrices {
    id?: number
    hourStart?: number
    hourStop?: number
    price?: number
}

export interface StoreModelDiscountPrices {
    id?: number
    hourStart?: number
    hourStop?: number
    price?: number
}