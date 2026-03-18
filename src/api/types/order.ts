/**
 * 商品订单DTO
 */
export type AppUserGoodsOrderDTO = {
    /** 订单ID */
    id?: number;

    /** 订单类型 */
    type?: number;

    /** 订单号 */
    orderNo?: string;

    /** 用户ID */
    userId?: number;

    /** 店铺ID */
    storeId?: number;

    /** 房间ID */
    roomId?: number;

    /** 开始时间 */
    startTime?: string; // ISO 8601格式日期时间字符串

    /** 结束时间 */
    endTime?: string;   // ISO 8601格式日期时间字符串

    /** 订单状态 1、未支付 2、待消费 3、使用中 4、已完成 5、已取消 */
    orderStatus?: number;

    /** 余额支付部分 */
    balancePay?: number;

    /** 个人支付部分 */
    cashPay?: number;

    /** 订单总价 */
    totalAmount?: number;

    /** 优惠券id */
    couponId?: number;

    /** 押金 */
    deposit?: number;

    /** 场地费 */
    venueFee?: number;

    /** 会员抵抗 */
    memberDeduction?: number;

    /** 创建时间 */
    createTime?: string; // ISO 8601格式日期时间字符串

    /** 房间名称 */
    roomName?: string;

    /** 支付超时时间 */
    expireTime?: string; // ISO 8601格式日期时间字符串

    /** 门店名称 */
    storeName?: string;

    /** 门店封面 */
    bannerUri?: string;

    /** 商品数量 */
    goodsNum?: number;

    /** 订单来源 0小程序 1抖音 2美团 */
    orderSource?: 0 | 1 | 2;

    /** 支付状态 0未支付 1支付 */
    payStatus?: 0 | 1;

    /** 订单小时数 */
    hours?: number;
    /**订单详情*/
    details?:AppUserOrderDetailDTO[]
    /**商品明细*/
    goodsVOS?:AppUserOrderGoodsDTO[]
};

export interface AppUserOrderDetailDTO {
    /** ID */
    id: number;

    /** 名称 */
    name: string;

    /** 内容 */
    content: string;

    /** 价格 */
    price: number;
}
/**
 * 用户订单商品DTO
 */
export interface AppUserOrderGoodsDTO {
    /** ID */
    id: number;

    /** 订单号 */
    orderNo: string;

    /** 商品id */
    goodsId: number;

    /** 规格id数组 */
    specId: number[];

    /** 数量 */
    num: number;

    /** 价格 */
    price: number;

    /** 商品名称 */
    goodsName: string;

    /** 规格名称（可能是字符串或数组，根据实际数据结构调整） */
    specName:  string[];
}
export interface ParamsGood extends AppUserGoodsOrderDTO{
    /** 分页查询参数 */
    page?: number;
    /** 分页查询参数 */
    size?: number;
    /** 开始时间 查询用 */
    startTime?: string; // date-time
    /** 结束时间 查询用 */
    endTime?: string; // date-time
}