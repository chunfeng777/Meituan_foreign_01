import { API_CONFIG, httpRequest } from './client'
import {
  ADDRESSES,
  CATALOG_ITEMS,
  DEAL_CATEGORY_OPTIONS,
  DEAL_COURSES,
  DEAL_RULES,
  FOOD_CATEGORIES,
  FOOD_UTENSILS,
  getDishSpecGroups,
  HOME_TILE_PAGE_1,
  HOME_TILE_PAGE_2,
  LOCAL_CATEGORY_TILES,
  MARKET_CATEGORIES,
  MARKET_SLOTS,
  MERCHANTS,
  PHARMACY_MEDS,
  PHARMACY_STORES,
  SERVICE_CATEGORIES,
  SERVICE_DIRECTORY_GROUPS,
  SUPPORT_FAQS,
  ZONES,
} from '../mock/catalog'
import type {
  CatalogItem,
  CustomerServiceConfig,
  DealCategoryTag,
  DealCourse,
  DishSpecGroup,
  FoodCategory,
  MarketCategory,
  MerchantInfo,
  PharmacyMed,
  PharmacyStore,
  SymbolItem,
} from '../types/domain'

/**
 * 统一前端业务 API 服务层
 * 所有页面与 Store 仅通过此模块读取业务数据，禁止页面直接引用 src/mock/*。
 */

export const appApi = {
  isMockMode(): boolean {
    return API_CONFIG.useMock
  },

  async fetchHomeConfig(): Promise<{
    regionName: string
    tilePage1: SymbolItem[]
    tilePage2: SymbolItem[]
    directoryGroups: { title: string; items: SymbolItem[] }[]
    localCategoryTiles: SymbolItem[]
    zones: readonly string[]
    serviceCategories: readonly string[]
  }> {
    if (API_CONFIG.useMock) {
      return {
        regionName: '索马里兰',
        tilePage1: HOME_TILE_PAGE_1,
        tilePage2: HOME_TILE_PAGE_2,
        directoryGroups: SERVICE_DIRECTORY_GROUPS,
        localCategoryTiles: LOCAL_CATEGORY_TILES,
        zones: ZONES,
        serviceCategories: SERVICE_CATEGORIES,
      }
    }
    return httpRequest({ url: '/app/home-config' })
  },

  async fetchCatalog(): Promise<{
    items: CatalogItem[]
    merchants: MerchantInfo[]
    marketCategories: MarketCategory[]
    pharmacyStores: PharmacyStore[]
    pharmacyMeds: PharmacyMed[]
  }> {
    if (API_CONFIG.useMock) {
      return {
        items: CATALOG_ITEMS,
        merchants: MERCHANTS,
        marketCategories: MARKET_CATEGORIES,
        pharmacyStores: PHARMACY_STORES,
        pharmacyMeds: PHARMACY_MEDS,
      }
    }
    return httpRequest({ url: '/app/catalog' })
  },

  getCatalogSync(): CatalogItem[] {
    return CATALOG_ITEMS
  },

  getItemById(id: number): CatalogItem | undefined {
    return CATALOG_ITEMS.find((x) => x.id === id)
  },

  getMerchantsSync(): MerchantInfo[] {
    return MERCHANTS
  },

  getMerchantById(id: number): MerchantInfo | undefined {
    return MERCHANTS.find((m) => m.id === id)
  },

  getMarketCategoriesSync(): MarketCategory[] {
    return MARKET_CATEGORIES
  },

  getFoodCategoriesSync(): FoodCategory[] {
    return FOOD_CATEGORIES
  },

  getPharmacyStoresSync(): PharmacyStore[] {
    return PHARMACY_STORES
  },

  getPharmacyMedsSync(): PharmacyMed[] {
    return PHARMACY_MEDS
  },

  getDealCategoryOptions(): readonly DealCategoryTag[] {
    return DEAL_CATEGORY_OPTIONS
  },

  getDealCourses(dealId: number): DealCourse[] {
    return DEAL_COURSES[dealId] || []
  },

  getDealRules(): [string, string][] {
    return DEAL_RULES
  },

  getDishSpecs(dishId: number): DishSpecGroup[] {
    return getDishSpecGroups(dishId)
  },

  getAddresses(): string[] {
    return ADDRESSES
  },

  getMarketSlots(): string[] {
    return MARKET_SLOTS
  },

  getFoodUtensils(): string[] {
    return FOOD_UTENSILS
  },

  getSupportFaqs(): { q: string; a: string }[] {
    return SUPPORT_FAQS
  },

  /**
   * 预留接口：获取微信服务号 / 微信客服实时对话跳转配置
   * 后续接入真实后端时返回 GET /app/customer-service/config 的下发配置
   */
  async fetchCustomerServiceConfig(): Promise<CustomerServiceConfig> {
    if (API_CONFIG.useMock) {
      const officialAccountUrl =
        (import.meta.env.VITE_WX_OFFICIAL_ACCOUNT_URL as string | undefined) || ''
      const wxKfUrl = (import.meta.env.VITE_WX_KF_URL as string | undefined) || ''
      const wxCorpId = (import.meta.env.VITE_WX_CORP_ID as string | undefined) || ''
      return {
        serviceAccountName: '索马里兰华人生活圈服务号',
        officialAccountUrl,
        wxKfUrl,
        wxCorpId,
        enabled: Boolean(officialAccountUrl || (wxKfUrl && wxCorpId)),
      }
    }
    return httpRequest<CustomerServiceConfig>({ url: '/app/customer-service/config' })
  },

  getHomeTiles(): {
    page1: SymbolItem[]
    page2: SymbolItem[]
    directoryGroups: { title: string; items: SymbolItem[] }[]
    localTiles: SymbolItem[]
    zones: readonly string[]
    categories: readonly string[]
  } {
    return {
      page1: HOME_TILE_PAGE_1,
      page2: HOME_TILE_PAGE_2,
      directoryGroups: SERVICE_DIRECTORY_GROUPS,
      localTiles: LOCAL_CATEGORY_TILES,
      zones: ZONES,
      categories: SERVICE_CATEGORIES,
    }
  },
}
