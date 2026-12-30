<template>
  <view class="mine-view">
    <!-- 问候头 + 骆驼 -->
    <view class="hello-banner">
      <view>
        <text class="hello-sub">索马里南部  /  体验账号</text>
        <text class="hello-title">我的生活圈</text>
      </view>
      <image class="hello-camel" src="/static/images/camel.png" mode="aspectFit" />
    </view>

    <!-- 我的订单（按业务直达 + 角标） -->
    <view class="card-box">
      <view class="flex-between">
        <text class="box-h2">我的订单</text>
        <text class="all-orders-link" @tap="openOrders(0)">全部订单 〉</text>
      </view>
      <view class="order-links">
        <view
          v-for="ch in orderShortcuts"
          :key="ch.label"
          class="order-link-btn"
          @tap="openOrders(ch.kind)"
        >
          <view class="order-badge-wrap">
            <SymbolBadge :icon="ch.icon" :color="ch.color" :size="78" />
            <text v-if="countByKind(ch.kind) > 0" class="order-sup">
              {{ countByKind(ch.kind) }}
            </text>
          </view>
          <text class="order-link-name">{{ ch.label }}</text>
        </view>
      </view>
    </view>

    <!-- 常用服务 -->
    <view class="card-box">
      <text class="box-h2">常用服务</text>
      <view class="quick-grid">
        <view class="quick-btn" @tap="openCoupons">
          <view class="quick-ic-box">
            <image class="quick-ic" src="/static/icons/ic-deals-active.svg" mode="aspectFit" />
          </view>
          <text class="quick-label">团购券</text>
        </view>
        <view class="quick-btn" @tap="openCart">
          <view class="quick-ic-box">
            <image class="quick-ic" src="/static/icons/ic-cart-active.svg" mode="aspectFit" />
          </view>
          <text class="quick-label">购物车</text>
        </view>
        <view class="quick-btn" @tap="appStore.showAddressSheet = true">
          <view class="quick-ic-box">
            <image class="quick-ic" src="/static/icons/ic-pin.svg" mode="aspectFit" />
          </view>
          <text class="quick-label">收货地址</text>
        </view>
        <view class="quick-btn" @tap="openSupport">
          <view class="quick-ic-box">
            <image class="quick-ic" src="/static/icons/ic-headset.svg" mode="aspectFit" />
          </view>
          <text class="quick-label">平台客服</text>
        </view>
      </view>
    </view>

    <!-- 最近三单 -->
    <view v-if="recentOrders.length > 0">
      <view class="section-bar">
        <text class="section-title">最近订单</text>
      </view>
      <view
        v-for="order in recentOrders"
        :key="order.number"
        class="card-box order-card"
        @tap="openOrderDetail(order.number)"
      >
        <view class="flex-between">
          <view class="flex-row order-head-left">
            <text class="order-tag">{{ channelLabel(order.kind) }}</text>
            <text class="order-shop">{{ order.shopName }} 〉</text>
          </view>
          <text class="order-status">{{ order.status }}</text>
        </view>

        <view class="order-pics-row">
          <view v-for="(line, idx) in order.lines.slice(0, 3)" :key="idx" class="order-pic-slot">
            <image
              v-if="line.image"
              class="order-thumb"
              :src="line.image"
              mode="aspectFill"
            />
            <view v-else class="rx-mini-pic">
              <text class="rx-mini-plus">✚</text>
            </view>
          </view>
          <view class="order-amount-col">
            <text class="order-amount">{{ formatUsd(order.amount) }}</text>
            <text class="sub-text">
              共 {{ totalLineQty(order) }}{{ order.isCoupon ? ' 张' : ' 件' }}
            </text>
          </view>
        </view>

        <text class="sub-text order-summary">
          {{ order.lines.map((l) => l.title).join('、') }}
        </text>

        <view class="order-actions">
          <view class="btn-plain order-act-btn" @tap.stop="openOrderDetail(order.number)">
            订单详情
          </view>
          <view class="btn-primary order-act-btn" @tap.stop="handleOrderPrimary(order)">
            {{ order.isCoupon ? '查看团购券' : order.kind === 3 ? '再逛超市' : '进入店铺' }}
          </view>
        </view>
      </view>
    </view>

    <!-- 猜你喜欢 -->
    <view class="section-bar">
      <text class="section-title">猜你喜欢</text>
    </view>
    <view class="duo-row">
      <view v-if="teaDeal" class="feature-card" @tap="openDeal(teaDeal.id)">
        <view class="feature-lead">
          <text class="feature-lead-title">果茶双杯</text>
          <text class="feature-badge feature-badge-orange">到店享</text>
          <text class="feature-arrow">›</text>
        </view>
        <image class="feature-img" :src="teaDeal.image" mode="aspectFill" />
        <text class="feature-caption">{{ teaDeal.title }}</text>
        <view class="flex-between">
          <PricePair :price="teaDeal.price" :original-price="teaDeal.originalPrice" size="sm" />
          <text class="feature-meta">到店核销</text>
        </view>
      </view>

      <view v-if="beefNoodle" class="feature-card" @tap="openFood(beefNoodle)">
        <view class="feature-lead">
          <text class="feature-lead-title">人气主食</text>
          <text class="feature-badge feature-badge-yellow">热卖</text>
          <text class="feature-arrow">›</text>
        </view>
        <image class="feature-img" :src="beefNoodle.image" mode="aspectFill" />
        <text class="feature-caption">{{ beefNoodle.title }}</text>
        <view class="flex-between">
          <PricePair :price="beefNoodle.price" :original-price="beefNoodle.originalPrice" size="sm" />
          <text class="feature-meta">商家配送</text>
        </view>
      </view>
    </view>

    <view class="safe-bottom-spacer" />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { appApi } from '../api'
