<template>
  <view v-if="store" class="paper-bg">
    <NavHeader back-title="确认订单" bg-color="#FFDC27" :sticky="true" />

    <!-- 配送信息 -->
    <view class="card-box">
      <text class="box-h2">配送信息</text>
      <text class="dest-addr">{{ addresses[appStore.addressIndex] }}</text>
      <text class="sub-text">药房自送 · 约 {{ store.arrivalMinutes }} 分钟</text>
    </view>

    <!-- 药房商品明细 -->
    <view class="card-box">
      <text class="box-h2">{{ store.name }}</text>
      <view v-for="line in detailLines" :key="line.med.id" class="flex-between bill-line">
        <text>{{ line.med.name }} × {{ line.qty }}</text>
        <text>{{ formatUsd(line.med.price * line.qty) }}</text>
      </view>
      <view class="divider-line" />
      <view class="flex-between bill-line">
        <text>配送费</text>
        <text>${{ store.deliveryFee }}</text>
      </view>
      <view class="flex-between bill-line">
        <text class="pay-label">线下美元支付</text>
        <text class="price-text total-price">{{ formatUsd(totalPayable) }}</text>
      </view>
    </view>

    <!-- 切换地址 -->
    <view class="card-box flex-between" @tap="switchAddress">
      <text class="switch-txt">切换演示地址</text>
      <text class="sub-text">〉</text>
    </view>

    <text class="demo-note">演示订单 · 不实际发货或收款</text>
    <view class="safe-dock-spacer" />

    <!-- 底部栏 -->
    <view class="rx-dock">
      <view>
        <text class="rx-total">{{ formatUsd(totalPayable) }}</text>
        <text class="sub-text">含配送费 ${{ store.deliveryFee }}</text>
      </view>
      <view class="btn-primary rx-go-btn" @tap="submitOrder">模拟提交订单</view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'
import { appApi } from '../../../api'
import NavHeader from '../../../components/NavHeader.vue'
import { appStore, createPharmacyOrder, getRxLines, getRxSubtotal } from '../../../stores/app'
import type { PharmacyMed } from '../../../types/domain'
import { formatUsd } from '../../../utils/system'

const storeId = ref(0)
const stores = appApi.getPharmacyStoresSync()
const allMeds = appApi.getPharmacyMedsSync()
const addresses = appApi.getAddresses()

onLoad((query) => {
  if (query && query.id !== undefined) {
    storeId.value = Number(query.id) || 0
  }
})

const store = computed(() => stores.find((s) => s.id === storeId.value))
const subtotal = computed(() => getRxSubtotal(storeId.value))
const totalPayable = computed(() =>
  store.value ? subtotal.value + store.value.deliveryFee : 0,
)

const detailLines = computed(() =>
  getRxLines(storeId.value)
    .map((l) => {
      const med = allMeds.find((m) => m.id === l.medId)
      return med ? { med, qty: l.qty } : null
    })
    .filter((x): x is { med: PharmacyMed; qty: number } => Boolean(x)),
)

function switchAddress() {
  appStore.addressIndex = (appStore.addressIndex + 1) % addresses.length
  uni.showToast({ title: '已切换演示地址', icon: 'none' })
}

function submitOrder() {
  if (subtotal.value === 0) {
    uni.showToast({ title: '请先选择药品', icon: 'none' })
    return
  }
  const order = createPharmacyOrder(storeId.value)
  uni.showToast({ title: '模拟提交成功', icon: 'none' })
  setTimeout(() => {
    uni.redirectTo({ url: `/subpackages/orders/detail/index?number=${order.number}` })
  }, 260)
}
</script>

<style scoped>
.box-h2 {
  display: block;
  font-size: 33rpx;
  font-weight: 700;
  margin-bottom: 14rpx;
}

.dest-addr {
  display: block;
  font-size: 29rpx;
  font-weight: 600;
  margin-bottom: 8rpx;
}

.bill-line {
  font-size: 27rpx;
  margin-top: 12rpx;
}

.pay-label {
  font-weight: 700;
}

.total-price {
  font-size: 36rpx;
}

.switch-txt {
  font-size: 28rpx;
  font-weight: 600;
}

.demo-note {
  display: block;
  text-align: center;
  font-size: 23rpx;
  color: #898579;
  margin: 12rpx 0 24rpx;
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
}

.rx-go-btn {
  flex: 1;
  padding: 22rpx 0;
  font-size: 30rpx;
}
</style>
