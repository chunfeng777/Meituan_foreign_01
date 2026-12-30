<template>
  <HalfSheet
    :visible="visible"
    :title="`已选商品（${totalCount}）`"
    max-height="76vh"
    @close="$emit('close')"
  >
    <view v-if="merchant" class="bag-wrap">
      <view class="flex-between bag-top-row">
        <text class="bag-shop-name">{{ merchant.name }}</text>
        <text class="sub-text" @tap="confirmClear">清空本店</text>
      </view>

      <!-- 配送 / 到店自取切换 -->
      <view class="fulfill-pill">
        <view
          class="fulfill-opt"
          :class="{ 'fulfill-opt-on': !isPickup }"
          @tap="appStore.pickupByMerchant[merchantId] = false"
        >
          外卖配送
        </view>
        <view
          class="fulfill-opt"
          :class="{ 'fulfill-opt-on': isPickup }"
          @tap="appStore.pickupByMerchant[merchantId] = true"
        >
          到店自取
        </view>
      </view>

      <!-- 店铺券条 -->
      <view class="discount-bar" @tap="claimOffer">
        <view class="flex-row discount-left">
          <text class="discount-tag">店铺券</text>
          <text class="discount-msg">{{ discountHint }}</text>
        </view>
        <text class="discount-act">{{ hasOffer ? '已领取' : '领券 ›' }}</text>
      </view>

      <!-- 商品列表 -->
      <view class="meal-list">
        <view v-for="line in lines" :key="line.item.id" class="meal-row">
          <image class="meal-thumb" :src="line.item.image" mode="aspectFill" />
          <view class="meal-info">
            <text class="meal-name">{{ line.item.title }}</text>
            <text class="meal-spec">{{ appStore.dishFlavors[line.item.id] || line.item.subtitle }}</text>
          </view>
          <view class="meal-right">
            <PricePair
              :price="line.item.price"
              :original-price="line.item.originalPrice"
              :count="line.qty"
              size="sm"
            />
            <view class="stepper meal-stepper">
              <view class="stepper-btn" @tap="changeQty(line.item.id, -1)">−</view>
              <text class="stepper-val">{{ line.qty }}</text>
              <view class="stepper-btn" @tap="changeQty(line.item.id, 1)">+</view>
            </view>
          </view>
        </view>
      </view>

      <!-- 费用小计 -->
      <view class="receipt-box">
        <view class="flex-between receipt-line">
          <text>商品小计</text>
          <text>{{ formatUsd(subtotal) }}</text>
        </view>
        <view class="flex-between receipt-line">
          <text>配送费</text>
          <text>{{ isPickup ? '免配送费' : '$2' }}</text>
        </view>
        <view v-if="discount > 0" class="flex-between receipt-line">
          <text>店铺满减</text>
          <text class="discount-num">−$3</text>
        </view>
      </view>

      <!-- 底部深色结算栏 -->
      <view class="foodbar-dark">
        <view class="foodbar-icon-box">
          <image class="foodbar-cart-icon" src="/static/icons/ic-cart-white.svg" mode="aspectFit" />
          <text class="foodbar-badge">{{ totalCount }}</text>
        </view>
        <view class="foodbar-info">
          <text class="foodbar-price">{{ formatUsd(payable) }}</text>
          <text class="foodbar-sub">
            {{ isPickup ? '到店自取' : '含配送费 $2' }}{{ discount > 0 ? ' · 已减 $3' : '' }}
          </text>
        </view>
        <view
          class="btn-primary foodbar-go"
          :class="{ 'btn-primary-disabled': totalCount === 0 }"
          @tap="goCheckout"
        >
          去结算
        </view>
      </view>
    </view>
  </HalfSheet>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { appApi } from '../api'
import {
  appStore,
  changeItemQty,
  clearMerchantBasket,
  getBasketItemIds,
  getFoodDiscount,
  getFoodPayable,
  getMerchantBasket,
  getMerchantBasketCount,
  getMerchantBasketSubtotal,
} from '../stores/app'
import type { CatalogItem } from '../types/domain'
import { formatUsd } from '../utils/system'
import HalfSheet from './HalfSheet.vue'
import PricePair from './PricePair.vue'

const props = defineProps<{
  visible: boolean
  merchantId: number
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'checkout'): void
}>()

const merchant = computed(() => appApi.getMerchantById(props.merchantId))
const isPickup = computed(() => Boolean(appStore.pickupByMerchant[props.merchantId]))
const hasOffer = computed(() => Boolean(appStore.offerByMerchant[props.merchantId]))
const totalCount = computed(() => getMerchantBasketCount(props.merchantId))
const subtotal = computed(() => getMerchantBasketSubtotal(props.merchantId))
const discount = computed(() => getFoodDiscount(props.merchantId))
const payable = computed(() => getFoodPayable(props.merchantId))

