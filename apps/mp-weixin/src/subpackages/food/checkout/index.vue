<template>
  <view v-if="merchant" class="lemon-hero-bg checkout-page">
    <NavHeader back-title="确认订单" bg-color="#FFDF28" :sticky="true" />

    <!-- 配送 / 到店自取切换 -->
    <view class="fulfill-pill checkout-fulfill">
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

    <!-- 地址 / 自取门店 + 时间 -->
    <view class="card-box">
      <view @tap="onAddressTap">
        <text class="addr-main">
          {{ isPickup ? `${merchant.name} · ${merchant.zoneName}` : addresses[appStore.addressIndex] }} 〉
        </text>
        <text class="sub-text addr-sub">
          {{ isPickup ? `到店报取餐号 · ${merchant.distanceKm} km` : '体验用户　+252 ••• •• 018' }}
        </text>
      </view>
      <view class="divider-line" />
      <view class="flex-between opt-row" @tap="showTimeSheet = true">
        <text class="opt-bold">{{ isPickup ? '自取时间' : '送达时间' }}</text>
        <text class="opt-val">{{ timeOptions[whenIndex] }} 〉</text>
      </view>
    </view>

    <!-- 商品清单与费用 -->
    <view class="card-box">
      <view class="flex-between shop-row">
        <text class="shop-title">{{ merchant.name }}</text>
        <text class="sub-text" @tap="goBackModify">共 {{ cartCount }} 件 · 修改 〉</text>
      </view>

      <view v-for="line in lines" :key="line.item.id" class="meal-row">
        <image class="meal-thumb" :src="line.item.image" mode="aspectFill" />
        <view class="meal-info">
          <text class="meal-name">{{ line.item.title }}</text>
          <text class="meal-spec">{{ appStore.dishFlavors[line.item.id] || line.item.subtitle }}</text>
          <text class="meal-qty">× {{ line.qty }}</text>
        </view>
        <PricePair
          :price="line.item.price"
          :original-price="line.item.originalPrice"
          :count="line.qty"
          size="sm"
        />
      </view>

      <view class="discount-bar" @tap="claimOffer">
        <text>店铺券　{{ discountHint }}</text>
        <text class="discount-act">{{ hasOffer ? '已领取' : '领券 ›' }}</text>
      </view>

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
        <view class="flex-between receipt-total">
          <text>小计</text>
          <text class="price-text total-price">{{ formatUsd(payable) }}</text>
        </view>
      </view>
    </view>

    <!-- 餐具与备注 -->
    <view class="card-box">
      <view class="flex-between opt-row" @tap="showWareSheet = true">
        <text class="opt-bold">餐具份数</text>
        <text class="opt-val">{{ utensils[wareIndex] }} 〉</text>
      </view>
      <textarea
        v-model="memo"
        class="memo-input"
        maxlength="120"
        auto-height
        placeholder="订单备注，例如少辣、不放香菜"
      />
    </view>

    <!-- 付款方式 -->
    <view class="card-box">
      <text class="shop-title pay-title">付款方式</text>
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

    <text class="demo-tip">模拟订单，不会真实扣款或配送</text>
    <view class="safe-dock-spacer" />

    <!-- 底部支付栏 -->
    <view class="checkout-dock">
      <view class="dock-left">
        <view class="flex-row">
          <text class="dock-label">实付 </text>
          <text class="price-text dock-price">{{ formatUsd(payable) }}</text>
        </view>
        <text class="sub-text dock-sub">
          {{ discount > 0 ? '已优惠 $3 · ' : '' }}{{ payMethod === 1 ? '线下美元支付' : '微信支付' }}
        </text>
      </view>
      <view class="btn-primary dock-submit" @tap="submitOrder">
        {{ payMethod === 1 ? '模拟提交订单' : '模拟支付' }}
      </view>
    </view>

    <!-- 时间选择弹窗 -->
    <HalfSheet :visible="showTimeSheet" title="选择时间" @close="showTimeSheet = false">
      <view
        v-for="(t, idx) in timeOptions"
        :key="t"
        class="flex-between sheet-opt"
        @tap="whenIndex = idx; showTimeSheet = false"
      >
        <text :class="{ 'opt-bold': whenIndex === idx }">{{ t }}</text>
        <image
          v-if="whenIndex === idx"
          class="check-ic"
          src="/static/icons/ic-check.svg"
          mode="aspectFit"
        />
      </view>
    </HalfSheet>

    <!-- 餐具份数弹窗 -->
    <HalfSheet :visible="showWareSheet" title="餐具份数" @close="showWareSheet = false">
      <view
        v-for="(u, idx) in utensils"
        :key="u"
        class="flex-between sheet-opt"
        @tap="wareIndex = idx; showWareSheet = false"
      >
        <text :class="{ 'opt-bold': wareIndex === idx }">{{ u }}</text>
        <image
          v-if="wareIndex === idx"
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
import { onLoad } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'
import { appApi } from '../../../api'
import GlobalSheets from '../../../components/GlobalSheets.vue'
import HalfSheet from '../../../components/HalfSheet.vue'
import NavHeader from '../../../components/NavHeader.vue'
import PricePair from '../../../components/PricePair.vue'
import {
  appStore,
  createFoodOrder,
  getBasketItemIds,
  getFoodDiscount,
  getFoodPayable,
  getMerchantBasket,
  getMerchantBasketCount,
  getMerchantBasketSubtotal,
} from '../../../stores/app'
import type { CatalogItem, PaymentMethod } from '../../../types/domain'
import { formatUsd } from '../../../utils/system'

