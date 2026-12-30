<template>
  <view class="lemon-hero-bg home-page">
    <NavHeader
      :show-region="true"
      :show-help="true"
      :custom-back="true"
      @back="onHomeBack"
    />

    <!-- 问候头部 + 骆驼插画 -->
    <view class="hello-banner">
      <view>
        <text class="hello-sub">华人生活圈  /  每日精选</text>
        <text class="hello-title">今天想逛点什么？</text>
      </view>
      <image class="hello-camel" src="/static/images/camel.png" mode="aspectFit" />
    </view>

    <!-- 首页搜索框 -->
    <view class="search-bar">
      <image class="search-bar-icon" src="/static/icons/ic-search-muted.svg" mode="aspectFit" />
      <input
        v-model="searchKeyword"
        class="search-bar-input"
        type="text"
        confirm-type="search"
        placeholder="搜索美食、商家、本地服务"
        placeholder-style="color:#898579"
        @confirm="submitSearch"
      />
      <view v-if="searchKeyword" class="search-bar-clear" @tap="searchKeyword = ''">×</view>
      <view class="search-bar-btn" @tap="submitSearch">搜索</view>
    </view>

    <!-- 两行五列左右滑动分类入口（V2.22） -->
    <view class="hc-hub">
      <swiper
        class="hc-swiper"
        :current="tilePage"
        :duration="240"
        @change="onTileSwiperChange"
      >
        <swiper-item>
          <view class="tile-grid">
            <view
              v-for="tile in homeTiles.page1"
              :key="tile.name"
              class="tile-btn"
              @tap="onTileTap(tile)"
            >
              <SymbolBadge :icon="tile.icon" :color="tile.color" :size="80" />
              <text class="tile-name">{{ tile.name }}</text>
            </view>
          </view>
        </swiper-item>
        <swiper-item>
          <view class="tile-grid">
            <view
              v-for="tile in homeTiles.page2"
              :key="tile.name"
              class="tile-btn"
              @tap="onTileTap(tile)"
            >
              <SymbolBadge :icon="tile.icon" :color="tile.color" :size="80" />
              <text class="tile-name">{{ tile.name }}</text>
            </view>
          </view>
        </swiper-item>
      </swiper>
      <view class="hc-dots">
        <view
          v-for="idx in [0, 1]"
          :key="idx"
          class="hc-dot-hit"
          @tap="tilePage = idx"
        >
          <view class="hc-dot" :class="{ 'hc-dot-on': tilePage === idx }" />
        </view>
      </view>
    </view>

    <!-- 今日团购 + 外卖精选双卡推荐（支持滑动切换） -->
    <swiper
      class="duo-swiper"
      :current="promoSlide"
      :duration="260"
      @change="onPromoChange"
    >
      <swiper-item v-for="(pair, sIdx) in promoSlides" :key="sIdx">
        <view class="duo-row">
          <view class="feature-card" @tap="openItemDetail(pair.deal)">
            <view class="feature-lead">
              <text class="feature-lead-title">今日团购</text>
              <text class="feature-badge feature-badge-orange">到店享</text>
              <text class="feature-arrow">›</text>
            </view>
            <image class="feature-img" :src="pair.deal.image" mode="aspectFill" />
            <text class="feature-caption">{{ pair.deal.title }}</text>
            <view class="flex-between">
              <PricePair
                :price="pair.deal.price"
                :original-price="pair.deal.originalPrice"
                size="sm"
              />
              <text class="feature-meta">到店核销</text>
            </view>
          </view>

          <view class="feature-card" @tap="openItemDetail(pair.food)">
            <view class="feature-lead">
              <text class="feature-lead-title">外卖精选</text>
              <text class="feature-badge feature-badge-yellow">热门</text>
              <text class="feature-arrow">›</text>
            </view>
            <image class="feature-img" :src="pair.food.image" mode="aspectFill" />
            <text class="feature-caption">{{ pair.food.title }}</text>
            <view class="flex-between">
              <PricePair
                :price="pair.food.price"
                :original-price="pair.food.originalPrice"
                size="sm"
              />
              <text class="feature-meta">商家配送</text>
            </view>
          </view>
        </view>
      </swiper-item>
    </swiper>

    <!-- 双卡短横条指示器 -->
    <view class="duo-dots">
      <view
        v-for="idx in [0, 1, 2]"
        :key="idx"
        class="duo-dot-hit"
        @tap="promoSlide = idx"
      >
        <view class="duo-dot" :class="{ 'duo-dot-on': promoSlide === idx }" />
      </view>
    </view>

    <!-- 本地服务推荐筛选栏 -->
    <view class="feed-filter">
      <view
        v-for="(label, idx) in feedTabs"
        :key="label"
        class="feed-tab"
        :class="{ 'feed-tab-active': feedIndex === idx }"
        @tap="feedIndex = idx"
      >
        <text>{{ label }}</text>
        <view v-if="feedIndex === idx" class="feed-tab-bar" />
      </view>
    </view>

    <!-- 本地服务双列推荐卡片 -->
    <view class="feed-grid">
      <view
        v-for="item in currentFeedItems"
        :key="item.id"
        class="listing-card"
        @tap="openItemDetail(item)"
      >
        <image class="listing-img" :src="item.image" mode="aspectFill" />
        <view class="listing-copy">
          <text class="listing-title">{{ item.title }}</text>
          <text class="listing-sub">{{ item.subtitle }}</text>
          <view class="listing-price-row">
            <PricePair :price="item.price" :show-original="false" />
          </view>
        </view>
      </view>
    </view>

    <!-- 全部本地服务入口 -->
    <view class="all-local-wrap">
      <view class="btn-pill all-local-btn" @tap="navigateToTab(3)">
        全部本地服务  ›
      </view>
    </view>

    <view class="safe-bottom-spacer" />
    <MainTabBar :current="0" />
    <GlobalSheets />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { appApi } from '../../api'
