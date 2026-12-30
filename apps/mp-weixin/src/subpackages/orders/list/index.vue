<template>
  <view class="paper-bg">
    <NavHeader back-title="我的订单" bg-color="#FFDC27" :sticky="true" />

    <!-- 搜索与分类 Tab -->
    <view class="o-filter">
      <view class="search-bar o-search">
        <image class="search-bar-icon" src="/static/icons/ic-search-muted.svg" mode="aspectFit" />
        <input
          v-model="searchText"
          class="search-bar-input"
          type="text"
          confirm-type="search"
          placeholder="搜索店铺、商品或订单号"
          placeholder-style="color:#898579"
        />
        <view v-if="searchText" class="search-bar-clear" @tap="searchText = ''">×</view>
        <view class="search-bar-btn" @tap="noop">搜索</view>
      </view>

      <view class="vt-tabs">
        <view
          v-for="(label, idx) in channels"
          :key="label"
          class="vt-tab"
          :class="{ 'vt-tab-on': orderType === idx }"
          @tap="orderType = idx as OrderChannelKind"
        >
          {{ label }}
        </view>
      </view>
    </view>

    <!-- 订单列表 -->
    <view v-if="visibleOrders.length > 0" class="order-list">
      <view
        v-for="order in visibleOrders"
        :key="order.number"
        class="card-box order-card"
        @tap="openDetail(order.number)"
      >
        <view class="flex-between">
          <view class="flex-row order-head-left">
            <text class="order-tag">{{ channels[order.kind] }}</text>
            <text class="order-shop">{{ order.shopName }} 〉</text>
          </view>
          <text class="order-status">{{ order.status }}</text>
        </view>

        <view class="order-pics">
          <view v-for="(line, idx) in order.lines.slice(0, 3)" :key="idx">
            <image v-if="line.image" class="order-thumb" :src="line.image" mode="aspectFill" />
            <view v-else class="rx-mini-pic">
              <text class="rx-mini-plus">✚</text>
            </view>
          </view>
          <view class="order-amount-col">
            <text class="order-amount">{{ formatUsd(order.amount) }}</text>
            <text class="sub-text">
              共 {{ totalQty(order) }}{{ order.isCoupon ? ' 张' : ' 件' }}
            </text>
          </view>
        </view>

        <text class="sub-text order-summary">
          {{ order.lines.map((l) => l.title).join('、') }}
        </text>

        <view class="order-actions">
          <view class="btn-plain act-btn" @tap.stop="openDetail(order.number)">订单详情</view>
          <view class="btn-primary act-btn" @tap.stop="handlePrimary(order)">
            {{ order.isCoupon ? '查看团购券' : order.kind === 3 ? '再逛超市' : '进入店铺' }}
          </view>
        </view>
      </view>
    </view>

    <!-- V2.24 订单空状态 -->
    <EmptyOrders
      v-else
      :order-type="orderType"
      :search-text="searchText.trim()"
      @action="onEmptyAction"
    />

    <GlobalSheets />
  </view>
</template>

<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'
import EmptyOrders from '../../../components/EmptyOrders.vue'
import GlobalSheets from '../../../components/GlobalSheets.vue'
import NavHeader from '../../../components/NavHeader.vue'
import { appStore, navigateToMarketHome, navigateToTab } from '../../../stores/app'
import type { OrderChannelKind, OrderRecord } from '../../../types/domain'
import { formatUsd } from '../../../utils/system'

const channels = ['全部', '团购', '美食外卖', '超市便利', '药房配送']
const orderType = ref<OrderChannelKind>(appStore.orderFilterType)
const searchText = ref('')

onLoad((query) => {
  if (query && query.type !== undefined) {
    orderType.value = (Number(query.type) || 0) as OrderChannelKind
  } else {
    orderType.value = appStore.orderFilterType
  }
})

