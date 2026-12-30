<template>
  <view class="paper-bg">
    <NavHeader back-title="搜索发现" bg-color="#FFDF28" :sticky="true" />

    <view class="search-head">
      <view class="search-bar">
        <image class="search-bar-icon" src="/static/icons/ic-search-muted.svg" mode="aspectFit" />
        <input
          v-model="keyword"
          class="search-bar-input"
          type="text"
          confirm-type="search"
          placeholder="搜索美食、商家、本地服务"
          placeholder-style="color:#898579"
        />
        <view v-if="keyword" class="search-bar-clear" @tap="keyword = ''">×</view>
        <view class="search-bar-btn" @tap="noop">搜索</view>
      </view>
    </view>

    <view v-if="matchedItems.length > 0" class="result-list">
      <view
        v-for="item in matchedItems"
        :key="item.id"
        class="result-card"
        @tap="openDetail(item)"
      >
        <image class="result-thumb" :src="item.image" mode="aspectFill" />
        <view class="result-info">
          <text class="result-title">{{ item.title }}</text>
          <text class="result-sub">{{ item.subtitle }} · {{ item.merchantName }}</text>
          <view class="flex-between result-bottom">
            <PricePair
              :price="item.price"
              :original-price="item.originalPrice"
              :show-original="!item.isLocalService"
            />
            <view
              v-if="item.isLocalService"
              class="btn-outline-yellow"
              @tap.stop="openContact(item.id)"
            >
              联系商家
            </view>
            <view v-else-if="item.isDeal" class="btn-primary result-act">抢购</view>
            <view v-else class="btn-primary result-act">查看</view>
          </view>
        </view>
      </view>
    </view>

    <view v-else class="empty-box">
      <text class="empty-box-title">没有匹配的结果</text>
      <view class="btn-pill" @tap="keyword = ''">查看全部</view>
    </view>

    <GlobalSheets />
  </view>
</template>

<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'
import { appApi } from '../../api'
import GlobalSheets from '../../components/GlobalSheets.vue'
import NavHeader from '../../components/NavHeader.vue'
import PricePair from '../../components/PricePair.vue'
import { appStore } from '../../stores/app'
import type { CatalogItem } from '../../types/domain'

const keyword = ref('')
const allItems = appApi.getCatalogSync()
const categories = appApi.getHomeTiles().categories

onLoad((query) => {
  if (query && typeof query.q === 'string') {
    keyword.value = decodeURIComponent(query.q)
  }
})

const matchedItems = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  if (!q) return allItems.slice(0, 20)
  return allItems.filter((item) => {
    const tag = item.isLocalService
      ? categories[item.categoryId] || ''
      : item.isDeal
        ? '团购'
        : item.isMarket
          ? '超市'
          : '外卖'
    const text = `${item.title} ${item.subtitle} ${item.merchantName} ${item.description} ${tag}`.toLowerCase()
    return text.includes(q)
  })
})

function openDetail(item: CatalogItem) {
  if (item.isDeal) {
    uni.navigateTo({ url: `/subpackages/deals/detail/index?id=${item.id}` })
  } else if (item.isMarket) {
    uni.navigateTo({ url: `/subpackages/market/product/index?id=${item.id}` })
  } else if (item.isFood) {
    appStore.pendingFocusDishId = item.id
    uni.navigateTo({ url: `/subpackages/food/merchant/index?id=${item.merchantId}` })
  } else {
    uni.navigateTo({ url: `/subpackages/service/detail/index?id=${item.id}` })
  }
}

function openContact(id: number) {
  appStore.contactTargetItemId = id
}

function noop() {
  // live reactive filter
}
</script>

<style scoped>
.search-head {
  background-color: #FFDF28;
  padding: 12rpx 0 20rpx;
}

.result-list {
  padding: 8rpx 27rpx 40rpx;
}

.result-card {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20rpx;
  background-color: #FFFFFF;
  border-radius: 34rpx;
  border: 1rpx solid rgba(36, 29, 9, 0.05);
  box-shadow: 0 5rpx 18rpx rgba(87, 74, 23, 0.04);
  padding: 18rpx;
  margin-top: 16rpx;
}

.result-thumb {
  width: 210rpx;
  height: 150rpx;
  border-radius: 20rpx;
  flex-shrink: 0;
  background-color: #F3F2EC;
}

.result-info {
  flex: 1;
  min-width: 0;
}

.result-title {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
  color: #201E18;
}

.result-sub {
  display: block;
  font-size: 23rpx;
  color: #898579;
  margin: 6rpx 0 14rpx;
}

.result-bottom {
  gap: 10rpx;
}

.result-act {
  font-size: 24rpx;
  padding: 10rpx 24rpx;
}
</style>
