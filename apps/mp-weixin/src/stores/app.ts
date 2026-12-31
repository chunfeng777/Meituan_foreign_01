import { reactive } from 'vue'
import { appApi } from '../api'
import type {
  CouponTicket,
  OrderChannelKind,
  OrderLine,
  OrderRecord,
  PaymentMethod,
} from '../types/domain'
import { formatNowDateTime, formatOffsetDate } from '../utils/system'

export interface AppState {
  // 当前地址与支付偏好
  addressIndex: number
  payMethod: PaymentMethod
  // 外卖频道状态：0 美食外卖，1 超市便利，2 药房配送
  foodChannelMode: 0 | 1 | 2
  // 超市底栏索引：0 首页，1 分类，2 购物车，3 我的
  marketTabIndex: 0 | 1 | 2 | 3
  // 超市分类页状态
  marketAisle: number
  marketExpanded: boolean
  // 独立购物车：按商家 ID (0,1,2 为餐饮，3 为华人自营超市) 分开存储
  baskets: Record<number, Record<number, number>>
  // 超市购物车未勾选集合（itemId -> true 表示不结算）
  marketExcluded: Record<number, boolean>
  marketSlotIndex: number
  // 餐饮店铺级状态：配送(false) / 到店自取(true)
  pickupByMerchant: Record<number, boolean>
  // 餐饮店铺满 15 减 3 领券状态
  offerByMerchant: Record<number, boolean>
  // 菜品规格（同款共用）
  dishFlavors: Record<number, string>
  // 收藏状态
  favoriteItems: Record<number, boolean>
  favoriteMerchants: Record<number, boolean>
  // 药房独立购物车（按药房 ID 0,1,2 分隔）
  rxBags: Record<number, Record<number, number>>
  // 订单与团购券
  orders: OrderRecord[]
  voucherSerial: number
  // 订单页默认筛选类型
  orderFilterType: OrderChannelKind
  // 本地服务页预选分类（-1 全部）
  localSelectedCat: number
  // 外卖进店定位菜品 ID
  pendingFocusDishId: number | null
  // 全局共享半屏弹窗
  showServiceDirectory: boolean
  showSupportSheet: boolean
  supportFaqIndex: number
  showAddressSheet: boolean
  contactTargetItemId: number | null
}

export const appStore = reactive<AppState>({
  addressIndex: 0,
  payMethod: 0,
  foodChannelMode: 0,
  marketTabIndex: 0,
  marketAisle: 0,
  marketExpanded: false,
  baskets: { 0: {}, 1: {}, 2: {}, 3: {} },
  marketExcluded: {},
  marketSlotIndex: 0,
  pickupByMerchant: { 0: false, 1: false, 2: false },
  offerByMerchant: { 0: false, 1: false, 2: false },
  dishFlavors: {},
  favoriteItems: {},
  favoriteMerchants: {},
  rxBags: { 0: {}, 1: {}, 2: {} },
  orders: [],
  voucherSerial: 861002360000,
  orderFilterType: 0,
  localSelectedCat: -1,
  pendingFocusDishId: null,
  showServiceDirectory: false,
  showSupportSheet: false,
  supportFaqIndex: -1,
  showAddressSheet: false,
  contactTargetItemId: null,
})

/* -------------------- 购物车与金额计算 -------------------- */

export function getMerchantBasket(merchantId: number): Record<number, number> {
  if (!appStore.baskets[merchantId]) {
    appStore.baskets[merchantId] = {}
  }
  return appStore.baskets[merchantId]
}

export function getItemQty(merchantId: number, itemId: number): number {
  return getMerchantBasket(merchantId)[itemId] || 0
}

export function changeItemQty(merchantId: number, itemId: number, delta: number): void {
  const bag = getMerchantBasket(merchantId)
  const next = Math.max(0, (bag[itemId] || 0) + delta)
  if (next === 0) {
    delete bag[itemId]
  } else {
    bag[itemId] = next
    if (merchantId === 3 && delta > 0) {
      delete appStore.marketExcluded[itemId]
    }
  }
}

export function clearMerchantBasket(merchantId: number): void {
  appStore.baskets[merchantId] = {}
}

