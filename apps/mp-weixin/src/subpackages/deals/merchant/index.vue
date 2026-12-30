<template>
  <view v-if="merchant" class="shop-page">
    <NavHeader bg-color="#FFFFFF" :sticky="true" :show-help="false">
      <template #right>
        <view class="shop-nav-btn" @tap="toggleFav">
          <text class="shop-star">{{ isSaved ? '★' : '☆' }}</text>
        </view>
      </template>
    </NavHeader>

    <view class="shop-top">
      <view class="shop-identity">
        <image class="shop-logo" :src="allDeals[0]?.image || merchant.coverImage" mode="aspectFill" />
        <view class="shop-id-meta">
          <text class="shop-name">{{ merchant.name }}</text>
          <view class="shop-metrics">
            <view class="metric-col">
              <text class="metric-label">评分</text>
              <text class="metric-val">{{ merchant.rating }} 分</text>
            </view>
            <view class="metric-divider" />
            <view class="metric-col">
              <text class="metric-label">门店距离</text>
              <text class="metric-val">{{ merchant.distanceKm }} km</text>
            </view>
          </view>
        </view>
      </view>
      <view class="notice-bar">到店核销　·　购买后 30 天内有效</view>
    </view>

    <view class="shop-panels">
      <view
        v-for="(label, idx) in ['团购', '评价 2', '商家']"
        :key="label"
        class="panel-tab"
        :class="{ 'panel-tab-on': activePanel === idx }"
        @tap="activePanel = idx"
      >
        {{ label }}
      </view>
    </view>

    <view v-if="activePanel === 0" class="split-body">
      <view class="left-rail">
        <view
          v-for="cat in visibleSections"
          :key="cat.idx"
          class="rail-item"
          :class="{ 'rail-item-on': sectionIdx === cat.idx }"
          @tap="sectionIdx = cat.idx"
        >
          {{ cat.label }}
        </view>
      </view>
      <view class="dish-list">
        <text class="dish-list-heading">{{ sectionLabels[sectionIdx] }}</text>
        <view
          v-for="deal in filteredDeals"
          :key="deal.id"
          class="dish-row"
          @tap="openDealDetail(deal.id)"
        >
          <image class="dish-thumb" :src="deal.image" mode="aspectFill" />
          <view class="dish-body">
            <view>
              <text class="dish-title">{{ deal.title }}</text>
              <text class="dish-sub">{{ deal.subtitle }}</text>
            </view>
            <view class="flex-between">
              <PricePair :price="deal.price" :original-price="deal.originalPrice" size="sm" />
              <view class="btn-primary deal-go">抢购</view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view v-else-if="activePanel === 1">
      <view class="card-box">
        <text class="review-user">林女士　★★★★★</text>
        <text class="review-text">{{ allDeals[0]?.title }} 很合口味，分量足。</text>
      </view>
      <view class="card-box">
        <text class="review-user">陈先生　★★★★★</text>
        <text class="review-text">出餐快，下次还会再来。</text>
        <text class="sub-text">以上均为示例评价</text>
      </view>
    </view>

    <view v-else class="card-box">
      <text class="merchant-info-title">{{ merchant.name }}</text>
      <text class="merchant-info-line">营业时间　{{ merchant.openHours }}</text>
      <text class="merchant-info-line">门店位置　{{ merchant.zoneName }} · {{ merchant.distanceKm }} km</text>
      <view class="btn-primary btn-wide contact-btn" @tap="contactMerchant">联系商家</view>
    </view>

    <GlobalSheets />
  </view>
</template>

<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'
import { appApi } from '../../../api'
import GlobalSheets from '../../../components/GlobalSheets.vue'
import NavHeader from '../../../components/NavHeader.vue'
import PricePair from '../../../components/PricePair.vue'
import { appStore, toggleFavoriteMerchant } from '../../../stores/app'
import type { CatalogItem } from '../../../types/domain'

const merchantId = ref(0)
const activePanel = ref(0)
const sectionIdx = ref(0)
const sectionLabels = ['全部套餐', '双人餐', '多人餐', '饮品']

onLoad((query) => {
  if (query && query.id !== undefined) {
    merchantId.value = Number(query.id) || 0
  }
})

const merchant = computed(() => appApi.getMerchantById(merchantId.value))
const isSaved = computed(() => Boolean(appStore.favoriteMerchants[merchantId.value]))

const allDeals = computed(() => {
  if (!merchant.value) return []
  return merchant.value.dealItemIds
    .map((id) => appApi.getItemById(id))
    .filter((x): x is CatalogItem => Boolean(x))
})