const lines = computed(() => {
  const bag = getMerchantBasket(props.merchantId)
  return getBasketItemIds(props.merchantId)
    .map((id) => {
      const item = appApi.getItemById(id)
      return item ? { item, qty: bag[id] } : null
    })
    .filter((x): x is { item: CatalogItem; qty: number } => Boolean(x))
})

const discountHint = computed(() => {
  if (discount.value > 0) return '已减 $3'
  if (subtotal.value < 15) return `还差 $${15 - subtotal.value} 可减 $3`
  return '满 $15 减 $3'
})

function claimOffer() {
  appStore.offerByMerchant[props.merchantId] = true
  uni.showToast({ title: '满 $15 自动抵扣 $3', icon: 'none' })
}

function changeQty(itemId: number, delta: number) {
  changeItemQty(props.merchantId, itemId, delta)
  if (getMerchantBasketCount(props.merchantId) === 0) {
    emit('close')
  }
}

function confirmClear() {
  uni.showModal({
    title: '清空本店购物车？',
    content: '清空后将移除本店所有已选菜品。',
    confirmText: '确认清空',
    success: (res) => {
      if (res.confirm) {
        clearMerchantBasket(props.merchantId)
        emit('close')
      }
    },
  })
}

function goCheckout() {
  if (totalCount.value === 0) return
  emit('close')
  emit('checkout')
}
</script>

<style scoped>
.bag-top-row {
  margin-bottom: 16rpx;
}

.bag-shop-name {
  font-size: 31rpx;
  font-weight: 700;
  color: #201E18;
}

.fulfill-pill {
  display: flex;
  flex-direction: row;
  border: 2rpx solid #FFDB15;
  border-radius: 999rpx;
  background-color: #FFFBEA;
  margin-bottom: 16rpx;
}

.fulfill-opt {
  flex: 1;
  text-align: center;
  font-size: 27rpx;
  font-weight: 700;
  padding: 13rpx 0;
  border-radius: 999rpx;
  color: #201E18;
}

.fulfill-opt-on {
  background-color: #FFDF14;
}

.discount-bar {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  background-color: #FFF3E9;
  color: #CF4714;
  border-radius: 16rpx;
  padding: 14rpx 18rpx;
  font-size: 24rpx;
  margin-bottom: 16rpx;
}

.discount-left {
  gap: 10rpx;
}

.discount-tag {
  border: 1rpx solid #CF4714;
  border-radius: 8rpx;
  padding: 0 8rpx;
  font-weight: 700;
  font-size: 21rpx;
}

.discount-act {
  font-weight: 700;
}

.meal-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20rpx;
  padding: 18rpx 0;
  border-bottom: 1rpx solid #EEEEEE;
}

.meal-thumb {
  width: 120rpx;
  height: 120rpx;
  border-radius: 18rpx;
  flex-shrink: 0;
  background-color: #F3F2EC;
}

.meal-info {
  flex: 1;
  min-width: 0;
}

.meal-name {
  display: block;
  font-size: 29rpx;
  font-weight: 700;
  color: #201E18;
}

.meal-spec {
  display: block;
  font-size: 23rpx;
  color: #898579;
  margin-top: 6rpx;
}

.meal-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12rpx;
}

.receipt-box {
  padding: 14rpx 0 20rpx;
}

.receipt-line {
  font-size: 26rpx;
  color: #201E18;
  margin-top: 10rpx;
}

.discount-num {
  color: #CF4714;
  font-weight: 700;
}

.foodbar-dark {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  background-color: #24231E;
  color: #FFFFFF;
  padding: 10rpx 10rpx 10rpx 26rpx;
  border-radius: 999rpx;
}

.foodbar-icon-box {
  position: relative;
  margin-right: 8rpx;
}

.foodbar-cart-icon {
  width: 48rpx;
  height: 48rpx;
}

.foodbar-badge {
  position: absolute;
  right: -14rpx;
  top: -10rpx;
  background-color: #FF5423;
  color: #FFFFFF;
  min-width: 30rpx;
  height: 30rpx;
  line-height: 30rpx;
  text-align: center;
  border-radius: 999rpx;
  font-size: 20rpx;
  font-weight: 700;
  padding: 0 6rpx;
}

.foodbar-info {
  flex: 1;
}

.foodbar-price {
  display: block;
  font-size: 36rpx;
  font-weight: 700;
  color: #FFFFFF;
}

.foodbar-sub {
  display: block;
  font-size: 21rpx;
  color: #DDD6C7;
}

.foodbar-go {
  padding: 22rpx 38rpx;
  font-size: 30rpx;
}
</style>