export function getBasketItemIds(merchantId: number): number[] {
  const bag = getMerchantBasket(merchantId)
  return Object.keys(bag)
    .map((k) => Number(k))
    .filter((id) => (bag[id] || 0) > 0)
}

export function getMerchantBasketCount(merchantId: number): number {
  const bag = getMerchantBasket(merchantId)
  return Object.values(bag).reduce((sum, n) => sum + (n || 0), 0)
}

export function getMerchantBasketSubtotal(merchantId: number): number {
  const bag = getMerchantBasket(merchantId)
  return Object.entries(bag).reduce((sum, [idStr, qty]) => {
    const item = appApi.getItemById(Number(idStr))
    if (!item || typeof item.price !== 'number') return sum
    return sum + item.price * qty
  }, 0)
}

export function getFoodDiscount(merchantId: number): number {
  if (!appStore.offerByMerchant[merchantId]) return 0
  return getMerchantBasketSubtotal(merchantId) >= 15 ? 3 : 0
}

export function getFoodPayable(merchantId: number): number {
  const sub = getMerchantBasketSubtotal(merchantId)
  if (sub <= 0) return 0
  const fee = appStore.pickupByMerchant[merchantId] ? 0 : 2
  return Math.max(0, sub + fee - getFoodDiscount(merchantId))
}

/* -------------------- 超市购物车（支持单选/全选/移除） -------------------- */

export function getMarketPickedIds(): number[] {
  return getBasketItemIds(3).filter((id) => !appStore.marketExcluded[id])
}

export function getMarketPickedUnits(): number {
  const bag = getMerchantBasket(3)
  return getMarketPickedIds().reduce((sum, id) => sum + (bag[id] || 0), 0)
}

export function getMarketPickedSubtotal(): number {
  const bag = getMerchantBasket(3)
  return getMarketPickedIds().reduce((sum, id) => {
    const item = appApi.getItemById(id)
    if (!item || typeof item.price !== 'number') return sum
    return sum + item.price * (bag[id] || 0)
  }, 0)
}

export function getMarketPayable(): number {
  const units = getMarketPickedUnits()
  if (units <= 0) return 0
  return getMarketPickedSubtotal() + 2
}

export function toggleMarketItemCheck(itemId: number): void {
  if (appStore.marketExcluded[itemId]) {
    delete appStore.marketExcluded[itemId]
  } else {
    appStore.marketExcluded[itemId] = true
  }
}

export function toggleMarketSelectAll(): void {
  const allIds = getBasketItemIds(3)
  const pickedCount = getMarketPickedIds().length
  const shouldUnselectAll = allIds.length > 0 && pickedCount === allIds.length
  allIds.forEach((id) => {
    if (shouldUnselectAll) {
      appStore.marketExcluded[id] = true
    } else {
      delete appStore.marketExcluded[id]
    }
  })
}

export function removeMarketPickedItems(): void {
  const bag = getMerchantBasket(3)
  getMarketPickedIds().forEach((id) => {
    delete bag[id]
    delete appStore.marketExcluded[id]
  })
}

/* -------------------- 药房购物车 -------------------- */

export function getRxBag(storeId: number): Record<number, number> {
  if (!appStore.rxBags[storeId]) appStore.rxBags[storeId] = {}
  return appStore.rxBags[storeId]
}

export function changeRxQty(storeId: number, medId: number, delta: number): void {
  const bag = getRxBag(storeId)
  const next = Math.max(0, (bag[medId] || 0) + delta)
  if (next === 0) delete bag[medId]
  else bag[medId] = next
}

export function getRxLines(storeId: number): { medId: number; qty: number }[] {
  const bag = getRxBag(storeId)
  return Object.entries(bag)
    .map(([k, q]) => ({ medId: Number(k), qty: q }))
    .filter((x) => x.qty > 0)
}

export function getRxSubtotal(storeId: number): number {
  const meds = appApi.getPharmacyMedsSync()
  return getRxLines(storeId).reduce((sum, line) => {
    const med = meds.find((m) => m.id === line.medId)
    return sum + (med ? med.price * line.qty : 0)
  }, 0)
}

/* -------------------- 订单与团购券 -------------------- */

function nextOrderNumber(): string {
  return `SM${20260001 + appStore.orders.length}`
}

