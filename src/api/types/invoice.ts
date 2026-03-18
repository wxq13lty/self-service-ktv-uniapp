export interface Invoice {
    id?: number;
    /**用户id*/
    userId?: number;
    /**店铺id*/
    storeId?:number;
    /**抬头id*/
    bindId?:number;
    /**开票金额*/
    amount?:number;
    /**发票url*/
    taxUrl?:string;
    /**状态*/
    state?:number;
}
export interface InvoiceTitle {
    id?: number;
    /**0个人 1 公司*/
    type?:0|1;
    /**开票主体*/
    taxName?:string;
    /**税号*/
    taxId?:string;
    /**电子邮箱*/
    taxEmail?:string;
    /**备注*/
    remark?:string;
}
export interface invoiceTitleRequest extends InvoiceTitle {
    page:number;
    size:number;
}
export interface InvoiceRequest extends Invoice {
    page:number;
    size:number;
}
export interface InvoiceResponse{
    size:number;
    total:number;
    records:Invoice[];
    current:number;
    pages:number;
}
export interface InvoiceTitleResponse {
    size:number;
    total:number;
    records:InvoiceTitle[];
    current:number;
    pages:number;
}