<template>
  <view v-if="store" class="paper-bg">
    <NavHeader back-title="药房详情" bg-color="#FFDC27" :sticky="true" />

    <!-- 药房头卡 -->
    <view class="card-box">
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
      <text class="sub-text demo-warn">仅演示配送流程，商品不可实际购买。</text>
    </view>

    <!-- 本店商品 -->
    <view class="card-box">
      <text class="box-h2">本店商品</text>
      <view v-for="med in storeMeds" :key="med.id" class="rx-row">
        <view class="rx-pic">
          <text class="rx-cross" :style="{ color: med.themeColor }">✚</text>
          <text class="rx-badge" :style="{ backgroundColor: med.themeColor }">
            {{ med.badgeText }}
          </text>
        </view>
        <view class="rx-info">
          <text class="rx-name">{{ med.name }}</text>
          <text class="sub-text rx-spec">{{ med.spec }}</text>
          <view class="flex-between rx-foot">
            <PricePair :price="med.price" :original-price="med.originalPrice" />
            <view class="stepper">
              <view
                v-if="medQty(med.id) > 0"
                class="stepper-btn"
                @tap="changeRxQty(store.id, med.id, -1)"
              >
                −
              </view>
              <text v-if="medQty(med.id) > 0" class="stepper-val">{{ medQty(med.id) }}</text>
              <view class="stepper-btn" @tap="changeRxQty(store.id, med.id, 1)">+</view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="safe-dock-spacer" />

    <!-- 底部独立药房购物车栏 -->
    <view class="rx-dock">
      <view>
        <text class="rx-total">{{ formatUsd(totalPayable) }}</text>
        <text class="sub-text rx-sub">
          {{ subtotal > 0 ? `含配送费 $${store.deliveryFee}` : '本店购物车' }}
        </text>
      </view>
      <view
        class="btn-primary rx-go-btn"
        :class="{ 'btn-primary-disabled': subtotal === 0 }"
        @tap="goCheckout"
      >
        去结算
      </view>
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
import SymbolBadge from '../../../components/SymbolBadge.vue'
import { changeRxQty, getRxBag, getRxSubtotal } from '../../../stores/app'
import type { PharmacyMed } from '../../../types/domain'
import { formatUsd } from '../../../utils/system'

const storeId = ref(0)
const stores = appApi.getPharmacyStoresSync()
const allMeds = appApi.getPharmacyMedsSync()

onLoad((query) => {
  if (query && query.id !== undefined) {
    storeId.value = Number(query.id) || 0
  }
})

const store = computed(() => stores.find((s) => s.id === storeId.value))
const storeMeds = computed(() => {
  if (!store.value) return []
  return store.value.medIds
    .map((id) => allMeds.find((m) => m.id === id))
    .filter((x): x is PharmacyMed => Boolean(x))
})

const subtotal = computed(() => getRxSubtotal(storeId.value))
const totalPayable = computed(() =>
  subtotal.value > 0 && store.value ? subtotal.value + store.value.deliveryFee : 0,
)

function medQty(medId: number): number {
  return getRxBag(storeId.value)[medId] || 0
}

function goCheckout() {
  if (subtotal.value === 0) return
  uni.navigateTo({ url: `/subpackages/service/pharmacy-checkout/index?id=${storeId.value}` })
}
</script>

<style scoped>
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
  margin-bottom: 6rpx;
}

.hc-tags {
  display: flex;
  flex-direction: row;
  gap: 14rpx;
  margin: 20rpx 0 14rpx;
}

.hc-tag {
  background-color: #FFF3B4;
  color: #694600;
  font-size: 23rpx;
  padding: 8rpx 16rpx;
  border-radius: 14rpx;
}

.demo-warn {
  display: block;
}

.box-h2 {
  display: block;
  font-size: 33rpx;
  font-weight: 700;
  margin-bottom: 8rpx;
}

.rx-row {
  display: flex;
  flex-direction: row;
  gap: 22rpx;
  padding: 22rpx 0;
  border-bottom: 1rpx solid #EEEEEE;
}

.rx-row:last-child {
  border-bottom: none;
}

.rx-pic {
  width: 142rpx;
  height: 142rpx;
  border-radius: 22rpx;
  background: linear-gradient(145deg, #F8F9FA, #E9EDF1);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
}

.rx-cross {
  background-color: #FFFFFF;
  padding: 6rpx 16rpx;
  font-size: 30rpx;
  font-weight: 700;
  border-radius: 8rpx 8rpx 0 0;
}

.rx-badge {
  color: #FFFFFF;
  padding: 4rpx 12rpx;
  font-size: 19rpx;
  font-weight: 600;
  border-radius: 6rpx;
}

.rx-info {
  flex: 1;
  min-width: 0;
}

.rx-name {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
}

.rx-spec {
  display: block;
  margin: 6rpx 0 14rpx;
}

.rx-dock {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 36rpx;
  background-color: #FFFFFF;
  border-top: 1rpx solid #EBEAE4;
  padding: 16rpx 30rpx calc(18rpx + env(safe-area-inset-bottom));
}

.rx-total {
  display: block;
  font-size: 38rpx;
  font-weight: 700;
  color: #201E18;
}

.rx-sub {
  display: block;
}

.rx-go-btn {
  flex: 1;
  padding: 22rpx 0;
  font-size: 30rpx;
}
</style>