export function createFoodOrder(params: {
  merchantId: number
  whenText: string
  utensilText: string
  memo: string
  pay: PaymentMethod
}): OrderRecord {
  const merchant = appApi.getMerchantById(params.merchantId)!
  const isPickup = Boolean(appStore.pickupByMerchant[params.merchantId])
  const bag = getMerchantBasket(params.merchantId)
  const ids = getBasketItemIds(params.merchantId)
  const discount = getFoodDiscount(params.merchantId)
  const deliveryFee = isPickup ? 0 : 2
  const amount = getFoodPayable(params.merchantId)
  const addresses = appApi.getAddresses()

  const lines: OrderLine[] = ids.map((itemId) => {
    const item = appApi.getItemById(itemId)!
    return {
      itemId,
      qty: bag[itemId],
      title: item.title,
      subtitle: item.subtitle,
      specText: appStore.dishFlavors[itemId] || item.subtitle,
      unitPrice: Number(item.price),
      originalPrice: item.originalPrice || Number(item.price),
      image: item.image,
    }
  })

  const order: OrderRecord = {
    number: nextOrderNumber(),
    createdAt: formatNowDateTime(),
    kind: 2,
    shopName: merchant.name,
    merchantId: merchant.id,
    status: params.pay === 1 ? '待线下收款' : '商家待接单',
    isPickup,
    isCoupon: false,
    amount,
    deliveryFee,
    discount,
    dest: isPickup
      ? `${merchant.zoneName} · 取餐号 A${101 + appStore.orders.length} · ${params.whenText}`
      : `${addresses[appStore.addressIndex]} · ${params.whenText}`,
    memo: params.utensilText + (params.memo ? ` · ${params.memo}` : ''),
    pay: params.pay,
    lines,
  }

  appStore.orders.unshift(order)
  if (discount > 0) appStore.offerByMerchant[params.merchantId] = false
  clearMerchantBasket(params.merchantId)
  return order
}

export function createMarketOrder(params: { memo: string; pay: PaymentMethod }): OrderRecord {
  const bag = getMerchantBasket(3)
  const pickedIds = getMarketPickedIds()
  const addresses = appApi.getAddresses()
  const slots = appApi.getMarketSlots()
  const amount = getMarketPayable()

  const lines: OrderLine[] = pickedIds.map((itemId) => {
    const item = appApi.getItemById(itemId)!
    return {
      itemId,
      qty: bag[itemId],
      title: item.title,
      subtitle: item.subtitle,
      specText: item.subtitle,
      unitPrice: Number(item.price),
      originalPrice: item.originalPrice || Number(item.price),
      image: item.image,
    }
  })

  const order: OrderRecord = {
    number: nextOrderNumber(),
    createdAt: formatNowDateTime(),
    kind: 3,
    shopName: '华人自营超市',
    merchantId: 3,
    status: params.pay === 1 ? '待线下收款' : '商家待接单',
    isPickup: false,
    isCoupon: false,
    amount,
    deliveryFee: 2,
    discount: 0,
    dest: `${addresses[appStore.addressIndex]} · ${slots[appStore.marketSlotIndex]}`,
    memo: params.memo,
    pay: params.pay,
    lines,
  }

  appStore.orders.unshift(order)
  removeMarketPickedItems()
  appStore.marketSlotIndex = 0
  return order
}

export function createDealOrder(dealId: number, copies: number): OrderRecord {
  const item = appApi.getItemById(dealId)!
  const merchant = appApi.getMerchantById(item.merchantId)!
  const orderNumber = nextOrderNumber()
  const tickets: CouponTicket[] = Array.from({ length: copies }, (_, idx) => {
    appStore.voucherSerial += 1
    return {
      num: appStore.voucherSerial,
      orderNumber,
      dealId,
      dealTitle: item.title,
      merchantId: merchant.id,
      merchantName: merchant.name,
      zoneName: merchant.zoneName,
      image: item.image,
      price: Number(item.price),
      originalPrice: item.originalPrice || Number(item.price),
      indexInOrder: idx + 1,
      totalInOrder: copies,
      state: 0,
      expiresAt: formatOffsetDate(30),
    }
  })

  const order: OrderRecord = {
    number: orderNumber,
    createdAt: formatNowDateTime(),
    kind: 1,
    shopName: merchant.name,
    merchantId: merchant.id,
    status: '待到店消费',
    isPickup: false,
    isCoupon: true,
    amount: Number(item.price) * copies,
    deliveryFee: 0,
    discount: ((item.originalPrice || Number(item.price)) - Number(item.price)) * copies,
    dest: `${merchant.name} · ${merchant.zoneName}`,
    memo: '购买后 30 天内有效 · 未使用可退',
    pay: 0,
    lines: [
      {
        itemId: dealId,
        qty: copies,
        title: item.title,
        subtitle: item.subtitle,
        specText: '',
        unitPrice: Number(item.price),
        originalPrice: item.originalPrice || Number(item.price),
        image: item.image,
      },
    ],
    tickets,
  }

  appStore.orders.unshift(order)
  return order
}

