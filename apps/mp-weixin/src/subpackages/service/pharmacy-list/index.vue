<template>
  <view class="paper-bg">
    <NavHeader back-title="药房配送" bg-color="#FFDC27" :sticky="true" />

    <!-- 搜索栏 -->
    <view class="hc-top">
      <view class="search-bar hc-search">
        <image class="search-bar-icon" src="/static/icons/ic-search-muted.svg" mode="aspectFit" />
        <input
          v-model="careTerm"
          class="search-bar-input"
          type="text"
          confirm-type="search"
          placeholder="搜索药房或商品"
          placeholder-style="color:#898579"
        />
        <view v-if="careTerm" class="search-bar-clear" @tap="careTerm = ''">×</view>
        <view class="search-bar-btn" @tap="noop">搜索</view>
      </view>
    </view>

    <!-- 区域与距离筛选 -->
    <view class="hc-chips">
      <view
        v-for="(z, idx) in zones"
        :key="z"
        class="hc-chip"
        :class="{ 'hc-chip-sel': areaCare === idx }"
        @tap="areaCare = idx"
      >
        {{ z }}
      </view>
      <view
        class="hc-chip"
        :class="{ 'hc-chip-sel': nearFirst }"
        @tap="nearFirst = !nearFirst"
      >
        距离优先
      </view>
    </view>

    <text class="hc-hint">索马里南部 · 门店、商品及配送信息均为演示</text>

    <!-- 药房列表 -->
    <view v-if="filteredStores.length > 0">
      <view
        v-for="store in filteredStores"
        :key="store.id"
        class="card-box"
        @tap="openPharmacy(store.id)"
      >
        <view class="hc-name-row">
          <SymbolBadge icon="/static/icons/sym-pharmacy.svg" color="#FB697E" :size="94" />
          <view class="hc-name-meta">
            <text class="hc-store-name">{{ store.name }}</text>
            <text class="sub-text">{{ store.zoneName }} · {{ store.hours }}</text>
          </view>
          <text class="sub-text">{{ store.distanceKm }} km</text>
        </view>

        <view class="hc-tags">
          <text class="hc-tag">药房自送</text>
          <text class="hc-tag">约 {{ store.arrivalMinutes }} 分钟</text>
          <text class="hc-tag">配送 ${{ store.deliveryFee }}</text>
        </view>

        <view class="divider-line" />

        <view class="flex-between">
          <text class="sub-text">{{ storePreviewMeds(store) }}</text>
          <view class="btn-primary hc-enter-btn">进店选购 〉</view>
        </view>
      </view>
    </view>

    <view v-else class="card-box">
      <view class="btn-primary btn-wide" @tap="resetFilter">暂无匹配药房，重置筛选</view>
    </view>

    <GlobalSheets />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { appApi } from '../../../api'
import GlobalSheets from '../../../components/GlobalSheets.vue'
import NavHeader from '../../../components/NavHeader.vue'
import SymbolBadge from '../../../components/SymbolBadge.vue'
import type { PharmacyStore } from '../../../types/domain'

const stores = appApi.getPharmacyStoresSync()
const meds = appApi.getPharmacyMedsSync()
const zones = appApi.getHomeTiles().zones

const careTerm = ref('')
const areaCare = ref(0)
const nearFirst = ref(false)

const filteredStores = computed(() => {
  const q = careTerm.value.trim()
  const list = stores.filter((s) => {
    if (areaCare.value > 0 && s.zoneId !== areaCare.value) return false
    if (!q) return true
    const medNames = s.medIds.map((id) => meds.find((m) => m.id === id)?.name || '')
    return [s.name, ...medNames].some((v) => v.includes(q))
  })
  return nearFirst.value ? list.slice().sort((a, b) => a.distanceKm - b.distanceKm) : list
})

function storePreviewMeds(store: PharmacyStore): string {
  const q = careTerm.value.trim()
  return store.medIds
    .map((id) => meds.find((m) => m.id === id)?.name || '')
    .filter((name) => !q || name.includes(q) || store.name.includes(q))
    .slice(0, 2)
    .join(' · ')
}

function openPharmacy(id: number) {
  uni.navigateTo({ url: `/subpackages/service/pharmacy-detail/index?id=${id}` })
}

function resetFilter() {
  areaCare.value = 0
  careTerm.value = ''
  nearFirst.value = false
}

function noop() {
  // live filter
}
</script>

<style scoped>
.hc-top {
  background-color: #FFDC27;
  padding: 8rpx 0 18rpx;
}

.hc-search {
  margin-bottom: 0;
}

.hc-chips {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  padding: 22rpx 27rpx 14rpx;
  gap: 10rpx;
}

.hc-chip {
  background-color: #FFFFFF;
  border-radius: 16rpx;
  padding: 12rpx 16rpx;
  font-size: 23rpx;
  color: #5B574D;
  white-space: nowrap;
}

.hc-chip-sel {
  background-color: #FFF3B4;
  color: #694600;
  font-weight: 700;
}

.hc-hint {
  display: block;
  margin: 0 30rpx 8rpx;
  font-size: 23rpx;
  color: #807A68;
}

.hc-name-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20rpx;
}

.hc-name-meta {
  flex: 1;
}

.hc-store-name {
  display: block;
  font-size: 34rpx;
  font-weight: 700;
  color: #201E18;
  margin-bottom: 6rpx;
}

.hc-tags {
  display: flex;
  flex-direction: row;
  gap: 14rpx;
  margin-top: 20rpx;
}

.hc-tag {
  background-color: #FFF3B4;
  color: #694600;
  font-size: 23rpx;
  padding: 8rpx 16rpx;
  border-radius: 14rpx;
}

.hc-enter-btn {
  padding: 12rpx 24rpx;
  font-size: 24rpx;
}
</style>
