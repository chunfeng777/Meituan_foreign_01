<template>
  <view class="lemon-hero-bg food-channel-page">
    <!-- 顶部固定导航 + 美食外卖 / 超市便利平滑切换栏 -->
    <view class="channel-sticky-head">
      <NavHeader
        :show-region="true"
        :show-help="true"
        bg-color="#FFE24A"
        :custom-back="true"
        @back="onChannelBack"
      />
      <view class="top-modes">
        <view
          class="mode-btn"
          :class="{ 'mode-btn-sel': appStore.foodChannelMode === 0 }"
          @tap="switchChannel(0)"
        >
          美食外卖
        </view>
        <view
          class="mode-btn"
          :class="{ 'mode-btn-sel': appStore.foodChannelMode === 1 }"
          @tap="switchChannel(1)"
        >
          超市便利
        </view>
        <view
          class="mode-btn"
          :class="{ 'mode-btn-sel': appStore.foodChannelMode === 2 }"
          @tap="switchChannel(2)"
        >
          药房配送
        </view>
        <view
          class="mode-underline"
          :class="{
            'mode-underline-second': appStore.foodChannelMode === 1,
            'mode-underline-third': appStore.foodChannelMode === 2,
          }"
        />
      </view>
    </view>

    <!-- 频道内容区（带平滑切换动画，无抖动、无重影） -->
    <view
      :key="channelAnimKey"
      class="channel-stage"
      :class="slideDir === 'right' ? 'stage-from-right' : 'stage-from-left'"
    >
      <!-- 美食外卖频道（严禁出现购物车结算栏） -->
      <view v-if="appStore.foodChannelMode === 0">
        <view class="food-search-wrap">
          <view class="search-bar food-search-bar">
            <image class="search-bar-icon" src="/static/icons/ic-search-muted.svg" mode="aspectFit" />
            <input
              v-model="foodTerm"
              class="search-bar-input"
              type="text"
              confirm-type="search"
              placeholder="搜索餐厅、菜品"
              placeholder-style="color:#898579"
            />
            <view v-if="foodTerm" class="search-bar-clear" @tap="foodTerm = ''">×</view>
            <view class="search-bar-btn" @tap="noop">搜索</view>
          </view>
        </view>

        <!-- 淘宝闪购风横向图标分类栏：左侧固定「全部」+ 中间可左右滑动 + 右侧固定全部分类展开按钮 -->
        <view class="fcat-strip">
          <view
            v-if="allFoodCategory"
            class="fcat-pill fcat-pill-fixed"
            :class="{ 'fcat-pill-on': foodKind === allFoodCategory.id }"
            @tap="selectFoodKind(allFoodCategory.id)"
          >
            <image class="fcat-ic" :src="allFoodCategory.icon" mode="aspectFit" />
            <text class="fcat-name">{{ allFoodCategory.name }}</text>
          </view>
          <scroll-view
            scroll-x
            class="fcat-scroll"
            :scroll-into-view="scrollIntoFoodCat"
            :show-scrollbar="false"
          >
            <view class="fcat-row">
              <view
                v-for="cat in scrollableFoodCategories"
                :id="'fcat-' + cat.id"
                :key="cat.id"
                class="fcat-pill"
                :class="{ 'fcat-pill-on': foodKind === cat.id }"
                @tap="selectFoodKind(cat.id)"
              >
                <image class="fcat-ic" :src="cat.icon" mode="aspectFit" />
                <text class="fcat-name">{{ cat.name }}</text>
              </view>
            </view>
          </scroll-view>
          <view class="fcat-more-btn" @tap="showFoodCatsSheet = true">
            <image class="fcat-more-ic" src="/static/icons/ic-cat-more.svg" mode="aspectFit" />
          </view>
        </view>

        <!-- 排序条 -->
        <view class="sort-row">
          <text
            v-for="(label, idx) in ['综合推荐', '距离最近', '配送最快']"
            :key="label"
            class="sort-btn"
            :class="{ 'sort-btn-sel': foodSort === idx }"
            @tap="foodSort = idx"
          >
            {{ label }}
          </text>
        </view>

        <!-- 商家列表 -->
        <view v-if="filteredVendors.length > 0" class="vendor-list">
          <view v-for="entry in filteredVendors" :key="entry.merchant.id" class="vendor-card">
            <view class="vendor-head" @tap="enterMerchant(entry.merchant.id)">
              <image class="vendor-logo" :src="entry.dishes[0].image" mode="aspectFill" />
              <view class="vendor-meta">
                <text class="vendor-name">{{ entry.merchant.name }}  〉</text>
                <view class="vendor-rating-line">
                  <text class="vendor-star">★ {{ entry.merchant.rating }} 分</text>
                  <text class="vendor-dist">　{{ entry.merchant.distanceKm }} km</text>
                </view>
                <text class="vendor-delivery">
                  月售 {{ entry.merchant.monthlySales }}　配送 ${{ entry.merchant.deliveryFee }}　约 {{ entry.merchant.arrivalMinutes }} 分钟
                </text>
              </view>
            </view>

            <!-- 店铺下横向滑动菜品 -->
            <scroll-view scroll-x class="shelf-scroll" :show-scrollbar="false">
              <view class="shelf-row">
                <view
                  v-for="dish in entry.dishes"
                  :key="dish.id"
                  class="shelf-sku"
                  @tap="enterMerchantDish(entry.merchant.id, dish.id)"
                >
                  <image class="shelf-img" :src="dish.image" mode="aspectFill" />
                  <text class="shelf-title">{{ dish.title }}</text>
                  <view class="flex-between shelf-foot">
                    <PricePair :price="dish.price" :original-price="dish.originalPrice" size="sm" />
                    <text class="enter-tag">进店</text>
                  </view>
                </view>
              </view>
            </scroll-view>
          </view>
        </view>

        <view v-else class="empty-box">
          <text class="empty-box-title">暂无匹配结果</text>
          <view class="btn-pill" @tap="resetFoodFilter">查看全部</view>
        </view>

        <view class="safe-bottom-spacer" />
      </view>

      <!-- 超市便利频道 -->
      <view v-else-if="appStore.foodChannelMode === 1">
        <MarketHomeView
          v-if="appStore.marketTabIndex === 0"
          @open-category="onOpenMarketCategory"
          @search="onMarketHomeSearch"
        />
        <MarketCategoryView
          v-else-if="appStore.marketTabIndex === 1"
          :initial-term="marketSearchTerm"
        />
        <MarketCartView
          v-else-if="appStore.marketTabIndex === 2"
          @go-market-home="appStore.marketTabIndex = 0"
          @go-market-category="appStore.marketTabIndex = 1"
        />
        <MineView
          v-else
          :in-market-mode="true"
          @open-market-cart="appStore.marketTabIndex = 2"
        />
      </view>

      <!-- 药房配送频道 -->
      <view v-else>
        <PharmacyListView />
        <view class="safe-bottom-spacer" />
      </view>
    </view>

    <!-- 底部导航：超市便利使用超市独立 4 底栏；美食外卖与药房配送使用主程序 5 底栏 -->
    <MarketTabBar
      v-if="appStore.foodChannelMode === 1"
      :current="appStore.marketTabIndex"
      :cart-count="marketCartCount"
      @change="onMarketTabChange"
    />
    <MainTabBar v-else :current="2" />

    <!-- 美食外卖全部分类半屏面板 -->
    <HalfSheet
      :visible="showFoodCatsSheet"
      title="全部美食分类"
      @close="showFoodCatsSheet = false"
    >
      <view class="fcat-sheet-grid">
        <view
          v-for="cat in foodCategories"
          :key="cat.id"
          class="fcat-sheet-item"
          :class="{ 'fcat-sheet-item-on': foodKind === cat.id }"
          @tap="selectFoodKind(cat.id)"
        >
          <image class="fcat-sheet-ic" :src="cat.icon" mode="aspectFit" />
          <text class="fcat-sheet-name">{{ cat.name }}</text>
        </view>
      </view>
    </HalfSheet>

    <GlobalSheets />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { appApi } from '../../api'
