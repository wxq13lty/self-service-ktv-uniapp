export interface Pay{
    /**	id 新增不用传*/
    id?:number;
    /**	订单类型*/
    type?:number;
    /**订单编号*/
    orderNo?:string;
    /**用户id*/
    userId?:number;
    /**店铺id*/
    storeId?:number;
    /**房间id*/
    roomId?:number;
    /**开始时间 date-time*/
    startTime?:string|number;
    /**结束时间 date-time*/
    endTime?:string|number;
    /**订单状态 1、未支付 2、待消费 3、使用中 4、已完成 5、已取消*/
    orderStatus?:number;
    /**	余额支付部分*/
    balancePay?:number;
    /**	个人支付部分*/
    cashPay?:number;
    /**	订单总价*/
    totalAmount?:number;
    /**优惠券id*/
    couponId?:number;
    /**押金*/
    deposit?:number;
    /**场地费*/
    venueFee?:number;
    /**会员抵扣*/
    memberDeduction?:number;
    /**订单详情*/
    details:OrderDetail[];
    /**	订单包含商品详情*/
    goods:OrderGoods[];
    /**	套餐id*/
    packageId?:number;
    /**父订单*/
    parentOrder?:string;
    /**	订单来源 0小程序 1抖音 2美团*/
    orderSource?:number;
    /**	支付状态 0未支付 1支付*/
    payStatus?:number;
    /**订单小时数*/
    hours?:number;
    /**电源*/
    power?:number;
    /**商品是否已选*/
    isChoose?:0|1;
}
export interface OrderDetail{
    /**	id 新增不用传*/
    id?:number;
   /**名称*/
   name?:string;
   /**内容*/
   content?:string;
   /**价格*/
   price?:number;
}
export interface OrderGoods{
    /**	id 新增不用传*/
    id?:number;
    /**订单号*/
    orderNo?:string;
    /**订单id*/
    goodsId?:number;
    /**规格id*/
    specId?:Array<number>;
    /**数量*/
    num?:number;
    /**价格*/
    price?:number;
}
export interface ParamsOrder extends  Pay{
    page:number;
    size:number;
    /**开始时间*/
    startQryTime?:string;
    /**结束时间*/
    endQryTime?:string;
}
export interface PayOrder {
    /**优惠券*/
    couponId:number|undefined;
    /**房间id*/
    roomId:number|undefined;
    /**套餐id*/
    packageId:number|undefined;
    /**订单总价*/
    totalAmount:number;
    /**支付方式*/
    payType:number;
    /**超时时间*/
    expireTime:number|undefined;
    /**取货方式*/
    deliveryType:number|undefined;
    /**店铺id*/
    storeId:number;
    /**优惠金额*/
    discountAmount:number;
    /**实际支付金额*/
    actualAmount:number;
    /**订单状态 订单状态 1、待支付 2、已支付 3、配送中 4、已完成 5、已取消*/
    orderStatus:1|2|3|4|5|undefined;
    /**取货码*/
    pickCode:string|undefined;
    /**订单类型 订单类型 1套餐 2单点*/
    orderType:1|2;
    /**本次消费订单*/
    userOrderNo:string;
    /**订单详情*/
    detailList:DetailOrder[];
}
export interface DetailOrder{
    /**	id 新增不用传*/
    id:number|undefined;
    /**	订单号 新增不用传*/
    orderNo:string|undefined;
    /**	商品id*/
    goodsId:number
/**	规格id*/
    specId:number[];
    /**数量*/
    num:number;
    /**价格*/
    price:number;
    /**	需要修改库存的选项id*/
    specInventoryId:number;
}