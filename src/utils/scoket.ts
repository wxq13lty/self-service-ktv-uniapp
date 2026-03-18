import {  userRommId, userSocket } from '@/stores/app'

/**
 * WebSocket 封装类
 * 具有自动重连、心跳检测、消息订阅等功能
 */
class SocketService {
  private url: string = ''
  private socketTask: UniApp.SocketTask | null = null
  private isConnected: boolean = false
  private heartbeatTimer: any = null
  private reconnectTimer: any = null
  private reconnectCount: number = 0
  private maxReconnectCount: number = 5
  private heartbeatInterval: number = 30000 // 30秒心跳一次
  
  // 消息回调映射
  private messageCallbacks: Map<string, Function[]> = new Map()

  constructor() {
    // 默认 WebSocket 地址，根据项目 request.ts 中的 baseURL 推断
    this.url = 'ws://192.168.2.84:9200'
  }

  /**
   * 初始化并连接
   */
  connect(url?: string) {
    if (url) this.url = url
    if (this.isConnected) return

    console.log('Connecting to WebSocket:', this.url)

    const token = uni.getStorageSync('token')
    const roomStore = userRommId()
    const socketStore = userSocket()
    
    // 构建连接参数，带上房间号等信息
    const connectUrl = `${this.url}/infra/ws/${roomStore.roomId}`

    this.socketTask = uni.connectSocket({
      url: connectUrl,
      header: {
        'content-type': 'application/json',
        'tenant-id': '10001'
      },
      success: () => {
        console.log('WebSocket connect request success')
      },
      fail: (err) => {
        console.error('WebSocket connect request failed', err)
        this.reconnect()
      }
    })

    this.socketTask.onOpen(() => {
      console.log('WebSocket connection opened')
      this.isConnected = true
      this.reconnectCount = 0
      
      // 同步到 Pinia store
      socketStore.setSocket(this)
      
      this.startHeartbeat()
      this.emit('open', null)
    })

    this.socketTask.onMessage((res) => {
      const socketStore = userSocket()
      try {
        let data = JSON.parse(res.data)
        
        // 过滤空数据（针对 SONG_LIST_UPDATE 类型）
        if (data.type === 'SONG_LIST_UPDATE' && Array.isArray(data.data)) {
          // data.data = data.data.filter(item => item.songId)
          //过虑掉songId为空的
          data.data = data.data.filter(item => item.songId !== '')
        }

        // 保存到 store
        socketStore.setLatestMessage(data)
        
        this.emit('message', data)
        if (data.type) {
          this.emit(data.type, data)
        }
      } catch (e) {
        // 保存原始消息到 store
        socketStore.setLatestMessage(res.data)
        
        this.emit('message', res.data)
      }
    })

    this.socketTask.onClose(() => {
      console.log('WebSocket connection closed')
      this.isConnected = false
      this.stopHeartbeat()
      this.emit('close', null)
      this.reconnect()
    })

    this.socketTask.onError((err) => {
      console.error('WebSocket error:', err)
      this.isConnected = false
      this.stopHeartbeat()
      this.emit('error', err)
      this.reconnect()
    })
  }

  /**
   * 发送消息
   */
  send(data: any) {
    if (!this.isConnected || !this.socketTask) {
      console.warn('WebSocket is not connected, cannot send message')
      return false
    }

    const message = typeof data === 'object' ? JSON.stringify(data) : String(data)
    
    this.socketTask.send({
      data: message,
      fail: (err) => {
        console.error('Failed to send message', err)
      }
    })
    return true
  }

  /**
   * 互动功能专用发送方法
   */
  // 发弹幕
  sendBarrage(content: string) {
    return this.send({
      type: 'barrage',
      content,
      timestamp: Date.now()
    })
  }

  // 发照片
  sendPhoto(photoUrl: string) {
    return this.send({
      type: 'photo',
      url: photoUrl,
      timestamp: Date.now()
    })
  }

  // 送祝福
  sendBlessing(theme: string, content: string) {
    return this.send({
      type: 'blessing',
      theme,
      content,
      timestamp: Date.now()
    })
  }

  // 发表情
  sendEmoji(emojiName: string) {
    return this.send({
      type: 'emoji',
      name: emojiName,
      timestamp: Date.now()
    })
  }

  /**
   * 订阅消息
   */
  on(event: string, callback: Function) {
    if (!this.messageCallbacks.has(event)) {
      this.messageCallbacks.set(event, [])
    }
    this.messageCallbacks.get(event)?.push(callback)
  }

  /**
   * 取消订阅
   */
  off(event: string, callback?: Function) {
    if (!callback) {
      this.messageCallbacks.delete(event)
    } else {
      const callbacks = this.messageCallbacks.get(event)
      if (callbacks) {
        const index = callbacks.indexOf(callback)
        if (index !== -1) {
          callbacks.splice(index, 1)
        }
      }
    }
  }

  /**
   * 关闭连接
   */
  close() {
    if (this.socketTask) {
      this.socketTask.close({
        success: () => {
          this.isConnected = false
          this.stopHeartbeat()
          console.log('WebSocket closed manually')
        }
      })
    }
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
    }
  }

  private emit(event: string, data: any) {
    const callbacks = this.messageCallbacks.get(event)
    if (callbacks) {
      callbacks.forEach(cb => cb(data))
    }
  }

  private startHeartbeat() {
    this.stopHeartbeat()
    this.heartbeatTimer = setInterval(() => {
      if (this.isConnected) {
        this.send({ type: 'ping' })
      }
    }, this.heartbeatInterval)
  }

  private stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  private reconnect() {
    if (this.reconnectCount >= this.maxReconnectCount) {
      console.warn('Max reconnect attempts reached')
      return
    }

    if (this.reconnectTimer) clearTimeout(this.reconnectTimer)
    
    this.reconnectTimer = setTimeout(() => {
      console.log(`Reconnecting attempt ${this.reconnectCount + 1}...`)
      this.reconnectCount++
      this.connect()
    }, 5000)
  }
}

// 导出单例
const socket = new SocketService()
export default socket