import {
  appStore,
  getMerchantBasketCount,
  navigateToMarketHome,
} from '../stores/app'
import type { CatalogItem, OrderChannelKind, OrderRecord } from '../types/domain'
import { formatUsd } from '../utils/system'
import PricePair from './PricePair.vue'
import SymbolBadge from './SymbolBadge.vue'

const props = withDefaults(
  defineProps<{
    inMarketMode?: boolean
  }>(),
  {
    inMarketMode: false,
  },
)

const emit = defineEmits<{
  (e: 'openMarketCart'): void
}>()

const orderShortcuts: { kind: Exclude<OrderChannelKind, 0>; label: string; icon: string; color: string }[] = [
  { kind: 1, label: '团购', icon: '/static/icons/sym-coupon.svg', color: '#FF5458' },
  { kind: 2, label: '美食外卖', icon: '/static/icons/sym-meal.svg', color: '#FF861F' },
  { kind: 3, label: '超市便利', icon: '/static/icons/sym-mart.svg', color: '#20B57D' },
  { kind: 4, label: '药房配送', icon: '/static/icons/sym-pharmacy.svg', color: '#FB697E' },
]

const recentOrders = computed(() => appStore.orders.slice(0, 3))
const teaDeal = computed(() => appApi.getItemById(17))
const beefNoodle = computed(() => appApi.getItemById(12))

function countByKind(kind: OrderChannelKind): number {
  return appStore.orders.filter((o) => o.kind === kind).length
}

function channelLabel(kind: OrderChannelKind): string {
  return ['全部', '团购', '美食外卖', '超市便利', '药房配送'][kind]
}

function totalLineQty(order: OrderRecord): number {
  return order.lines.reduce((sum, l) => sum + l.qty, 0)
}

function openOrders(kind: OrderChannelKind) {
  appStore.orderFilterType = kind
  uni.navigateTo({ url: '/subpackages/orders/list/index' })
}

function openCoupons() {
  uni.navigateTo({ url: '/subpackages/deals/coupons/index' })
}

function openCart() {
  if (props.inMarketMode) {
    emit('openMarketCart')
    return
  }
  // 优先进入有商品的商家或超市购物车
  if (getMerchantBasketCount(3) > 0) {
    appStore.foodChannelMode = 1
    appStore.marketTabIndex = 2
    uni.reLaunch({ url: '/pages/food/index' })
    return
  }
  const activeMerchant = [0, 1, 2].find((id) => getMerchantBasketCount(id) > 0)
  if (activeMerchant !== undefined) {
    uni.navigateTo({ url: `/subpackages/food/merchant/index?id=${activeMerchant}` })
    return
  }
  uni.showToast({ title: '购物车还是空的', icon: 'none' })
}

function openSupport() {
  appStore.supportFaqIndex = -1
  appStore.showSupportSheet = true
}

function openOrderDetail(num: string) {
  uni.navigateTo({ url: `/subpackages/orders/detail/index?number=${num}` })
}

function handleOrderPrimary(order: OrderRecord) {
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

function openDeal(id: number) {
  uni.navigateTo({ url: `/subpackages/deals/detail/index?id=${id}` })
}

function openFood(item: CatalogItem) {
  appStore.pendingFocusDishId = item.id
  uni.navigateTo({ url: `/subpackages/food/merchant/index?id=${item.merchantId}` })
}
</script>

<style scoped>
.box-h2 {
  font-size: 34rpx;
  font-weight: 700;
  color: #201E18;
}

.all-orders-link {
  font-size: 26rpx;
  color: #69665F;
}

.order-links {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin-top: 26rpx;
}

.order-link-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.order-badge-wrap {
  position: relative;
}

.order-sup {
  position: absolute;
  right: -12rpx;
  top: -10rpx;
  background-color: #F55321;
  color: #FFFFFF;
  min-width: 34rpx;
  height: 34rpx;
  line-height: 34rpx;
  text-align: center;
  border-radius: 999rpx;
  font-size: 20rpx;
  font-weight: 700;
  padding: 0 8rpx;
  border: 2rpx solid #FFFFFF;
}

.order-link-name {
  font-size: 25rpx;
  color: #201E18;
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin-top: 28rpx;
}

.quick-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.quick-ic-box {
  width: 76rpx;
  height: 76rpx;
  border-radius: 24rpx;
  background-color: #F6F5EF;
  display: flex;
  align-items: center;
  justify-content: center;
}

.quick-ic {
  width: 42rpx;
  height: 42rpx;
}

.quick-label {
  font-size: 25rpx;
  color: #201E18;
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

.order-pics-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 14rpx;
  margin: 20rpx 0 12rpx;
}

.order-thumb {
  width: 118rpx;
  height: 118rpx;
  border-radius: 16rpx;
  background-color: #F3F2EC;
}

.rx-mini-pic {
  width: 118rpx;
  height: 118rpx;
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
  color: #201E18;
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

.order-act-btn {
  padding: 12rpx 26rpx;
  font-size: 25rpx;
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
}

.feature-badge {
  font-size: 19rpx;
  line-height: 1.5;
  padding: 0 10rpx;
  border-radius: 10rpx;
  font-weight: 600;
}

.feature-badge-orange {
  background-color: #FF6932;
  color: #FFFFFF;
}

.feature-badge-yellow {
  background-color: #FFE038;
  color: #382D00;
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
  display: block;
  font-size: 27rpx;
  font-weight: 700;
  margin: 12rpx 0 6rpx;
}

.feature-meta {
  font-size: 21rpx;
  color: #918C80;
}
</style>
