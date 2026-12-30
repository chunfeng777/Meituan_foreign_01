<template>
  <view v-if="ticket && merchant && deal" class="paper-bg">
    <NavHeader back-title="团购券详情" bg-color="#FFDC27" :sticky="true" />

    <!-- 状态顶栏 -->
    <view class="vt-top">
      <text class="vt-top-state">{{ stateLabels[ticket.state] }}</text>
      <text class="vt-top-sub">
        {{ ticket.state === 0 ? '到店后向店员出示二维码' : '此券不可再次使用' }}
      </text>
    </view>

    <!-- 券主卡 + 二维码 -->
    <view class="vt-card vt-main">
      <view class="vt-info" @tap="openDealDetail">
        <image class="vt-img" :src="ticket.image" mode="aspectFill" />
        <view class="vt-meta">
          <text class="vt-title">{{ ticket.dealTitle }}</text>
          <text class="sub-text vt-expire">
            {{ ticket.state === 2 ? `已于 ${ticket.expiresAt} 到期` : `有效期至 ${ticket.expiresAt}` }}
          </text>
          <view class="flex-row">
            <PricePair :price="ticket.price" :original-price="ticket.originalPrice" size="sm" />
            <text class="sub-text">　第 {{ ticket.indexInOrder }} / {{ ticket.totalInOrder }} 张</text>
          </view>
        </view>
      </view>

      <view class="vt-cut">
        <view class="notch-left" />
        <view class="notch-right" />
        <view v-if="ticket.state === 0" class="qr-center" @tap="showZoom = true">
          <QrCodeBox :text="`DEMO-ONLY-${ticket.num}`" :size="330" :padding="18" />
          <text class="qr-code-num">{{ formatVoucherCode(ticket.num) }}</text>
          <text class="sub-text">点击放大 · 仅供演示</text>
        </view>
        <view v-else class="used-center">
          <text class="used-title">{{ stateLabels[ticket.state] }}</text>
          <text class="sub-text">{{ ticket.usedAt || '核销码已失效' }}</text>
        </view>
      </view>
    </view>

    <!-- 适用门店 -->
    <view class="card-box flex-between" @tap="openMerchant">
      <view>
        <text class="store-name">{{ merchant.name }}</text>
        <text class="sub-text">{{ merchant.zoneName }} · 距您 {{ merchant.distanceKm }} km</text>
      </view>
      <text class="enter-text">进店 〉</text>
    </view>

    <!-- 套餐内容与使用须知 -->
    <view class="card-box">
      <text class="box-h2">套餐内容</text>
      <text class="desc-text">{{ deal.description }}</text>
      <view class="divider-line" />
      <text class="box-h2">使用须知</text>
      <view v-for="[k, v] in rules" :key="k" class="rule-row">
        <text class="rule-key">{{ k }}</text>
        <text class="rule-val">{{ v }}</text>
      </view>
    </view>

    <!-- 订单详情入口 -->
    <view class="card-box flex-between" @tap="openOrderDetail">
      <text class="order-link">查看订单详情</text>
      <text class="sub-text">〉</text>
    </view>

    <view style="height: 60rpx" />

    <!-- 放大二维码 + 模拟商家核销弹窗 -->
    <HalfSheet :visible="showZoom" title="到店核销 · 演示券" @close="showZoom = false">
      <view class="zoom-wrap">
        <QrCodeBox :text="`DEMO-ONLY-${ticket.num}`" :size="480" :padding="24" />
        <text class="qr-code-num zoom-num">{{ formatVoucherCode(ticket.num) }}</text>
        <view class="btn-primary btn-wide zoom-verify-btn" @tap="doVerifyDemo">
          模拟商家核销
        </view>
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
import QrCodeBox from '../../../components/QrCodeBox.vue'
import { findTicketByNum, verifyTicketDemo } from '../../../stores/app'
import { formatVoucherCode } from '../../../utils/system'

const ticketNum = ref(0)
const showZoom = ref(false)
const stateLabels = ['待使用', '已使用', '已过期']
const rules = appApi.getDealRules()

