import uni from '@dcloudio/vite-plugin-uni'
import { defineConfig } from 'vite'

export default async () => {
  return defineConfig({
    plugins: [uni()],
    server: {
      port: 5174, // 修改为你需要的端口号
      host: '0.0.0.0' // 允许局域网访问
    },
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler',
          silenceDeprecations: ['legacy-js-api']
        }
      }
    }
  })
}
