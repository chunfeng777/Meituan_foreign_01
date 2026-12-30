<template>
  <view class="mcart-page">
    <view class="flex-between mcart-head">
      <view class="flex-row mcart-title-row">
        <text class="mcart-title">购物车</text>
        <text class="sub-text">共 {{ totalUnits }} 件</text>
      </view>
      <text class="mcart-edit" @tap="editing = !editing">{{ editing ? '完成' : '管理' }}</text>
    </view>

    <!-- 地址选择 -->
    <view class="flex-row mcart-addr" @tap="appStore.showAddressSheet = true">
      <image class="addr-ic" src="/static/icons/ic-pin.svg" mode="aspectFit" />
      <text class="addr-txt">{{ addresses[appStore.addressIndex] }} 〉</text>
    </view>

    <!-- 购物车商品卡片 -->
    <view v-if="cartItems.length > 0" class="card-box mcart-card">
      <view class="flex-between mcart-shop-head">
        <view class="flex-row mcart-shop-title">
          <text class="self-tag">自营</text>
          <text class="shop-bold">华人超市</text>
        </view>
        <text class="slot-link" @tap="showSlotSheet = true">
          {{ slots[appStore.marketSlotIndex] }} 〉
        </text>
      </view>

      <view v-for="entry in cartItems" :key="entry.item.id" class="gline">
        <view
          class="tick-circle"
          :class="{ 'tick-circle-yes': !appStore.marketExcluded[entry.item.id] }"
          @tap="toggleMarketItemCheck(entry.item.id)"
        >
          <image
            v-if="!appStore.marketExcluded[entry.item.id]"
            class="tick-icon"
            src="/static/icons/ic-check.svg"
            mode="aspectFit"
          />
        </view>
        <image
          class="gline-img"
          :src="entry.item.image"
          mode="aspectFill"
          @tap="openProduct(entry.item.id)"
        />
        <view class="gline-info">
          <view @tap="openProduct(entry.item.id)">
            <text class="gline-name">{{ entry.item.title }}</text>
            <text class="sub-text gline-spec">{{ entry.item.subtitle }}</text>
          </view>
          <view class="flex-between gline-foot">
            <PricePair :price="entry.item.price" :original-price="entry.item.originalPrice" size="sm" />
            <view class="stepper">
              <view
                class="stepper-btn stepper-btn-light stepper-sm"
                @tap="changeItemQty(3, entry.item.id, -1)"
              >
                −
              </view>
              <text class="stepper-val">{{ entry.qty }}</text>
              <view
                class="stepper-btn stepper-sm"
                @tap="changeItemQty(3, entry.item.id, 1)"
              >
                +
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="flex-between fee-row">
        <text class="sub-text">配送费</text>
        <text class="fee-val">{{ pickedUnits > 0 ? '$2' : '—' }}</text>
      </view>
    </view>

    <!-- 空购物车 -->
    <view v-else class="card-box empty-cart">
      <text class="empty-cart-title">购物车还是空的</text>
      <view class="btn-primary btn-wide" @tap="$emit('goMarketHome')">去逛超市</view>
    </view>

    <!-- 顺手带一件 -->
    <view v-if="upsellItems.length > 0">
      <view class="section-bar">
        <text class="section-title">顺手带一件</text>
        <text class="section-more" @tap="$emit('goMarketCategory')">全部分类 ›</text>
      </view>
      <view class="produce-grid">
        <view v-for="item in upsellItems" :key="item.id" class="produce-card">
          <view @tap="openProduct(item.id)">
            <image class="produce-img" :src="item.image" mode="aspectFill" />
            <text class="produce-name">{{ item.title }}</text>
            <text class="sub-text">{{ item.subtitle }}</text>
          </view>
          <view class="flex-between produce-foot">
            <PricePair :price="item.price" :original-price="item.originalPrice" size="sm" />
            <view class="stepper-btn stepper-sm" @tap="changeItemQty(3, item.id, 1)">+</view>
          </view>
        </view>
      </view>
    </view>

    <view class="cart-spacer" />

    <!-- 悬浮结算条（位于超市底栏上方） -->
    <view v-if="cartItems.length > 0" class="cart-checkout-bar">
      <view class="flex-row select-all-wrap" @tap="toggleMarketSelectAll">
        <view class="tick-circle" :class="{ 'tick-circle-yes': isAllSelected }">
          <image
            v-if="isAllSelected"
            class="tick-icon"
            src="/static/icons/ic-check.svg"
            mode="aspectFit"
          />
        </view>
        <text class="select-all-txt">全选</text>
      </view>
      <view class="checkout-sum">
        <view class="flex-row sum-line">
          <text>合计 </text>
          <text class="price-text sum-price">{{ formatUsd(payable) }}</text>
        </view>
        <text class="sub-text sum-sub">
          {{ pickedUnits > 0 ? '含配送费 $2' : '请选择商品' }}
        </text>
      </view>
      <view
        class="btn-primary checkout-btn"
        :class="{ 'btn-primary-disabled': pickedUnits === 0 }"
        @tap="onBottomAction"
      >
        {{ editing ? `删除 (${pickedUnits})` : `去结算 (${pickedUnits})` }}
      </view>
    </view>

    <!-- 送达时间选择弹窗 -->
    <HalfSheet :visible="showSlotSheet" title="选择送达时间" @close="showSlotSheet = false">
      <view
        v-for="(s, idx) in slots"
        :key="s"
        class="flex-between slot-opt"
        @tap="appStore.marketSlotIndex = idx; showSlotSheet = false"
      >
        <text :class="{ 'slot-opt-on': appStore.marketSlotIndex === idx }">{{ s }}</text>
        <image
          v-if="appStore.marketSlotIndex === idx"
          class="slot-check"
          src="/static/icons/ic-check.svg"
          mode="aspectFit"
        />
      </view>
    </HalfSheet>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { appApi } from '../api'
