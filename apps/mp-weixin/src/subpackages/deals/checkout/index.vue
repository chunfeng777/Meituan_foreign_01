<template>
  <view v-if="deal && merchant" class="paper-bg">
    <NavHeader back-title="确认订单" bg-color="#FFDF28" :sticky="true" />

    <!-- 套餐与份数 -->
    <view class="card-box">
      <view class="summary-row">
        <image class="summary-img" :src="deal.image" mode="aspectFill" />
        <view class="summary-info">
          <text class="summary-title">{{ deal.title }}</text>
          <text class="sub-text">{{ merchant.name }} · {{ merchant.zoneName }}</text>
          <view class="summary-price-line">
            <PricePair :price="deal.price" :original-price="deal.originalPrice" />
            <text class="sub-text"> / 份</text>
          </view>
        </view>
      </view>

      <view class="flex-between qty-row">
        <text class="qty-label">购买数量</text>
        <view class="stepper">
          <view
            class="stepper-btn"
            :class="{ 'stepper-btn-disabled': copies <= 1 }"
            @tap="copies = Math.max(1, copies - 1)"
          >
            −
          </view>
          <text class="stepper-val">{{ copies }}</text>
          <view class="stepper-btn" @tap="copies += 1">+</view>
        </view>
      </view>

      <view class="voucher-strip">到店核销　·　购买后 30 天有效　·　未使用可退</view>
    </view>

    <!-- 费用明细 -->
    <view class="card-box">
      <text class="box-h3">费用明细</text>
      <view class="flex-between fee-line">
        <text>门店价合计</text>
        <text>{{ formatUsd(originalTotal) }}</text>
      </view>
      <view class="flex-between fee-line">
        <text>团购优惠</text>
        <text class="save-text">−{{ formatUsd(discountTotal) }}</text>
      </view>
      <view class="divider-line" />
      <view class="flex-between fee-line">
        <text class="qty-label">实付金额</text>
        <text class="price-text final-price">{{ formatUsd(payTotal) }}</text>
      </view>
    </view>

    <!-- 收券与支付 -->
    <view class="card-box">
      <view class="flex-between fee-line">
        <text class="qty-label">收券方式</text>
        <text>我的 › 我的团购券</text>
      </view>
      <view class="flex-between fee-line">
        <text class="qty-label">支付方式</text>
        <text>微信支付（模拟）</text>
      </view>
    </view>

    <!-- 须知 -->
    <view class="card-box">
      <view class="flex-between">
        <text class="box-h3">购买须知</text>
        <text class="sub-text" @tap="showRulesSheet = true">查看全部 〉</text>
      </view>
      <text class="sub-text rule-desc">
        仅限 {{ merchant.name }} 使用，购买后到店出示券码。每份生成一张演示券。
      </text>
    </view>

    <text class="demo-note">演示订单，不会发起真实支付</text>
    <view class="safe-dock-spacer" />

    <!-- 底部支付栏 -->
    <view class="deal-dock">
      <view class="dock-price-box">
        <text class="price-text dock-price">{{ formatUsd(payTotal) }}</text>
        <text class="sub-text">共 {{ copies }} 份 · 已省 {{ formatUsd(discountTotal) }}</text>
      </view>
      <view class="btn-primary dock-pay-btn" @tap="payNow">模拟支付</view>
    </view>

    <HalfSheet :visible="showRulesSheet" title="购买须知" @close="showRulesSheet = false">
      <view v-for="[k, v] in rules" :key="k" class="rule-row">
        <text class="rule-key">{{ k }}</text>
        <text class="rule-val">{{ v }}</text>
      </view>
      <view class="btn-primary btn-wide rule-ok" @tap="showRulesSheet = false">我知道了</view>
    </HalfSheet>
  </view>
</template>

<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'
import { appApi } from '../../../api'
import HalfSheet from '../../../components/HalfSheet.vue'
import NavHeader from '../../../components/NavHeader.vue'
import PricePair from '../../../components/PricePair.vue'
import { createDealOrder } from '../../../stores/app'
import { formatUsd } from '../../../utils/system'

const dealId = ref(14)
const copies = ref(1)
const showRulesSheet = ref(false)
const rules = appApi.getDealRules()

onLoad((query) => {
  if (query && query.id !== undefined) {
    dealId.value = Number(query.id) || 14
  }
})

const deal = computed(() => appApi.getItemById(dealId.value))
const merchant = computed(() => (deal.value ? appApi.getMerchantById(deal.value.merchantId) : undefined))

const payTotal = computed(() => (deal.value ? Number(deal.value.price) * copies.value : 0))
const originalTotal = computed(() =>
  deal.value ? (deal.value.originalPrice || Number(deal.value.price)) * copies.value : 0,
)
const discountTotal = computed(() => Math.max(0, originalTotal.value - payTotal.value))

function payNow() {
  if (!deal.value) return
  const order = createDealOrder(deal.value.id, copies.value)
  uni.showToast({ title: '模拟支付成功，已发券', icon: 'none' })
  setTimeout(() => {
    uni.redirectTo({ url: `/subpackages/orders/detail/index?number=${order.number}` })
  }, 260)
}
</script>

<style scoped>
.summary-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 22rpx;
  padding-bottom: 22rpx;
  border-bottom: 1rpx solid #EEEEEE;
  margin-bottom: 22rpx;
}

.summary-img {
  width: 156rpx;
  height: 156rpx;
  border-radius: 22rpx;
  flex-shrink: 0;
}

.summary-info {
  flex: 1;
}

.summary-title {
  display: block;
  font-size: 31rpx;
  font-weight: 700;
  margin-bottom: 6rpx;
}

.summary-price-line {
  margin-top: 10rpx;
  display: flex;
  flex-direction: row;
  align-items: baseline;
}

.qty-label {
  font-size: 28rpx;
  font-weight: 700;
}

.voucher-strip {
  margin-top: 22rpx;
  text-align: center;
  background-color: #FFF8DA;
  color: #9B4911;
  padding: 12rpx 16rpx;
  border-radius: 14rpx;
  font-size: 24rpx;
}

.box-h3 {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
  margin-bottom: 10rpx;
}

.fee-line {
  font-size: 27rpx;
  margin-top: 12rpx;
}

.save-text {
  color: #ED5819;
  font-weight: 700;
}

.final-price {
  font-size: 36rpx;
}

.rule-desc {
  display: block;
  margin-top: 8rpx;
  line-height: 1.5;
}

.demo-note {
  display: block;
  text-align: center;
  font-size: 23rpx;
  color: #898579;
  margin: 12rpx 0 24rpx;
}

.deal-dock {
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

.dock-price {
  display: block;
  font-size: 40rpx;
}

.dock-pay-btn {
  width: 310rpx;
  padding: 22rpx 0;
  font-size: 31rpx;
}

.rule-row {
  display: flex;
  flex-direction: row;
  gap: 20rpx;
  padding: 12rpx 0;
  font-size: 26rpx;
}

.rule-key {
  min-width: 120rpx;
  color: #898579;
}

.rule-val {
  flex: 1;
}

.rule-ok {
  margin-top: 22rpx;
}
</style>
