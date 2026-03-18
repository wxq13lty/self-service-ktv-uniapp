import type {addCommodityT} from "@/api/types/commodity";

export interface RechargeAdd {
    id?:number|null; // 规则id新增不用传
    storeId:number; // 店铺id
    rechargeAmount:number; // 充值金额
    giftAmount:number; // 赠送金额
    giftCommodity:any[]; // 赠送商品
}
export interface RechargeResponse {
    size:number;
    total:number;
    pages:number;
    current:number;
    records:RechargeList[]
}
export interface RechargeList {
    // 规则id新增不用传
    id?:number|null;
    // 店铺id
    storeId:number;
    // 充值金额
    rechargeAmount:number;
    // 赠送金额
    giftAmount:number;
    // 赠送商品
    giftCommodity:addCommodityT[];
}
export interface RequestInterface{
    id?:number|null;
    storeId?:number|null;
    rechargeAmount?:number|null;
    giftAmount?:number|null;
    giftCommodity?:number|null;
    page:number;
    size:number;
}