import GlobalSheets from '../../components/GlobalSheets.vue'
import HalfSheet from '../../components/HalfSheet.vue'
import MainTabBar from '../../components/MainTabBar.vue'
import MarketCartView from '../../components/MarketCartView.vue'
import MarketCategoryView from '../../components/MarketCategoryView.vue'
import MarketHomeView from '../../components/MarketHomeView.vue'
import MarketTabBar from '../../components/MarketTabBar.vue'
import MineView from '../../components/MineView.vue'
import NavHeader from '../../components/NavHeader.vue'
import PharmacyListView from '../../components/PharmacyListView.vue'
import PricePair from '../../components/PricePair.vue'
import { appStore, getMerchantBasketCount, navigateToTab } from '../../stores/app'
import type { CatalogItem } from '../../types/domain'

const foodTerm = ref('')
const foodKind = ref(0)
const foodSort = ref(0)
const showFoodCatsSheet = ref(false)
const marketSearchTerm = ref('')
const channelAnimKey = ref(0)
const slideDir = ref<'left' | 'right'>('right')

const foodCategories = appApi.getFoodCategoriesSync()
const allFoodCategory = foodCategories[0]
const scrollableFoodCategories = foodCategories.slice(1)
const scrollIntoFoodCat = computed(() => (foodKind.value > 0 ? `fcat-${foodKind.value}` : ''))
const merchants = appApi.getMerchantsSync().slice(0, 3)

