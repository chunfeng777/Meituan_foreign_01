<template>
  <view class="lemon-hero-bg">
    <NavHeader back-title="确认订单" bg-color="#FFDF28" :sticky="true" />

    <!-- 地址与送达时间 -->
    <view class="card-box">
      <view @tap="appStore.showAddressSheet = true">
        <text class="sub-text">配送到家</text>
        <text class="addr-main">{{ addresses[appStore.addressIndex] }} 〉</text>
        <text class="sub-text">体验用户　+252 ••• •• 018</text>
      </view>
      <view class="divider-line" />
      <view class="flex-between opt-row" @tap="showSlotSheet = true">
        <text class="opt-bold">送达时间</text>
        <text class="opt-val">{{ slots[appStore.marketSlotIndex] }} 〉</text>
      </view>
    </view>

    <!-- 商品清单 -->
    <view class="card-box">
      <view class="flex-between shop-head">
        <view class="flex-row shop-title-row">
          <text class="self-tag">自营</text>
          <text class="opt-bold">华人超市</text>
        </view>
        <text class="sub-text" @tap="goBack">共 {{ pickedUnits }} 件 · 修改 〉</text>
      </view>

      <view v-for="entry in pickedEntries" :key="entry.item.id" class="gline">
        <image class="gline-img" :src="entry.item.image" mode="aspectFill" />
        <view class="gline-info">
          <text class="gline-name">{{ entry.item.title }}</text>
          <text class="sub-text">{{ entry.item.subtitle }}　× {{ entry.qty }}</text>
        </view>
        <PricePair
          :price="entry.item.price"
          :original-price="entry.item.originalPrice"
          :count="entry.qty"
          size="sm"
        />
      </view>

      <view class="cost-box">
        <view class="flex-between cost-line">
          <text>商品金额</text>
          <text>{{ formatUsd(subtotal) }}</text>
        </view>
        <view class="flex-between cost-line">
          <text>配送费</text>
          <text>$2</text>
        </view>
        <view class="flex-between cost-total">
          <text>合计</text>
          <text class="price-text total-price">{{ formatUsd(payable) }}</text>
        </view>
      </view>
    </view>

    <!-- 付款方式 -->
    <view class="card-box">
      <text class="opt-bold pay-head">付款方式</text>
      <view
        v-for="(label, idx) in ['微信支付', '线下支付（美元）']"
        :key="label"
        class="flex-between pay-row"
        @tap="payMethod = idx as 0 | 1"
      >
        <view class="flex-row pay-left">
          <view class="pay-icon" :class="{ 'pay-icon-usd': idx === 1 }">
            {{ idx === 0 ? '微' : '$' }}
          </view>
          <text class="pay-label">{{ label }}</text>
        </view>
        <view class="tick-circle" :class="{ 'tick-circle-yes': payMethod === idx }">
          <image
            v-if="payMethod === idx"
            class="tick-icon"
            src="/static/icons/ic-check.svg"
            mode="aspectFit"
          />
        </view>
      </view>
    </view>

    <!-- 订单备注 -->
    <view class="card-box">
      <text class="opt-bold">订单备注</text>
      <textarea
        v-model="memo"
        class="memo-input"
        maxlength="120"
        auto-height
        placeholder="选填，例如送达前请联系"
      />
      <text class="sub-text memo-hint">仅供原型体验，不会真实扣款或配送。</text>
    </view>

    <view class="safe-dock-spacer" />

    <!-- 底部支付栏 -->
    <view class="checkout-dock">
      <view>
        <view class="flex-row">
          <text class="dock-label">实付 </text>
          <text class="price-text dock-price">{{ formatUsd(payable) }}</text>
        </view>
        <text class="sub-text">共 {{ pickedUnits }} 件 · 含配送费</text>
      </view>
      <view class="btn-primary dock-submit" @tap="submitMarket">
        {{ payMethod === 1 ? '模拟提交订单' : '模拟支付' }}
      </view>
    </view>

    <HalfSheet :visible="showSlotSheet" title="选择送达时间" @close="showSlotSheet = false">
      <view
        v-for="(s, idx) in slots"
        :key="s"
        class="flex-between slot-opt"
        @tap="appStore.marketSlotIndex = idx; showSlotSheet = false"
      >
        <text :class="{ 'opt-bold': appStore.marketSlotIndex === idx }">{{ s }}</text>
        <image
          v-if="appStore.marketSlotIndex === idx"
          class="check-ic"
          src="/static/icons/ic-check.svg"
          mode="aspectFit"
        />
      </view>
    </HalfSheet>

    <GlobalSheets />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { appApi } from '../../../api'