export function createPharmacyOrder(storeId: number): OrderRecord {
  const store = appApi.getPharmacyStoresSync().find((s) => s.id === storeId)!
  const meds = appApi.getPharmacyMedsSync()
  const rxLines = getRxLines(storeId)
  const subtotal = getRxSubtotal(storeId)
  const addresses = appApi.getAddresses()

  const lines: OrderLine[] = rxLines.map((line) => {
    const med = meds.find((m) => m.id === line.medId)!
    return {
      itemId: med.id,
      rxMedId: med.id,
      qty: line.qty,
      title: med.name,
      subtitle: med.spec,
      specText: med.spec,
      unitPrice: med.price,
      originalPrice: med.originalPrice,
      image: '',
    }
  })

  const order: OrderRecord = {
    number: nextOrderNumber(),
    createdAt: formatNowDateTime(),
    kind: 4,
    shopName: store.name,
    merchantId: -1,
    rxStoreId: store.id,
    status: '待药房接单',
    isPickup: false,
    isCoupon: false,
    amount: subtotal + store.deliveryFee,
    deliveryFee: store.deliveryFee,
    discount: 0,
    dest: addresses[appStore.addressIndex],
    memo: '',
    pay: 1,
    lines,
  }

  appStore.orders.unshift(order)
  appStore.rxBags[storeId] = {}
  return order
}

export function getAllTickets(): CouponTicket[] {
  return appStore.orders
    .filter((o) => o.isCoupon && o.tickets)
    .flatMap((o) => o.tickets || [])
}

export function findTicketByNum(num: number): CouponTicket | undefined {
  return getAllTickets().find((t) => t.num === num)
}

export function verifyTicketDemo(num: number): boolean {
  const ticket = findTicketByNum(num)
  if (!ticket || ticket.state !== 0) return false
  ticket.state = 1
  ticket.usedAt = formatNowDateTime()
  const order = appStore.orders.find((o) => o.number === ticket.orderNumber)
  if (order && order.tickets) {
    order.status = order.tickets.some((t) => t.state === 0) ? '部分已使用' : '已使用'
  }
  return true
}

export function toggleFavoriteItem(itemId: number): boolean {
  if (appStore.favoriteItems[itemId]) {
    delete appStore.favoriteItems[itemId]
    return false
  }
  appStore.favoriteItems[itemId] = true
  return true
}

export function toggleFavoriteMerchant(merchantId: number): boolean {
  if (appStore.favoriteMerchants[merchantId]) {
    delete appStore.favoriteMerchants[merchantId]
    return false
  }
  appStore.favoriteMerchants[merchantId] = true
  return true
}

/** 通用导航助手 */
export function navigateToTab(tabIndex: 0 | 1 | 2 | 3 | 4): void {
  const routes = [
    '/pages/index/index',
    '/pages/deals/index',
    '/pages/food/index',
    '/pages/local/index',
    '/pages/mine/index',
  ]
  if (tabIndex === 2) {
    appStore.foodChannelMode = 0
  }
  if (tabIndex === 3) {
    appStore.localSelectedCat = -1
  }
  uni.reLaunch({ url: routes[tabIndex] })
}

export function navigateToMarketHome(): void {
  appStore.foodChannelMode = 1
  appStore.marketTabIndex = 0
  appStore.marketExpanded = false
  uni.reLaunch({ url: '/pages/food/index' })
}

export function navigateToLocalCategory(catId: number): void {
  appStore.localSelectedCat = catId
  uni.reLaunch({ url: '/pages/local/index' })
}