const marketCartCount = computed(() => getMerchantBasketCount(3))

function selectFoodKind(id: number) {
  foodKind.value = id
  showFoodCatsSheet.value = false
}

const filteredVendors = computed(() => {
  const q = foodTerm.value.trim()
  const activeCat = foodCategories.find((c) => c.id === foodKind.value)
  const list = merchants.slice()
  if (foodSort.value === 1) {
    list.sort((a, b) => a.distanceKm - b.distanceKm)
  } else if (foodSort.value === 2) {
    list.sort((a, b) => a.arrivalMinutes - b.arrivalMinutes)
  }

  return list
    .map((merchant) => {
      const dishes = merchant.foodItemIds
        .map((id) => appApi.getItemById(id))
        .filter((x): x is CatalogItem => Boolean(x))
        .filter((d) => !q || `${d.title}${d.merchantName}${d.subtitle}`.includes(q))
        .filter((d) => {
          if (foodKind.value === 0) return true
          return Boolean(activeCat?.dishIds?.includes(d.id))
        })
      return { merchant, dishes }
    })
    .filter((entry) => entry.dishes.length > 0)
})

function switchChannel(next: 0 | 1 | 2) {
  if (appStore.foodChannelMode === next) return
  slideDir.value = next > appStore.foodChannelMode ? 'right' : 'left'
  appStore.foodChannelMode = next
  if (next === 1) {
    appStore.marketTabIndex = 0
    appStore.marketExpanded = false
    marketSearchTerm.value = ''
  }
  channelAnimKey.value += 1
}

function onChannelBack() {
  if (appStore.foodChannelMode === 1) {
    if (appStore.marketExpanded) {
      appStore.marketExpanded = false
      return
    }
    switchChannel(0)
    return
  }
  if (appStore.foodChannelMode === 2) {
    switchChannel(0)
    return
  }
  navigateToTab(0)
}

function onOpenMarketCategory(aisleIndex: number, expanded: boolean) {
  appStore.marketAisle = aisleIndex
  appStore.marketExpanded = expanded
  appStore.marketTabIndex = 1
  marketSearchTerm.value = ''
}

function onMarketHomeSearch(keyword: string) {
  marketSearchTerm.value = keyword
  appStore.marketTabIndex = 1
  appStore.marketExpanded = false
}

function onMarketTabChange(idx: 0 | 1 | 2 | 3) {
  appStore.marketTabIndex = idx
  appStore.marketExpanded = false
  if (idx !== 1) marketSearchTerm.value = ''
}

function enterMerchant(merchantId: number) {
  appStore.pendingFocusDishId = null
  uni.navigateTo({ url: `/subpackages/food/merchant/index?id=${merchantId}` })
}

function enterMerchantDish(merchantId: number, dishId: number) {
  appStore.pendingFocusDishId = dishId
  uni.navigateTo({ url: `/subpackages/food/merchant/index?id=${merchantId}` })
}

function resetFoodFilter() {
  foodTerm.value = ''
  foodKind.value = 0
  foodSort.value = 0
}

function noop() {
  // reactive filter
}
</script>

<style scoped>
.channel-sticky-head {
  position: sticky;
  top: 0;
  z-index: 35;
  background-color: #FFE24A;
}

.top-modes {
  position: relative;
  display: flex;
  flex-direction: row;
  align-items: center;
  height: 78rpx;
  padding: 0 30rpx;
  gap: 36rpx;
}

.mode-btn {
  width: 150rpx;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 35rpx;
  font-weight: 700;
  color: #796425;
  transition: color 0.18s ease;
}

.mode-btn-sel {
  color: #201E18;
}

.mode-underline {
  position: absolute;
  left: 30rpx;
  bottom: 6rpx;
  width: 150rpx;
  height: 6rpx;
  border-radius: 6rpx;
  background-color: #17150B;
  transition: transform 0.25s cubic-bezier(0.2, 0.75, 0.2, 1);
}

.mode-underline-second {
  transform: translateX(186rpx);
}

.mode-underline-third {
  transform: translateX(372rpx);
}

.channel-stage {
  min-height: calc(100vh - 220rpx);
}

.stage-from-right {
  animation: slideInRight 0.24s cubic-bezier(0.2, 0.75, 0.2, 1);
}

.stage-from-left {
  animation: slideInLeft 0.24s cubic-bezier(0.2, 0.75, 0.2, 1);
}