import {
  appStore,
  changeItemQty,
  getBasketItemIds,
  getMarketPayable,
  getMarketPickedIds,
  getMarketPickedUnits,
  getMerchantBasket,
  getMerchantBasketCount,
  removeMarketPickedItems,
  toggleMarketItemCheck,
  toggleMarketSelectAll,
} from '../stores/app'
import type { CatalogItem } from '../types/domain'
import { formatUsd } from '../utils/system'
import HalfSheet from './HalfSheet.vue'
import PricePair from './PricePair.vue'

defineEmits<{
  (e: 'goMarketHome'): void
  (e: 'goMarketCategory'): void
}>()

const editing = ref(false)
const showSlotSheet = ref(false)
const addresses = appApi.getAddresses()
const slots = appApi.getMarketSlots()

const totalUnits = computed(() => getMerchantBasketCount(3))
const pickedUnits = computed(() => getMarketPickedUnits())
const payable = computed(() => getMarketPayable())

const cartItems = computed(() => {
  const bag = getMerchantBasket(3)
  return getBasketItemIds(3)
    .map((id) => {
      const item = appApi.getItemById(id)
      return item ? { item, qty: bag[id] } : null
    })
    .filter((x): x is { item: CatalogItem; qty: number } => Boolean(x))
})

const isAllSelected = computed(
  () => cartItems.value.length > 0 && getMarketPickedIds().length === cartItems.value.length,
)

const upsellItems = computed(() => {
  const bag = getMerchantBasket(3)
  return [22, 23, 25, 26, 29, 30, 31, 32, 33, 27, 24]
    .filter((id) => !bag[id])
    .slice(0, 4)
    .map((id) => appApi.getItemById(id))
    .filter((x): x is CatalogItem => Boolean(x))
})

function openProduct(id: number) {
  uni.navigateTo({ url: `/subpackages/market/product/index?id=${id}` })
}

