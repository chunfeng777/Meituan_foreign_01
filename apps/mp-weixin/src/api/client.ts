/**
 * 统一请求客户端与 Mock 模式开关
 * 后续接入真实后端时，将环境变量 VITE_USE_MOCK 设为 'false' 并配置 VITE_API_BASE_URL 即可。
 */

export const API_CONFIG = {
  baseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined) || '',
  useMock: (import.meta.env.VITE_USE_MOCK as string | undefined) !== 'false',
  timeout: 12000,
}

export interface RequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: Record<string, unknown>
  header?: Record<string, string>
}

export function httpRequest<T>(options: RequestOptions): Promise<T> {
  return new Promise((resolve, reject) => {
    const token = uni.getStorageSync('auth_token') as string | undefined
    const header: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.header || {}),
    }
    if (token) {
      header.Authorization = `Bearer ${token}`
    }

    uni.request({
      url: `${API_CONFIG.baseUrl}${options.url}`,
      method: options.method || 'GET',
      data: options.data,
      header,
      timeout: API_CONFIG.timeout,
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data as T)
        } else {
          const msg = (res.data as { message?: string } | undefined)?.message || '请求失败，请稍后重试'
          reject(new Error(msg))
        }
      },
      fail: (err) => {
        reject(new Error(err.errMsg || '网络连接异常'))
      },
    })
  })
}
