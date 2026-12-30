export interface SafeHeaderMetrics {
  statusBarHeight: number
  navBarHeight: number
  totalHeaderHeight: number
  capsuleRightInset: number
  capsuleHeight: number
}

let cachedMetrics: SafeHeaderMetrics | null = null

/** 获取微信小程序顶部状态栏与胶囊安全区指标（非微信端提供合理回退值） */
export function getSafeHeaderMetrics(): SafeHeaderMetrics {
  if (cachedMetrics) return cachedMetrics

  let statusBarHeight = 10
  let windowWidth = 375
  let navBarHeight = 46
  let capsuleRightInset = 14
  let capsuleHeight = 32

  try {
    const winInfo = uni.getWindowInfo ? uni.getWindowInfo() : uni.getSystemInfoSync()
    statusBarHeight = winInfo.statusBarHeight || 10
    windowWidth = winInfo.windowWidth || 375
  } catch {
    // fallback defaults
  }

  // #ifdef MP-WEIXIN
  capsuleRightInset = 96
  try {
    const menu = uni.getMenuButtonBoundingClientRect()
    if (menu && menu.height > 0) {
      capsuleHeight = menu.height
      const gap = Math.max(4, menu.top - statusBarHeight)
      navBarHeight = menu.height + gap * 2
      capsuleRightInset = Math.max(88, windowWidth - menu.left + 8)
    }
  } catch {
    // fallback defaults
  }
  // #endif

  cachedMetrics = {
    statusBarHeight,
    navBarHeight,
    totalHeaderHeight: statusBarHeight + navBarHeight,
    capsuleRightInset,
    capsuleHeight,
  }
  return cachedMetrics
}

/** 美元格式化 */
export function formatUsd(amount: number): string {
  const clean = Number(amount.toFixed(2))
  return `$${clean}`
}

/** 判断价格是否为非数字文案（如“面议”“仅交换”） */
export function isTextPrice(price: number | string): boolean {
  if (typeof price === 'number') return false
  return Number.isNaN(Number.parseInt(String(price).replace('$', ''), 10))
}

/** 格式化 12 位券码为 4-4-4 分组 */
export function formatVoucherCode(num: number): string {
  return String(num).replace(/(\d{4})(?=\d)/g, '$1 ')
}

/** 格式化当前时间字符串 */
export function formatNowDateTime(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

/** 计算偏移天数后的 YYYY-MM-DD */
export function formatOffsetDate(days: number): string {
  const d = new Date(Date.now() + days * 86400000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