onLoad((query) => {
  if (query && query.num !== undefined) {
    ticketNum.value = Number(query.num) || 0
  }
})

const ticket = computed(() => findTicketByNum(ticketNum.value))
const deal = computed(() => (ticket.value ? appApi.getItemById(ticket.value.dealId) : undefined))
const merchant = computed(() =>
  ticket.value ? appApi.getMerchantById(ticket.value.merchantId) : undefined,
)

function doVerifyDemo() {
  if (!ticket.value) return
  if (verifyTicketDemo(ticket.value.num)) {
    showZoom.value = false
    uni.showToast({ title: '模拟核销成功', icon: 'none' })
  }
}

function openDealDetail() {
  if (ticket.value) {
    uni.navigateTo({ url: `/subpackages/deals/detail/index?id=${ticket.value.dealId}` })
  }
}

function openMerchant() {
  if (ticket.value) {
    uni.navigateTo({ url: `/subpackages/deals/merchant/index?id=${ticket.value.merchantId}` })
  }
}

function openOrderDetail() {
  if (ticket.value) {
    uni.navigateTo({ url: `/subpackages/orders/detail/index?number=${ticket.value.orderNumber}` })
  }
}
</script>

<style scoped>
.vt-top {
  background: linear-gradient(#FFDC27, #FFE876);
  padding: 28rpx 36rpx 120rpx;
  display: flex;
  flex-direction: row;
  align-items: baseline;
  gap: 16rpx;
}

.vt-top-state {
  font-size: 42rpx;
  font-weight: 700;
  color: #201E18;
}

.vt-top-sub {
  font-size: 25rpx;
  color: #544717;
}

.vt-card {
  background-color: #FFFFFF;
  margin: 0 27rpx 20rpx;
  border-radius: 30rpx;
  padding: 26rpx;
  box-shadow: 0 6rpx 20rpx rgba(56, 42, 8, 0.04);
  overflow: hidden;
}

.vt-main {
  margin-top: -92rpx;
}

.vt-info {
  display: flex;
  flex-direction: row;
  gap: 20rpx;
}

.vt-img {
  width: 148rpx;
  height: 148rpx;
  border-radius: 20rpx;
  flex-shrink: 0;
}

.vt-meta {
  flex: 1;
}

.vt-title {
  display: block;
  font-size: 31rpx;
  font-weight: 700;
}

.vt-expire {
  display: block;
  margin: 10rpx 0;
}

.vt-cut {
  position: relative;
  margin: 24rpx -26rpx 0;
  padding: 28rpx 26rpx 8rpx;
  border-top: 2rpx dashed #DEDBD4;
}

.notch-left,
.notch-right {
  position: absolute;
  top: -12rpx;
  width: 24rpx;
  height: 24rpx;
  border-radius: 50%;
  background-color: #F7F7F4;
}

.notch-left {
  left: -12rpx;
}

.notch-right {
  right: -12rpx;
}

.qr-center,
.used-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.qr-code-num {
  display: block;
  margin: 16rpx 0 8rpx;
  font-size: 38rpx;
  font-weight: 700;
  letter-spacing: 3rpx;
  color: #201E18;
}

.used-title {
  font-size: 36rpx;
  font-weight: 700;
  margin: 20rpx 0 8rpx;
}

.store-name {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
  margin-bottom: 6rpx;
}

.enter-text {
  font-size: 27rpx;
  font-weight: 700;
}

.box-h2 {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  margin-bottom: 12rpx;
}

.desc-text {
  font-size: 27rpx;
  line-height: 1.6;
}

.rule-row {
  display: flex;
  flex-direction: row;
  gap: 20rpx;
  padding: 10rpx 0;
  font-size: 26rpx;
}

.rule-key {
  min-width: 120rpx;
  color: #898579;
}

.rule-val {
  flex: 1;
}

.order-link {
  font-size: 28rpx;
  font-weight: 600;
}

.zoom-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12rpx 0;
}

.zoom-num {
  margin-top: 22rpx;
}

.zoom-verify-btn {
  margin-top: 28rpx;
}
</style>
