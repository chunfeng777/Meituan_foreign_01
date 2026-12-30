<template>
  <view class="paper-bg">
    <NavHeader back-title="我的团购券" bg-color="#FFDF28" :sticky="true" />

    <!-- 状态 Tab -->
    <view class="vt-tabs">
      <view
        v-for="(label, idx) in stateLabels"
        :key="label"
        class="vt-tab"
        :class="{ 'vt-tab-on': activeState === idx }"
        @tap="activeState = idx as 0 | 1 | 2"
      >
        {{ label }} {{ countByState(idx as 0 | 1 | 2) }}
      </view>
    </view>

    <!-- 券列表 -->
    <view v-if="visibleTickets.length > 0" class="vt-list">
      <view
        v-for="t in visibleTickets"
        :key="t.num"
        class="vt-card"
        @tap="openTicket(t.num)"
      >
        <view class="flex-between vt-store">
          <text class="vt-store-name">{{ t.merchantName }} 〉</text>
          <text class="vt-state">{{ stateLabels[t.state] }}</text>
        </view>
        <view class="vt-info">
          <image class="vt-img" :src="t.image" mode="aspectFill" />
          <view class="vt-meta">
            <text class="vt-title">{{ t.dealTitle }}</text>
            <text class="sub-text vt-expire">
              {{ t.state === 2 ? `已于 ${t.expiresAt} 到期` : `有效期至 ${t.expiresAt}` }}
            </text>
            <view class="flex-row vt-price-row">
              <PricePair :price="t.price" :original-price="t.originalPrice" size="sm" />
              <text class="sub-text">　第 {{ t.indexInOrder }} / {{ t.totalInOrder }} 张</text>
            </view>
          </view>
        </view>
        <view class="vt-cut">
          <view class="notch-left" />
          <view class="notch-right" />
          <text class="sub-text">{{ t.zoneName }} · 到店核销</text>
          <view :class="t.state === 0 ? 'btn-primary vt-btn' : 'vt-btn-lite'">
            {{ t.state === 0 ? '出示券码' : '查看详情' }}
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-else class="empty-box">
      <text class="empty-box-title">暂无{{ stateLabels[activeState] }}的团购券</text>
      <view class="btn-pill" @tap="navigateToTab(1)">去逛团购</view>
    </view>

    <GlobalSheets />
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import GlobalSheets from '../../../components/GlobalSheets.vue'
import NavHeader from '../../../components/NavHeader.vue'
import PricePair from '../../../components/PricePair.vue'
import { getAllTickets, navigateToTab } from '../../../stores/app'
import type { CouponState } from '../../../types/domain'

const activeState = ref<CouponState>(0)
const stateLabels = ['待使用', '已使用', '已过期']

const allTickets = computed(() => getAllTickets())
const visibleTickets = computed(() =>
  allTickets.value.filter((t) => t.state === activeState.value),
)

function countByState(state: CouponState): number {
  return allTickets.value.filter((t) => t.state === state).length
}

function openTicket(num: number) {
  uni.navigateTo({ url: `/subpackages/deals/ticket/index?num=${num}` })
}
</script>

<style scoped>
.vt-tabs {
  display: flex;
  flex-direction: row;
  justify-content: space-around;
  background-color: #FFFFFF;
  border-bottom: 1rpx solid #EFECE5;
}

.vt-tab {
  padding: 24rpx 12rpx;
  font-size: 28rpx;
  color: #777777;
  border-bottom: 6rpx solid transparent;
}

.vt-tab-on {
  color: #201E18;
  font-weight: 700;
  border-bottom-color: #FFDC27;
}

.vt-list {
  padding: 16rpx 24rpx 40rpx;
}

.vt-card {
  background-color: #FFFFFF;
  border-radius: 30rpx;
  padding: 26rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 6rpx 20rpx rgba(56, 42, 8, 0.04);
  overflow: hidden;
}

.vt-store {
  padding-bottom: 18rpx;
}

.vt-store-name {
  font-size: 29rpx;
  font-weight: 700;
}

.vt-state {
  font-size: 24rpx;
  color: #907032;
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
  min-width: 0;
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
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin: 22rpx -26rpx 0;
  padding: 20rpx 26rpx 0;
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

.vt-btn {
  padding: 12rpx 28rpx;
  font-size: 25rpx;
}

.vt-btn-lite {
  background-color: #F7F7F4;
  color: #201E18;
  font-weight: 700;
  border-radius: 999rpx;
  padding: 12rpx 28rpx;
  font-size: 25rpx;
}
</style>