function dealPart(id: number): number {
  if (id === 15) return 2
  if (id === 17) return 3
  return 1
}

const visibleSections = computed(() =>
  sectionLabels
    .map((label, idx) => ({ label, idx }))
    .filter((s) => s.idx === 0 || allDeals.value.some((d) => dealPart(d.id) === s.idx)),
)

const filteredDeals = computed(() =>
  allDeals.value.filter((d) => sectionIdx.value === 0 || dealPart(d.id) === sectionIdx.value),
)

function toggleFav() {
  const saved = toggleFavoriteMerchant(merchantId.value)
  uni.showToast({ title: saved ? '已收藏店铺' : '已取消收藏', icon: 'none' })
}

function openDealDetail(id: number) {
  uni.navigateTo({ url: `/subpackages/deals/detail/index?id=${id}` })
}

function contactMerchant() {
  if (allDeals.value[0]) {
    appStore.contactTargetItemId = allDeals.value[0].id
  }
}
</script>

<style scoped>
.shop-page {
  min-height: 100vh;
  background-color: #F7F7F7;
}

.shop-nav-btn {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.shop-star {
  font-size: 46rpx;
  color: #201E18;
}

.shop-top {
  background-color: #FFFFFF;
  padding: 20rpx 30rpx 28rpx;
  border-radius: 0 0 30rpx 30rpx;
  margin-bottom: 16rpx;
}

.shop-identity {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 22rpx;
}

.shop-logo {
  width: 132rpx;
  height: 132rpx;
  border-radius: 22rpx;
  flex-shrink: 0;
}

.shop-name {
  display: block;
  font-size: 42rpx;
  font-weight: 700;
}

.shop-metrics {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-top: 14rpx;
}

.metric-col {
  display: flex;
  flex-direction: column;
}

.metric-label {
  font-size: 22rpx;
  color: #888888;
}

.metric-val {
  font-size: 27rpx;
  font-weight: 700;
}

.metric-divider {
  width: 1rpx;
  height: 44rpx;
  background-color: #EEEEEE;
  margin: 0 28rpx;
}

.notice-bar {
  margin-top: 22rpx;
  background-color: #FFDF14;
  color: #201E18;
  padding: 14rpx 20rpx;
  border-radius: 16rpx;
  font-size: 25rpx;
  font-weight: 600;
}

.shop-panels {
  display: flex;
  flex-direction: row;
  background-color: #FFFFFF;
  padding: 0 30rpx;
  gap: 58rpx;
  border-radius: 30rpx 30rpx 0 0;
  border-bottom: 1rpx solid #F0F0EC;
}

.panel-tab {
  font-size: 31rpx;
  color: #666666;
  padding: 22rpx 0;
  border-bottom: 6rpx solid transparent;
}

.panel-tab-on {
  color: #201E18;
  font-weight: 700;
  border-bottom-color: #FFBC13;
}

.split-body {
  display: flex;
  flex-direction: row;
  min-height: 700rpx;
}

.left-rail {
  width: 158rpx;
  flex-shrink: 0;
  background-color: #F7F7F7;
}

.rail-item {
  text-align: center;
  padding: 30rpx 10rpx;
  font-size: 26rpx;
  color: #777777;
}

.rail-item-on {
  background-color: #FFFFFF;
  color: #191919;
  font-weight: 700;
}

.dish-list {
  flex: 1;
  background-color: #FFFFFF;
  padding: 22rpx;
}

.dish-list-heading {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
  margin-bottom: 16rpx;
}

.dish-row {
  display: flex;
  flex-direction: row;
  gap: 18rpx;
  margin-bottom: 24rpx;
}

.dish-thumb {
  width: 188rpx;
  height: 188rpx;
  border-radius: 18rpx;
  flex-shrink: 0;
}

.dish-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.dish-title {
  display: block;
  font-size: 29rpx;
  font-weight: 700;
}

.dish-sub {
  display: block;
  font-size: 22rpx;
  color: #898579;
  margin-top: 6rpx;
}

.deal-go {
  padding: 10rpx 22rpx;
  font-size: 24rpx;
}

.review-user {
  display: block;
  font-size: 29rpx;
  font-weight: 700;
  margin-bottom: 10rpx;
}

.review-text {
  display: block;
  font-size: 27rpx;
}

.merchant-info-title {
  display: block;
  font-size: 34rpx;
  font-weight: 700;
  margin-bottom: 14rpx;
}

.merchant-info-line {
  display: block;
  font-size: 27rpx;
  color: #555555;
  margin-bottom: 10rpx;
}

.contact-btn {
  margin-top: 22rpx;
}
</style>
