import {payWeixin} from "@/api/pay";
interface PayWeixinParams {
    orderNo: string;
    merchantNo: string;
    price: number;
    goodsName: string;
    miniappId: string;
    merchantAppUrl: string;
    merchantPhone: string;
    notifyUrl: string;
    split: boolean;
    divideDetail: string;
}
type Inversion =  "develop" | "trial" | "release" | undefined
/**
 *
 * 微信支付 半屏弹窗
 * @param {String} params
 * @param envVersion "develop" | "trial" | "release" | undefined
 * */
export async function payWeixinHalfScreen(params: string,envVersion:Inversion) {
    try {
        const res = await payWeixin(params)
        // 检查返回数据是否包含必要的支付参数
        if (!res || !res.data) {
            uni.showToast({
                title: '支付参数获取失败',
                icon: 'none'
            })
            return Promise.reject(res)
        }else {
            uni.openEmbeddedMiniProgram({
                path:res.data.prePayTn,
                appId: res.data.appId,
                envVersion:envVersion,
                success: function (result) {
                    // 获取支付结果
                    return result
                },
                fail: function (error) {
                    return error
                }
            })
        }
    }catch (e) {
        return e
    }
}