function onBottomAction() {
  if (pickedUnits.value === 0) return
  if (editing.value) {
    uni.showModal({
      title: '移除已选商品？',
      content: '确认从超市购物车移除当前勾选的商品吗？',
      confirmText: '确认移除',
      success: (res) => {
        if (res.confirm) {
          removeMarketPickedItems()
          editing.value = false
        }
      },
    })
  } else {
    uni.navigateTo({ url: '/subpackages/market/checkout/index' })
  }
}
</script>

<style scoped>
.mcart-page {
  padding-bottom: 40rpx;
}

.mcart-head {
  padding: 20rpx 30rpx 8rpx;
}

.mcart-title-row {
  gap: 14rpx;
  align-items: baseline;
}

.mcart-title {
  font-size: 40rpx;
  font-weight: 700;
  color: #201E18;
}

.mcart-edit {
  font-size: 27rpx;
  color: #5B574D;
  font-weight: 600;
}

.mcart-addr {
  padding: 8rpx 30rpx 12rpx;
  gap: 10rpx;
}

.addr-ic {
  width: 30rpx;
  height: 30rpx;
}

.addr-txt {
  font-size: 27rpx;
  font-weight: 700;
  color: #201E18;
}

.mcart-card {
  padding: 26rpx;
}

.mcart-shop-head {
  margin-bottom: 12rpx;
}

.mcart-shop-title {
  gap: 10rpx;
}

.self-tag {
  background-color: #FFDC27;
  color: #241E08;
  font-size: 21rpx;
  font-weight: 700;
  padding: 3rpx 10rpx;
  border-radius: 8rpx;
}

.shop-bold {
  font-size: 29rpx;
  font-weight: 700;
}

.slot-link {
  font-size: 24rpx;
  color: #201E18;
  font-weight: 600;
}

.gline {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 18rpx;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #F0F1EE;
}

.gline-img {
  width: 140rpx;
  height: 140rpx;
  border-radius: 18rpx;
  flex-shrink: 0;
  background-color: #F3F2EC;
}

.gline-info {
  flex: 1;
  min-width: 0;
}

.gline-name {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
  color: #201E18;
}

.gline-spec {
  display: block;
  margin-top: 6rpx;
}

.gline-foot {
  margin-top: 14rpx;
}

.fee-row {
  padding-top: 18rpx;
  font-size: 26rpx;
}

.fee-val {
  font-weight: 600;
}

.empty-cart {
  text-align: center;
  padding: 46rpx 32rpx;
}

.empty-cart-title {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  margin-bottom: 24rpx;
}

.produce-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16rpx;
  padding: 0 27rpx;
}

.produce-card {
  background-color: #FFFFFF;
  border-radius: 24rpx;
  padding: 18rpx;
  border: 1rpx solid rgba(36, 29, 9, 0.05);
}

.produce-img {
  width: 100%;
  height: 240rpx;
  border-radius: 16rpx;
  background-color: #F3F2EC;
  margin-bottom: 10rpx;
}

.produce-name {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
  color: #201E18;
}

.produce-foot {
  margin-top: 12rpx;
}

.stepper-sm {
  width: 40rpx;
  height: 40rpx;
  font-size: 28rpx;
}

.cart-spacer {
  height: calc(220rpx + env(safe-area-inset-bottom));
}

.cart-checkout-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: calc(96rpx + env(safe-area-inset-bottom));
  z-index: 38;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 14rpx;
  background-color: #FFFFFF;
  border-top: 1rpx solid #EBEAE4;
  padding: 16rpx 28rpx;
}

.select-all-wrap {
  gap: 10rpx;
}

.select-all-txt {
  font-size: 26rpx;
  color: #201E18;
}

.checkout-sum {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.sum-line {
  font-size: 26rpx;
}

.sum-price {
  font-size: 36rpx;
}

.sum-sub {
  font-size: 21rpx;
}

.checkout-btn {
  padding: 20rpx 36rpx;
  font-size: 28rpx;
}

.slot-opt {
  padding: 24rpx 0;
  border-bottom: 1rpx solid #EFEEE7;
  font-size: 28rpx;
}

.slot-opt-on {
  font-weight: 700;
}

.slot-check {
  width: 34rpx;
  height: 34rpx;
}
</style>
