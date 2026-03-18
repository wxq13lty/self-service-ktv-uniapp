export function numberElseString(input?: number | string, defaultValue?: string) {
    return typeof input === 'number' ? (`${input}rpx`) : (input ?? defaultValue)
}

export function systemStatusBarHeight() {
    return uni.getSystemInfoSync().statusBarHeight ?? 0
}

// export function weiXinStatusBarHeight():number {
// }

export function weiXinBottomHeight(): number {
    return uni.getSystemInfoSync().safeAreaInsets?.bottom ?? 0
}

export function toMinCount(input: number, count: number): string {
    return input.toString().padStart(count, '0')
}

export function numberToChinese(input: number): string {
    switch (input) {
        case 0:
            return '零'
        case 1:
            return '一'
        case 2:
            return '二'
        case 3:
            return '三'
        case 4:
            return '四'
        case 5:
            return '五'
        case 6:
            return '六'
        case 7:
            return '七'
        case 8:
            return '八'
        case 9:
            return '九'
        case 10:
            return '十'
        default:
            return input.toString()
    }
}

export function listToString(list: any[], split?: string): string {
    let str = ''
    const split1 = split ?? ''
    for (let i = 0; i < list.length; i++) {
        if (str.length > 0) {
            str += split1
        }
        str += list[i]
    }
    return str
}

export function getOffsetTopInParent(instance: any, childId: any, parentId: any): Promise<number> {
    return new Promise((resolve, reject) => {
        uni.createSelectorQuery()
            .in(instance)
            .select(`#${childId}`)
            .boundingClientRect((child) => {
                if (!child) return reject(new Error(`未找到子节点 #${childId}`))
                uni.createSelectorQuery()
                    .in(instance)
                    .select(`#${parentId}`)
                    .boundingClientRect((parent) => {
                        if (!parent) return reject(new Error(`未找到父节点 #${parentId}`))
                        // 相对父容器的偏移量
                        resolve(child.top - parent.top)
                    })
                    .exec()
            })
            .exec()
    })
}

export function getOffsetTopInParent1(instance: any, childId: any, parentId: any) {
    uni.createSelectorQuery()
        .in(instance)
        .select(`#${childId}`)
        .boundingClientRect((child) => {
            // if (!child) return reject(new Error(`未找到子节点 #${childId}`))
            uni.createSelectorQuery()
                .in(instance)
                .select(`#${parentId}`)
                .boundingClientRect((parent) => {
                    // if (!parent) return reject(new Error(`未找到父节点 #${parentId}`))
                    // 相对父容器的偏移量
                    return child.top - parent.top
                })
                .exec()
        })
        .exec()
    return 0
}