@keyframes slideInRight {
  from {
    opacity: 0.55;
    transform: translateX(24rpx);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes slideInLeft {
  from {
    opacity: 0.55;
    transform: translateX(-24rpx);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.food-search-wrap {
  background: linear-gradient(#FFE24A, #FFEC7A);
  padding: 10rpx 0 20rpx;
}

.food-search-bar {
  margin-bottom: 0;
}

/* 淘宝闪购风横向图标分类栏 */
.fcat-strip {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 14rpx 20rpx 6rpx 24rpx;
  gap: 12rpx;
}

.fcat-pill-fixed {
  position: relative;
  z-index: 2;
  box-shadow: 6rpx 0 12rpx rgba(255, 236, 122, 0.45), 0 3rpx 10rpx rgba(36, 29, 9, 0.04);
}

.fcat-scroll {
  flex: 1;
  min-width: 0;
}

.fcat-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
  padding-right: 12rpx;
}

.fcat-pill {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  gap: 8rpx;
  flex-shrink: 0;
  background-color: #FFFFFF;
  border: 2rpx solid transparent;
  border-radius: 18rpx;
  padding: 10rpx 18rpx;
  box-shadow: 0 3rpx 10rpx rgba(36, 29, 9, 0.04);
  transition: all 0.16s ease;
}

.fcat-pill-on {
  background-color: #FFF7E0;
  border-color: #FFB800;
  box-shadow: 0 4rpx 12rpx rgba(255, 184, 0, 0.18);
}

.fcat-ic {
  width: 34rpx;
  height: 34rpx;
  flex-shrink: 0;
}

.fcat-name {
  font-size: 25rpx;
  font-weight: 600;
  color: #36332C;
  white-space: nowrap;
}

.fcat-pill-on .fcat-name {
  color: #D94E0F;
  font-weight: 700;
}

.fcat-more-btn {
  width: 64rpx;
  height: 60rpx;
  flex-shrink: 0;
  border-radius: 16rpx;
  background-color: rgba(255, 255, 255, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: -6rpx 0 12rpx rgba(255, 236, 122, 0.35);
}

.fcat-more-ic {
  width: 34rpx;
  height: 34rpx;
}

.fcat-sheet-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
  padding: 8rpx 0 16rpx;
}

.fcat-sheet-item {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  background-color: #F7F7F3;
  border: 2rpx solid transparent;
  border-radius: 18rpx;
  padding: 18rpx 12rpx;
}

.fcat-sheet-item-on {
  background-color: #FFF7E0;
  border-color: #FFB800;
}

.fcat-sheet-ic {
  width: 36rpx;
  height: 36rpx;
  flex-shrink: 0;
}

.fcat-sheet-name {
  font-size: 25rpx;
  font-weight: 600;
  color: #191815;
}

.fcat-sheet-item-on .fcat-sheet-name {
  color: #D94E0F;
  font-weight: 700;
}

.sort-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 44rpx;
  padding: 16rpx 30rpx;
  font-size: 26rpx;
  color: #777777;
}

.sort-btn-sel {
  color: #201E18;
  font-weight: 700;
}

.vendor-list {
  padding: 0 24rpx;
}

.vendor-card {
  background-color: #FFFFFF;
  border-radius: 30rpx;
  padding: 22rpx;
  margin-bottom: 18rpx;
  border: 1rpx solid rgba(36, 29, 9, 0.05);
  box-shadow: 0 5rpx 18rpx rgba(87, 74, 23, 0.04);
}

.vendor-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20rpx;
}

.vendor-logo {
  width: 126rpx;
  height: 122rpx;
  border-radius: 22rpx;
  flex-shrink: 0;
  background-color: #F3F2EC;
}

.vendor-meta {
  flex: 1;
  min-width: 0;
  line-height: 1.65;
}

.vendor-name {
  display: block;
  font-size: 31rpx;
  font-weight: 700;
  color: #201E18;
}

.vendor-rating-line {
  font-size: 24rpx;
  color: #695E51;
}

.vendor-star {
  color: #E85410;
  font-weight: 700;
}

.vendor-delivery {
  display: block;
  font-size: 23rpx;
  color: #695E51;
}

.shelf-scroll {
  margin-top: 20rpx;
  width: 100%;
}

.shelf-row {
  display: flex;
  flex-direction: row;
  gap: 16rpx;
  padding-right: 12rpx;
}

.shelf-sku {
  width: 204rpx;
  flex-shrink: 0;
}

.shelf-img {
  width: 204rpx;
  height: 166rpx;
  border-radius: 18rpx;
  background-color: #F3F2EC;
  margin-bottom: 10rpx;
}

.shelf-title {
  display: block;
  font-size: 25rpx;
  font-weight: 700;
  color: #201E18;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.shelf-foot {
  margin-top: 8rpx;
  gap: 6rpx;
}

.enter-tag {
  background: linear-gradient(135deg, #FFE54F, #FFD11A);
  color: #1C1706;
  font-size: 21rpx;
  font-weight: 700;
  padding: 6rpx 14rpx;
  border-radius: 999rpx;
  flex-shrink: 0;
}
</style>
