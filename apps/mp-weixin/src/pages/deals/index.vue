<template>
  <view class="lemon-hero-bg">
    <NavHeader :show-region="true" :show-help="true" :custom-back="true" @back="navigateToTab(0)" />

    <view class="section-bar deals-head">
      <text class="deals-h1">到店团购</text>
      <text class="deals-coupons-link" @tap="openCoupons">我的团购券 ›</text>
    </view>

    <!-- 搜索框 -->
    <view class="search-bar">
      <image class="search-bar-icon" src="/static/icons/ic-search-muted.svg" mode="aspectFit" />
      <input
        v-model="term"
        class="search-bar-input"
        type="text"
        confirm-type="search"
        placeholder="搜索店铺、团购套餐"
        placeholder-style="color:#898579"
      />
      <view v-if="term" class="search-bar-clear" @tap="term = ''">×</view>
      <view class="search-bar-btn" @tap="noop">搜索</view>
    </view>

    <!-- 动态分类筛选（仅展示已入驻团购商家包含的分类，单选切换） -->
    <scroll-view scroll-x class="chips-scroll" :show-scrollbar="false">
      <view class="chips-row">
        <view
          v-for="label in availableCategories"
          :key="label"
          class="btn-pill"
          :class="{ 'btn-pill-active': activeCategory === label }"
          @tap="selectedCategory = label"
        >
          {{ label }}
        </view>
      </view>
    </scroll-view>

    <!-- 排序 -->
    <view class="sort-row">
      <text
        v-for="(label, idx) in ['综合推荐', '距离最近']"
        :key="label"
        class="sort-btn"
        :class="{ 'sort-btn-sel': sortBy === idx }"
        @tap="sortBy = idx"
      >
        {{ label }}
      </text>
    </view>

    <!-- 店铺优先 + 店铺下团购商品 -->
    <view v-if="filteredVendors.length > 0" class="vendor-list">
      <view v-for="entry in filteredVendors" :key="entry.merchant.id" class="vendor-card">
        <view class="vendor-head" @tap="openDealMerchant(entry.merchant.id)">
          <image class="vendor-logo" :src="entry.deals[0].image" mode="aspectFill" />
          <view class="vendor-meta">
            <text class="vendor-name">{{ entry.merchant.name }}  〉</text>
            <view class="vendor-rating-line">
              <text class="vendor-star">★ {{ entry.merchant.rating }} 分</text>
              <text class="vendor-dist">　{{ entry.merchant.distanceKm }} km</text>
            </view>
            <text class="vendor-cuisine">{{ entry.merchant.cuisineTag }}</text>
          </view>
        </view>

        <view
          v-for="deal in entry.deals"
          :key="deal.id"
          class="deal-line"
          @tap="openDealDetail(deal.id)"
        >
          <image class="deal-thumb" :src="deal.image" mode="aspectFill" />
          <view class="deal-info">
            <text class="deal-title">{{ deal.title }}</text>
            <text class="sub-text deal-sub">{{ deal.subtitle }}</text>
            <view class="flex-between deal-foot">
              <PricePair :price="deal.price" :original-price="deal.originalPrice" />
              <view class="btn-primary deal-buy-btn">抢购</view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view v-else class="empty-box">
      <text class="empty-box-title">暂无匹配结果</text>
      <view class="btn-pill" @tap="resetFilter">查看全部</view>
    </view>

    <view class="safe-bottom-spacer" />
    <MainTabBar :current="1" />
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
import { navigateToTab } from '../../stores/app'
import type { CatalogItem, DealCategoryTag } from '../../types/domain'

const term = ref('')
const selectedCategory = ref<'全部' | DealCategoryTag>('全部')
const sortBy = ref(0)

const allCategoryOptions = appApi.getDealCategoryOptions()
const dealMerchants = computed(() =>
  appApi.getMerchantsSync().filter((m) => m.dealItemIds.length > 0),
)

/** 仅展示已有入驻商家选中的分类（按大众点评标准分类顺序），无商家入驻的分类自动隐藏 */
const availableCategories = computed<('全部' | DealCategoryTag)[]>(() => {
  const used = new Set<DealCategoryTag>()
  for (const merchant of dealMerchants.value) {
    for (const tag of merchant.dealCategories) {
      used.add(tag)
    }
  }
  const activeTags = allCategoryOptions.filter((tag) => used.has(tag))
  return ['全部', ...activeTags]
})

const activeCategory = computed<'全部' | DealCategoryTag>(() =>
  availableCategories.value.includes(selectedCategory.value) ? selectedCategory.value : '全部',
)

const filteredVendors = computed(() => {
  const q = term.value.trim()
  const list = dealMerchants.value.slice()
  if (sortBy.value === 1) {
    list.sort((a, b) => a.distanceKm - b.distanceKm)
  }

  return list
    .filter(
      (merchant) =>
        activeCategory.value === '全部' || merchant.dealCategories.includes(activeCategory.value),
    )
    .map((merchant) => {
      const deals = merchant.dealItemIds
        .map((id) => appApi.getItemById(id))
        .filter((x): x is CatalogItem => Boolean(x))
        .filter(
          (d) =>
            !q ||
            `${d.title}${d.merchantName}${d.subtitle}${merchant.dealCategories.join('')}`.includes(
              q,
            ),
        )
      return { merchant, deals }
    })
    .filter((entry) => entry.deals.length > 0)
})

function openCoupons() {
  uni.navigateTo({ url: '/subpackages/deals/coupons/index' })
}

function openDealMerchant(id: number) {
  uni.navigateTo({ url: `/subpackages/deals/merchant/index?id=${id}` })
}

function openDealDetail(id: number) {
  uni.navigateTo({ url: `/subpackages/deals/detail/index?id=${id}` })
}

function resetFilter() {
  term.value = ''
  selectedCategory.value = '全部'
  sortBy.value = 0
}

function noop() {
  // live filter
}
</script>

<style scoped>
.deals-head {
  padding-top: 8rpx;
}

.deals-h1 {
  font-size: 44rpx;
  font-weight: 700;
  color: #201E18;
}

.deals-coupons-link {
  font-size: 27rpx;
  color: #5B574D;
  font-weight: 600;
}

.chips-scroll {
  padding: 6rpx 24rpx;
  width: 100%;
}

.chips-row {
  display: flex;
  flex-direction: row;
  gap: 16rpx;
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

.vendor-cuisine {
  display: block;
  font-size: 23rpx;
  color: #695E51;
}

.deal-line {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20rpx;
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid #EEEEEE;
}

.deal-thumb {
  width: 176rpx;
  height: 126rpx;
  border-radius: 18rpx;
  flex-shrink: 0;
  background-color: #F3F2EC;
}

.deal-info {
  flex: 1;
  min-width: 0;
}

.deal-title {
  display: block;
  font-size: 29rpx;
  font-weight: 700;
  color: #201E18;
}

.deal-sub {
  display: block;
  margin: 6rpx 0 12rpx;
}

.deal-buy-btn {
  padding: 10rpx 26rpx;
  font-size: 25rpx;
}
</style>