import GlobalSheets from '../../../components/GlobalSheets.vue'
import HalfSheet from '../../../components/HalfSheet.vue'
import NavHeader from '../../../components/NavHeader.vue'
import PricePair from '../../../components/PricePair.vue'
import {
  appStore,
  createMarketOrder,
  getMarketPayable,
  getMarketPickedIds,
  getMarketPickedSubtotal,
  getMarketPickedUnits,
  getMerchantBasket,
} from '../../../stores/app'
import type { CatalogItem, PaymentMethod } from '../../../types/domain'
import { formatUsd } from '../../../utils/system'

const payMethod = ref<PaymentMethod>(0)
const memo = ref('')
const showSlotSheet = ref(false)
const addresses = appApi.getAddresses()
const slots = appApi.getMarketSlots()

const pickedUnits = computed(() => getMarketPickedUnits())
const subtotal = computed(() => getMarketPickedSubtotal())
const payable = computed(() => getMarketPayable())

const pickedEntries = computed(() => {
  const bag = getMerchantBasket(3)
  return getMarketPickedIds()
    .map((id) => {
      const item = appApi.getItemById(id)
      return item ? { item, qty: bag[id] } : null
    })
    .filter((x): x is { item: CatalogItem; qty: number } => Boolean(x))
})

function goBack() {
  uni.navigateBack()
}

function submitMarket() {
  if (pickedUnits.value === 0) {
    uni.showToast({ title: '请先选择商品', icon: 'none' })
    return
  }
  const order = createMarketOrder({
    memo: memo.value.trim(),
    pay: payMethod.value,
  })
  uni.showToast({ title: '模拟下单成功', icon: 'none' })
  setTimeout(() => {
    uni.redirectTo({ url: `/subpackages/orders/detail/index?number=${order.number}` })
  }, 260)
}
</script>

<style scoped>
.addr-main {
  display: block;
  font-size: 34rpx;
  font-weight: 700;
  color: #201E18;
  margin: 6rpx 0;
}

.opt-row {
  padding-top: 8rpx;
}

.opt-bold {
  font-size: 29rpx;
  font-weight: 700;
  color: #201E18;
}

.opt-val {
  font-size: 26rpx;
  color: #201E18;
  font-weight: 600;
}

.shop-head {
  margin-bottom: 12rpx;
}

.shop-title-row {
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

.gline {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 18rpx;
  padding: 18rpx 0;
  border-bottom: 1rpx solid #F0F1EE;
}

.gline-img {
  width: 104rpx;
  height: 104rpx;
  border-radius: 16rpx;
  flex-shrink: 0;
}

.gline-info {
  flex: 1;
  min-width: 0;
}

.gline-name {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
}

.cost-box {
  padding-top: 12rpx;
}

.cost-line {
  font-size: 26rpx;
  margin-top: 10rpx;
}

.cost-total {
  margin-top: 16rpx;
  padding-top: 14rpx;
  border-top: 2rpx dashed #DDDDDD;
  font-size: 28rpx;
  font-weight: 700;
}

.total-price {
  font-size: 34rpx;
}

.pay-head {
  display: block;
  margin-bottom: 10rpx;
}

.pay-row {
  padding: 18rpx 0;
  border-bottom: 1rpx solid #F3F2EC;
}

.pay-row:last-child {
  border-bottom: none;
}

.pay-left {
  gap: 16rpx;
}

.pay-icon {
  width: 48rpx;
  height: 48rpx;
  border-radius: 10rpx;
  background-color: #0AAF64;
  color: #FFFFFF;
  font-weight: 700;
  font-size: 26rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pay-icon-usd {
  background-color: #FB9138;
}

.pay-label {
  font-size: 28rpx;
}

.memo-input {
  width: 100%;
  background-color: #F8F7F1;
  border-radius: 16rpx;
  padding: 16rpx 20rpx;
  margin-top: 14rpx;
  font-size: 26rpx;
  min-height: 76rpx;
}

.memo-hint {
  display: block;
  margin-top: 12rpx;
}

.checkout-dock {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  background-color: #FFFFFF;
  border-top: 1rpx solid #EBEAE4;
  padding: 16rpx 28rpx calc(18rpx + env(safe-area-inset-bottom));
}

.dock-label {
  font-size: 27rpx;
}

.dock-price {
  font-size: 38rpx;
}

.dock-submit {
  padding: 22rpx 46rpx;
  font-size: 30rpx;
}

.slot-opt {
  padding: 24rpx 0;
  border-bottom: 1rpx solid #EFEEE7;
  font-size: 28rpx;
}

.check-ic {
  width: 34rpx;
  height: 34rpx;
}
</style>
