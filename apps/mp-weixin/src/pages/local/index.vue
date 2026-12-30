<template>
  <view class="lemon-hero-bg">
    <NavHeader :show-region="true" :show-help="true" :custom-back="true" @back="navigateToTab(0)" />

    <!-- 问候头部 + 骆驼 -->
    <view class="hello-banner">
      <view>
        <text class="hello-sub">找车 · 找房 · 找工作</text>
        <text class="hello-title">本地服务</text>
      </view>
      <image class="hello-camel" src="/static/images/camel.png" mode="aspectFit" />
    </view>

    <!-- 搜索栏 -->
    <view class="search-bar">
      <image class="search-bar-icon" src="/static/icons/ic-search-muted.svg" mode="aspectFit" />
      <input
        v-model="keyword"
        class="search-bar-input"
        type="text"
        confirm-type="search"
        placeholder="搜索车辆、房源、工作和服务"
        placeholder-style="color:#898579"
      />
      <view v-if="keyword" class="search-bar-clear" @tap="keyword = ''">×</view>
      <view class="search-bar-btn" @tap="noop">搜索</view>
    </view>

    <!-- 2×4 本地服务分类网格 -->
    <view class="local-grid">
      <view
        v-for="tile in localTiles"
        :key="tile.name"
        class="local-tile"
        :class="{ 'local-tile-active': appStore.localSelectedCat === tile.categoryId }"
        @tap="toggleCategory(tile.categoryId!)"
      >
        <SymbolBadge :icon="tile.icon" :color="tile.color" :size="78" />
        <text class="local-tile-name">{{ tile.name }}</text>
      </view>
    </view>

    <!-- 吸顶筛选栏 -->
    <view class="local-filter">
      <view
        v-for="(label, idx) in ['推荐', '最新上架']"
        :key="label"
        class="filter-tab"
        :class="{ 'filter-tab-on': sorting === idx }"
        @tap="sorting = idx"
      >
        <text>{{ label }}</text>
        <view v-if="sorting === idx" class="filter-bar" />
      </view>
      <view
        class="filter-tab"
        :class="{ 'filter-tab-on': zoneIndex > 0 }"
        @tap="showZoneSheet = true"
      >
        <text>区域 ﹀</text>
      </view>
      <view
        class="filter-tab"
        :class="{ 'filter-tab-on': priceFilter > 0 }"
        @tap="showPriceSheet = true"
      >
        <text>筛选</text>
        <image class="filter-ic" src="/static/icons/ic-filter.svg" mode="aspectFit" />
      </view>
    </view>

    <!-- 当前已选条件条 -->
    <view v-if="activeFilterSummary" class="card-box flex-between filter-summary">
      <text class="summary-txt">{{ activeFilterSummary }}</text>
      <text class="summary-clear" @tap="resetAll">清除</text>
    </view>

    <!-- 展示型商品列表 -->
    <view v-if="filteredServices.length > 0" class="service-list">
      <view
        v-for="item in filteredServices"
        :key="item.id"
        class="service-line"
        @tap="openDetail(item.id)"
      >
        <image class="service-thumb" :src="item.image" mode="aspectFill" />
        <view class="service-info">
          <text class="service-title">{{ item.title }}</text>
          <text class="sub-text service-sub">{{ item.subtitle }}</text>
          <view class="flex-between service-foot">
            <PricePair :price="item.price" :show-original="false" />
            <view class="btn-outline-yellow" @tap.stop="openContact(item.id)">联系商家</view>
          </view>
        </view>
      </view>
    </view>

    <view v-else class="empty-box">
      <text class="empty-box-title">暂无匹配服务</text>
      <view class="btn-pill" @tap="resetAll">查看全部</view>
    </view>

    <view class="safe-bottom-spacer" />

    <!-- 选择区域 -->
    <HalfSheet :visible="showZoneSheet" title="选择区域" @close="showZoneSheet = false">
      <view
        v-for="(z, idx) in zones"
        :key="z"
        class="flex-between sheet-opt"
        @tap="zoneIndex = idx; showZoneSheet = false"
      >
        <text :class="{ 'opt-bold': zoneIndex === idx }">{{ z }}</text>
        <image
          v-if="zoneIndex === idx"
          class="check-ic"
          src="/static/icons/ic-check.svg"
          mode="aspectFit"
        />
      </view>
    </HalfSheet>

    <!-- 价格类型筛选 -->
    <HalfSheet :visible="showPriceSheet" title="价格类型" @close="showPriceSheet = false">
      <view
        v-for="(label, idx) in ['全部', '标价商品', '面议或交换']"
        :key="label"
        class="flex-between sheet-opt"
        @tap="priceFilter = idx; showPriceSheet = false"
      >
        <text :class="{ 'opt-bold': priceFilter === idx }">{{ label }}</text>
        <image
          v-if="priceFilter === idx"
          class="check-ic"
          src="/static/icons/ic-check.svg"
          mode="aspectFit"
        />
      </view>
    </HalfSheet>

    <MainTabBar :current="3" />
    <GlobalSheets />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { appApi } from '../../api'