import GlobalSheets from '../../components/GlobalSheets.vue'
import MainTabBar from '../../components/MainTabBar.vue'
import NavHeader from '../../components/NavHeader.vue'
import PricePair from '../../components/PricePair.vue'
import SymbolBadge from '../../components/SymbolBadge.vue'
import {
  appStore,
  navigateToLocalCategory,
  navigateToMarketHome,
  navigateToTab,
} from '../../stores/app'
import type { CatalogItem, SymbolItem } from '../../types/domain'

const homeTiles = appApi.getHomeTiles()
const searchKeyword = ref('')
const tilePage = ref(0)
const promoSlide = ref(0)
const feedIndex = ref(0)

const feedTabs = ['推荐', '住房', '二手', '工作', '服务']
const feedGroups = [
  [0, 1, 2, 3, 4, 5],
  [1, 4],
  [0, 3],
  [2, 6],
  [5, 7],
]

const promoSlides = computed(() => {
  const dealIds = [14, 16, 15]
  const foodIds = [8, 9, 13]
  return dealIds.map((dId, idx) => ({
    deal: appApi.getItemById(dId)!,
    food: appApi.getItemById(foodIds[idx])!,
  }))
})

const currentFeedItems = computed(() =>
  feedGroups[feedIndex.value]
    .map((id) => appApi.getItemById(id))
    .filter((x): x is CatalogItem => Boolean(x)),
)

function onHomeBack() {
  uni.showModal({
    title: '返回',
    content: '当前已在首页。',
    showCancel: false,
    confirmText: '继续浏览',
  })
}

function submitSearch() {
  const q = searchKeyword.value.trim()
  uni.navigateTo({ url: `/pages/search/index?q=${encodeURIComponent(q)}` })
}

function onTileSwiperChange(e: { detail: { current: number } }) {
  tilePage.value = e.detail.current
}

function onPromoChange(e: { detail: { current: number } }) {
  promoSlide.value = e.detail.current
}

function onTileTap(tile: SymbolItem) {
  if (tile.action === 'all') {
    appStore.showServiceDirectory = true
    return
  }
  if (tile.action === 'deals') {
    navigateToTab(1)
    return
  }
  if (tile.action === 'food') {
    navigateToTab(2)
    return
  }
  if (tile.action === 'market') {
    navigateToMarketHome()
    return
  }
  if (tile.action === 'pharmacy') {
    uni.navigateTo({ url: '/subpackages/service/pharmacy-list/index' })
    return
  }
  if (tile.action === 'orders') {
    appStore.orderFilterType = 0
    uni.navigateTo({ url: '/subpackages/orders/list/index' })
    return
  }
  if (tile.action === 'coupons') {
    uni.navigateTo({ url: '/subpackages/deals/coupons/index' })
    return
  }
  if (tile.action === 'local' && tile.categoryId !== undefined) {
    navigateToLocalCategory(tile.categoryId)
  }
}

function openItemDetail(item: CatalogItem) {
  if (item.isDeal) {
    uni.navigateTo({ url: `/subpackages/deals/detail/index?id=${item.id}` })
  } else if (item.isFood) {
    appStore.pendingFocusDishId = item.id
    uni.navigateTo({ url: `/subpackages/food/merchant/index?id=${item.merchantId}` })
  } else if (item.isMarket) {
    uni.navigateTo({ url: `/subpackages/market/product/index?id=${item.id}` })
  } else {
    uni.navigateTo({ url: `/subpackages/service/detail/index?id=${item.id}` })
  }
}
</script>

<style scoped>
.home-page {
  width: 100%;
}

