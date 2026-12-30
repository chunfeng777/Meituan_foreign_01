import type { components } from '@repo/shared'

/** 复用 OpenAPI 已有共享类型（商家侧订单模式/状态） */
export type SharedOrderMode = components['schemas']['Order']['mode']
export type SharedOrderState = components['schemas']['Order']['state']

/** 业务分类大类 */
export type ServiceCategoryId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7

export type OrderChannelKind = 0 | 1 | 2 | 3 | 4 // 0全部 1团购 2美食外卖 3超市便利 4药房配送

export type CouponState = 0 | 1 | 2 // 0待使用 1已使用 2已过期

export type PaymentMethod = 0 | 1 // 0微信支付(模拟) 1线下美元支付

export interface SymbolItem {
  id: number
  name: string
  icon: string
  color: string
  action: 'local' | 'deals' | 'food' | 'market' | 'pharmacy' | 'all' | 'orders' | 'coupons'
  categoryId?: ServiceCategoryId
}

export interface CatalogItem {
  id: number
  title: string
  subtitle: string
  /** 展示型商品可能是 "$32,000" / "仅交换" / "面议"，交易型商品为美元数字 */
  price: number | string
  /** 原价（交易型商品统一显示灰色划线原价） */
  originalPrice?: number
  /** 本地服务分类索引（0..7），交易型为 -1(外卖/超市) 或 -2(团购) */
  categoryId: number
  /** 区域索引 1海滨区 2中心区 3城南区 */
  zoneId: number
  merchantName: string
  merchantId: number
  description: string
  image: string
  isDeal: boolean
  isMarket: boolean
  isFood: boolean
  isLocalService: boolean
}

export interface MerchantInfo {
  id: number
  name: string
  rating: number
  distanceKm: number
  arrivalMinutes: number
  monthlySales: number
  deliveryFee: number
  zoneId: number
  zoneName: string
  cuisineTag: string
  openHours: string
  coverImage: string
  foodItemIds: number[]
  dealItemIds: number[]
}

export interface DishSpecGroup {
  name: string
  options: string[]
}

export interface DealCourse {
  name: string
  qty: string
  image?: string
}

export interface MarketCategory {
  id: number
  name: string
  icon: string
  itemIds: number[]
}

export interface PharmacyStore {
  id: number
  name: string
  hours: string
  distanceKm: number
  arrivalMinutes: number
  deliveryFee: number
  zoneId: number
  zoneName: string
  medIds: number[]
}

export interface PharmacyMed {
  id: number
  name: string
  spec: string
  price: number
  originalPrice: number
  badgeText: string
  themeColor: string
}

export interface OrderLine {
  itemId: number
  qty: number
  title: string
  subtitle: string
  specText: string
  unitPrice: number
  originalPrice: number
  image: string
  rxMedId?: number
}

export interface CouponTicket {
  num: number
  orderNumber: string
  dealId: number
  dealTitle: string
  merchantId: number
  merchantName: string
  zoneName: string
  image: string
  price: number
  originalPrice: number
  indexInOrder: number
  totalInOrder: number
  state: CouponState
  expiresAt: string
  usedAt?: string
}

export interface OrderRecord {
  number: string
  createdAt: string
  kind: Exclude<OrderChannelKind, 0>
  shopName: string
  merchantId: number
  status: string
  isPickup: boolean
  isCoupon: boolean
  amount: number
  deliveryFee: number
  discount: number
  dest: string
  memo: string
  pay: PaymentMethod
  lines: OrderLine[]
  rxStoreId?: number
  tickets?: CouponTicket[]
}

export interface HomeFeedSection {
  title: string
  itemIds: number[]
}
