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

/** 大众点评美食团购分类标准字典（商家可多选，前端仅展示已有入驻商家的分类） */
export type DealCategoryTag =
  | '小吃快餐'
  | '粤菜'
  | '自助餐'
  | '面包蛋糕甜品'
  | '咖啡'
  | '日式料理'
  | '火锅'
  | '西餐'
  | '小龙虾'
  | '鱼鲜海鲜'
  | '烧烤烤串'
  | '韩式料理'
  | '川菜'
  | '饮品'
  | '水果生鲜'
  | '粥粉面'
  | '地方菜系'
  | '面馆'
  | '食品滋补'
  | '湘菜'
  | '特色菜'
  | '烤肉'
  | '螺蛳粉'
  | '私房菜'
  | '茶餐厅'
  | '东北菜'
  | '早茶'
  | '家常菜'
  | '北京菜'
  | '农家菜'
  | '东南亚菜'
  | '新疆菜'
  | '江浙菜'
  | '素食'
  | '创意菜'
  | '非洲菜'
  | '中东菜'
  | '其他美食'
  | '西北民间菜'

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
  /** 商家在团购频道选择的分类标签（支持单选或多选） */
  dealCategories: DealCategoryTag[]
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

export interface FoodCategory {
  id: number
  name: string
  icon: string
  /** 归属该分类的菜品 ID（空数组表示“全部”或暂无演示上架） */
  dishIds?: number[]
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

/** 在线客服（微信服务号 / 微信客服）预留配置，由后端下发 */
export interface CustomerServiceConfig {
  /** 服务号展示名称 */
  serviceAccountName: string
  /** 微信服务号会话/主页跳转地址（H5 / 公众号菜单跳转，后端下发） */
  officialAccountUrl: string
  /** 微信小程序 wx.openCustomerServiceChat 客服链接（后端下发） */
  wxKfUrl: string
  /** 微信客服关联企业 ID（后端下发，非密钥） */
  wxCorpId: string
  /** 是否已配置真实线上跳转 */
  enabled: boolean
}