const merchantId = ref(0)
const whenIndex = ref(0)
const wareIndex = ref(0)
const memo = ref('')
const payMethod = ref<PaymentMethod>(0)
const showTimeSheet = ref(false)
const showWareSheet = ref(false)

const addresses = appApi.getAddresses()
const utensils = appApi.getFoodUtensils()

onLoad((query) => {
  if (query && query.merchantId !== undefined) {
    merchantId.value = Number(query.merchantId) || 0
  }
})

const merchant = computed(() => appApi.getMerchantById(merchantId.value))
const isPickup = computed(() => Boolean(appStore.pickupByMerchant[merchantId.value]))
const hasOffer = computed(() => Boolean(appStore.offerByMerchant[merchantId.value]))
const cartCount = computed(() => getMerchantBasketCount(merchantId.value))
const subtotal = computed(() => getMerchantBasketSubtotal(merchantId.value))
const discount = computed(() => getFoodDiscount(merchantId.value))
const payable = computed(() => getFoodPayable(merchantId.value))

const timeOptions = computed(() => [
  isPickup.value
    ? '约 15 分钟后自取'
    : `尽快送达 · 约 ${merchant.value?.arrivalMinutes || 28} 分钟`,
  '明天 11:30–12:00',
  '明天 12:00–12:30',
  '明天 18:00–18:30',
])

const lines = computed(() => {
  const bag = getMerchantBasket(merchantId.value)
  return getBasketItemIds(merchantId.value)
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

function onAddressTap() {
  if (isPickup.value && merchant.value) {
    uni.showModal({
      title: '取餐门店',
      content: `${merchant.value.name} · ${merchant.value.zoneName} · 门店前台取餐`,
      showCancel: false,
    })
  } else {
    appStore.showAddressSheet = true
  }
}

function claimOffer() {
  appStore.offerByMerchant[merchantId.value] = true
  uni.showToast({ title: '满 $15 自动抵扣 $3', icon: 'none' })
}

function goBackModify() {
  uni.navigateBack()
}

function submitOrder() {
  if (cartCount.value === 0) {
    uni.showToast({ title: '请先选择菜品', icon: 'none' })
    return
  }
  const order = createFoodOrder({
    merchantId: merchantId.value,
    whenText: timeOptions.value[whenIndex.value],
    utensilText: utensils[wareIndex.value],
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
.checkout-fulfill {
  margin: 12rpx 27rpx 0;
  display: flex;
  flex-direction: row;
  border-radius: 999rpx;
  background-color: #FFF9DB;
  border: 2rpx solid #FFFFFF;
}

.fulfill-opt {
  flex: 1;
  text-align: center;
  font-size: 28rpx;
  font-weight: 700;
  padding: 16rpx 0;
  border-radius: 999rpx;
  color: #201E18;
}

.fulfill-opt-on {
  background-color: #FFFFFF;
  box-shadow: 0 2rpx 10rpx rgba(84, 59, 18, 0.1);
}

.addr-main {
  display: block;
  font-size: 34rpx;
  font-weight: 700;
  color: #201E18;
}

.addr-sub {
  display: block;
  margin-top: 8rpx;
}

.opt-row {
  padding: 12rpx 0;
}

.opt-bold {
  font-size: 28rpx;
  font-weight: 700;
  color: #201E18;
}

.opt-val {
  font-size: 27rpx;
  color: #555555;
}

.shop-row {
  margin-bottom: 14rpx;
}

.shop-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #201E18;
}

.meal-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 18rpx;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #F0F0EC;
}

.meal-thumb {
  width: 100rpx;
  height: 100rpx;
  border-radius: 16rpx;
  flex-shrink: 0;
}

.meal-info {
  flex: 1;
  min-width: 0;
}

.meal-name {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
}

.meal-spec,
.meal-qty {
  display: block;
  font-size: 22rpx;
  color: #898579;
  margin-top: 4rpx;
}

.discount-bar {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  background-color: #FFF3E9;
  color: #CF4714;
  border-radius: 14rpx;
  padding: 14rpx 18rpx;
  font-size: 24rpx;
  margin: 16rpx 0;
}

.discount-act {
  font-weight: 700;
}

.receipt-box {
  padding-top: 6rpx;
}

.receipt-line {
  font-size: 26rpx;
  margin-top: 10rpx;
}

.discount-num {
  color: #CF4714;
  font-weight: 700;
}

.receipt-total {
  margin-top: 16rpx;
  padding-top: 14rpx;
  border-top: 2rpx dashed #DDDDDD;
  font-size: 28rpx;
  font-weight: 700;
}

.total-price {
  font-size: 34rpx;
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

.pay-title {
  display: block;
  margin-bottom: 12rpx;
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
  color: #201E18;
}

.demo-tip {
  display: block;
  text-align: center;
  font-size: 23rpx;
  color: #898579;
  margin: 10rpx 0 24rpx;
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
  color: #201E18;
}

.dock-price {
  font-size: 38rpx;
}

.dock-sub {
  display: block;
  font-size: 21rpx;
}

.dock-submit {
  padding: 22rpx 46rpx;
  font-size: 30rpx;
}

.sheet-opt {
  padding: 24rpx 0;
  border-bottom: 1rpx solid #EFEEE7;
  font-size: 28rpx;
}

.check-ic {
  width: 34rpx;
  height: 34rpx;
}
</style>