import GlobalSheets from '../../components/GlobalSheets.vue'
import HalfSheet from '../../components/HalfSheet.vue'
import MainTabBar from '../../components/MainTabBar.vue'
import NavHeader from '../../components/NavHeader.vue'
import PricePair from '../../components/PricePair.vue'
import SymbolBadge from '../../components/SymbolBadge.vue'
import { appStore, navigateToTab } from '../../stores/app'

const homeTiles = appApi.getHomeTiles()
const localTiles = homeTiles.localTiles
const zones = homeTiles.zones
const categories = homeTiles.categories
const allServices = appApi.getCatalogSync().filter((x) => x.isLocalService)

const keyword = ref('')
const sorting = ref(0)
const zoneIndex = ref(0)
const priceFilter = ref(0)
const showZoneSheet = ref(false)
const showPriceSheet = ref(false)

const activeFilterSummary = computed(() => {
  const parts: string[] = []
  if (appStore.localSelectedCat >= 0) parts.push(categories[appStore.localSelectedCat])
  if (keyword.value.trim()) parts.push(keyword.value.trim())
  if (zoneIndex.value > 0) parts.push(zones[zoneIndex.value])
  if (priceFilter.value > 0) parts.push(['', '标价商品', '面议或交换'][priceFilter.value])
  return parts.join(' · ')
})

const filteredServices = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  const list = allServices.filter((item) => {
    if (appStore.localSelectedCat >= 0 && item.categoryId !== appStore.localSelectedCat) return false
    if (zoneIndex.value > 0 && item.zoneId !== zoneIndex.value) return false
    if (priceFilter.value > 0) {
      const isDollar = String(item.price).startsWith('$')
      if (priceFilter.value === 1 && !isDollar) return false
      if (priceFilter.value === 2 && isDollar) return false
    }
    if (q) {
      const text = `${item.title} ${item.subtitle} ${item.merchantName} ${item.description} ${categories[item.categoryId] || ''}`.toLowerCase()
      if (!text.includes(q)) return false
    }
    return true
  })
  return sorting.value === 1 ? list.slice().reverse() : list
})

function toggleCategory(catId: number) {
  appStore.localSelectedCat = appStore.localSelectedCat === catId ? -1 : catId
}

function resetAll() {
  appStore.localSelectedCat = -1
  keyword.value = ''
  zoneIndex.value = 0
  priceFilter.value = 0
  sorting.value = 0
}

function openDetail(id: number) {
  uni.navigateTo({ url: `/subpackages/service/detail/index?id=${id}` })
}

function openContact(id: number) {
  appStore.contactTargetItemId = id
}

function noop() {
  // live filter
}
</script>

<style scoped>
.local-grid {
  margin: 0 27rpx 20rpx;
  padding: 26rpx 10rpx;
  background-color: #FFFFFF;
  border-radius: 34rpx;
  border: 1rpx solid rgba(36, 29, 9, 0.05);
  box-shadow: 0 5rpx 18rpx rgba(87, 74, 23, 0.04);
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  row-gap: 22rpx;
}

.local-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;
  padding: 8rpx 4rpx;
  border-radius: 20rpx;
}

.local-tile-active {
  box-shadow: 0 0 0 3rpx #FFDC27;
}

.local-tile-name {
  font-size: 23rpx;
  font-weight: 500;
  color: #27241D;
}

.local-filter {
  position: sticky;
  top: 0;
  z-index: 15;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  height: 80rpx;
  padding: 0 36rpx;
  background-color: #F7F7F4;
}

.filter-tab {
  position: relative;
  height: 100%;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 6rpx;
  font-size: 28rpx;
  font-weight: 600;
  color: #847F72;
}

.filter-tab-on {
  font-size: 32rpx;
  font-weight: 700;
  color: #201E18;
}

.filter-bar {
  position: absolute;
  left: 6%;
  right: 6%;
  bottom: 8rpx;
  height: 9rpx;
  border-radius: 999rpx;
  background-color: #FFDB1E;
}

.filter-ic {
  width: 28rpx;
  height: 28rpx;
}

.filter-summary {
  padding: 20rpx 28rpx;
  margin-top: 10rpx;
}

.summary-txt {
  font-size: 26rpx;
  color: #201E18;
}

.summary-clear {
  font-size: 26rpx;
  font-weight: 700;
  color: #201E18;
}

.service-list {
  padding: 8rpx 27rpx 0;
}

.service-line {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 22rpx;
  background-color: #FFFFFF;
  border-radius: 34rpx;
  border: 1rpx solid rgba(36, 29, 9, 0.05);
  box-shadow: 0 5rpx 18rpx rgba(87, 74, 23, 0.04);
  padding: 18rpx;
  margin-bottom: 16rpx;
}

.service-thumb {
  width: 212rpx;
  height: 130rpx;
  border-radius: 20rpx;
  flex-shrink: 0;
  background-color: #F3F2EC;
}

.service-info {
  flex: 1;
  min-width: 0;
}

.service-title {
  display: block;
  font-size: 29rpx;
  font-weight: 700;
  color: #201E18;
}

.service-sub {
  display: block;
  margin: 6rpx 0 12rpx;
}

.sheet-opt {
  padding: 24rpx 0;
  border-bottom: 1rpx solid #EFEEE7;
  font-size: 28rpx;
}

.opt-bold {
  font-weight: 700;
}

.check-ic {
  width: 34rpx;
  height: 34rpx;
}
</style>