const visibleOrders = computed(() => {
  const q = searchText.value.trim()
  return appStore.orders.filter((o) => {
    if (orderType.value > 0 && o.kind !== orderType.value) return false
    if (!q) return true
    const fields = [o.shopName, o.number, ...o.lines.map((l) => l.title)]
    return fields.some((f) => f.includes(q))
  })
})

function totalQty(order: OrderRecord): number {
  return order.lines.reduce((s, l) => s + l.qty, 0)
}

function openDetail(num: string) {
  uni.navigateTo({ url: `/subpackages/orders/detail/index?number=${num}` })
}

function handlePrimary(order: OrderRecord) {
  if (order.kind === 4 && order.rxStoreId !== undefined) {
    uni.navigateTo({ url: `/subpackages/service/pharmacy-detail/index?id=${order.rxStoreId}` })
    return
  }
  if (order.isCoupon && order.tickets && order.tickets.length > 0) {
    uni.navigateTo({ url: `/subpackages/deals/ticket/index?num=${order.tickets[0].num}` })
    return
  }
  if (order.kind === 3) {
    navigateToMarketHome()
    return
  }
  uni.navigateTo({ url: `/subpackages/food/merchant/index?id=${order.merchantId}` })
}

function onEmptyAction() {
  if (searchText.value.trim()) {
    searchText.value = ''
    return
  }
  if (orderType.value === 1) navigateToTab(1)
  else if (orderType.value === 2) navigateToTab(2)
  else if (orderType.value === 3) navigateToMarketHome()
  else if (orderType.value === 4) uni.navigateTo({ url: '/subpackages/service/pharmacy-list/index' })
  else navigateToTab(0)
}

function noop() {
  // reactive filter
}
</script>

<style scoped>
.o-filter {
  background-color: #FFDC27;
  padding-top: 8rpx;
}

.o-search {
  margin-bottom: 16rpx;
}

.vt-tabs {
  display: flex;
  flex-direction: row;
  justify-content: space-around;
  background-color: #FFFFFF;
  border-bottom: 1rpx solid #EFECE5;
}

.vt-tab {
  padding: 24rpx 8rpx;
  font-size: 25rpx;
  color: #777777;
  border-bottom: 6rpx solid transparent;
}

.vt-tab-on {
  color: #201E18;
  font-weight: 700;
  border-bottom-color: #FFDC27;
}

.order-list {
  padding-bottom: 40rpx;
}

.order-card {
  padding: 24rpx 28rpx;
}

.order-head-left {
  gap: 10rpx;
}

.order-tag {
  background-color: #FFF3B2;
  color: #201E18;
  font-size: 21rpx;
  font-weight: 700;
  padding: 4rpx 10rpx;
  border-radius: 8rpx;
}

.order-shop {
  font-size: 29rpx;
  font-weight: 700;
}

.order-status {
  font-size: 24rpx;
  color: #765219;
  font-weight: 600;
}

.order-pics {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 14rpx;
  margin: 20rpx 0 12rpx;
}

.order-thumb {
  width: 120rpx;
  height: 120rpx;
  border-radius: 16rpx;
  background-color: #F3F2EC;
}

.rx-mini-pic {
  width: 120rpx;
  height: 120rpx;
  border-radius: 16rpx;
  background-color: #EEF3F6;
  display: flex;
  align-items: center;
  justify-content: center;
}

.rx-mini-plus {
  font-size: 40rpx;
  color: #269785;
  font-weight: 700;
}

.order-amount-col {
  margin-left: auto;
  text-align: right;
}

.order-amount {
  display: block;
  font-size: 34rpx;
  font-weight: 700;
}

.order-summary {
  display: block;
}

.order-actions {
  display: flex;
  flex-direction: row;
  justify-content: flex-end;
  gap: 16rpx;
  border-top: 1rpx solid #F3F2EE;
  margin-top: 20rpx;
  padding-top: 18rpx;
}

.act-btn {
  padding: 12rpx 26rpx;
  font-size: 25rpx;
}
</style>