/* 两行五列左右滑动卡片 */
.hc-hub {
  margin: 0 27rpx 22rpx;
  border-radius: 36rpx;
  background-color: #FFFFFF;
  border: 1rpx solid rgba(36, 29, 9, 0.045);
  box-shadow: 0 8rpx 26rpx rgba(68, 54, 14, 0.06);
  overflow: hidden;
}

.hc-swiper {
  height: 318rpx;
}

.tile-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  grid-template-rows: repeat(2, 1fr);
  row-gap: 22rpx;
  padding: 30rpx 14rpx 8rpx;
  height: 318rpx;
}

.tile-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.tile-name {
  font-size: 22rpx;
  font-weight: 500;
  color: #2B271F;
  letter-spacing: -0.3rpx;
  white-space: nowrap;
}

.hc-dots {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 4rpx 0 18rpx;
}

.hc-dot-hit {
  padding: 10rpx 5rpx;
}

.hc-dot {
  width: 16rpx;
  height: 8rpx;
  border-radius: 999rpx;
  background-color: #E5E4DF;
  transition: width 0.2s ease, background-color 0.2s ease;
}

.hc-dot-on {
  width: 38rpx;
  background-color: #FFC600;
}

/* 今日团购 & 外卖精选双卡 */
.duo-swiper {
  height: 360rpx;
}

.duo-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18rpx;
  padding: 0 27rpx;
}

.feature-card {
  background-color: #FFFFFF;
  border-radius: 34rpx;
  border: 1rpx solid rgba(36, 29, 9, 0.05);
  box-shadow: 0 5rpx 18rpx rgba(87, 74, 23, 0.04);
  padding: 18rpx;
  display: flex;
  flex-direction: column;
}

.feature-lead {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8rpx;
  margin-bottom: 14rpx;
}

.feature-lead-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #201E18;
}

.feature-badge {
  font-size: 19rpx;
  line-height: 1.5;
  padding: 0 10rpx;
  border-radius: 10rpx;
  font-weight: 600;
}

.feature-badge-orange {
  background: linear-gradient(135deg, #FF6B4A, #F03E2F);
  color: #FFFFFF;
}

.feature-badge-yellow {
  background-color: #FFF0B3;
  color: #6B4D00;
}

.feature-arrow {
  margin-left: auto;
  color: #998E77;
  font-size: 32rpx;
  line-height: 1;
}

.feature-img {
  width: 100%;
  height: 186rpx;
  border-radius: 20rpx;
  background-color: #F3F2EC;
}

.feature-caption {
  font-size: 27rpx;
  font-weight: 700;
  color: #201E18;
  margin: 12rpx 0 6rpx;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.feature-meta {
  font-size: 21rpx;
  color: #918C80;
  white-space: nowrap;
}

.duo-dots {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  height: 36rpx;
}

.duo-dot-hit {
  padding: 10rpx 4rpx;
}

.duo-dot {
  width: 14rpx;
  height: 6rpx;
  border-radius: 999rpx;
  background-color: #E5E4DF;
}

.duo-dot-on {
  width: 32rpx;
  background-color: #FFC600;
}

/* 本地服务推荐筛选条 */
.feed-filter {
  position: sticky;
  top: 0;
  z-index: 15;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  background-color: #F7F7F3;
  height: 80rpx;
  padding: 0 38rpx;
}

.feed-tab {
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;
  font-size: 28rpx;
  font-weight: 600;
  color: #8C887D;
}

.feed-tab-active {
  font-size: 34rpx;
  font-weight: 900;
  color: #191815;
}

.feed-tab-bar {
  position: absolute;
  left: 6%;
  right: 6%;
  bottom: 8rpx;
  height: 8rpx;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #FFD819, #FFB300);
}

/* 双列本地服务卡片 */
.feed-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20rpx;
  padding: 12rpx 27rpx 0;
}

.listing-card {
  background-color: #FFFFFF;
  border-radius: 34rpx;
  border: 1rpx solid rgba(36, 29, 9, 0.05);
  box-shadow: 0 5rpx 18rpx rgba(87, 74, 23, 0.04);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.listing-img {
  width: 100%;
  height: 218rpx;
  background-color: #F4F3EE;
  border-bottom: 1rpx solid rgba(36, 29, 9, 0.04);
}

.listing-copy {
  padding: 18rpx 20rpx 22rpx;
}

.listing-title {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
  color: #201E18;
  line-height: 1.38;
  margin-bottom: 6rpx;
}

.listing-sub {
  display: block;
  font-size: 24rpx;
  color: #79766E;
  line-height: 1.45;
}

.listing-price-row {
  margin-top: 14rpx;
}

.all-local-wrap {
  padding: 24rpx 27rpx 0;
}

.all-local-btn {
  width: 100%;
  text-align: center;
  padding: 22rpx 0;
  font-size: 28rpx;
  color: #201E18;
  box-shadow: 0 4rpx 14rpx rgba(87, 74, 23, 0.04);
}
</style>
