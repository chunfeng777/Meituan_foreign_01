<template>
  <view v-if="order" class="paper-bg">
    <NavHeader back-title="订单详情" bg-color="#FFDC27" :sticky="true" />

    <!-- 药房订单专属视图 -->
    <view v-if="order.kind === 4">
      <view class="rx-banner">
        <text class="rx-banner-status">{{ order.status }}</text>
        <text class="rx-banner-sub">药房配送 · {{ order.number }}</text>
      </view>
      <view class="card-box">
        <text class="box-h2">配送信息</text>
        <text class="info-main">{{ order.dest }}</text>
        <text class="sub-text">药房自送 · 约 {{ rxArrival }} 分钟</text>
      </view>
      <view class="card-box">
        <text class="box-h2">{{ order.shopName }}</text>
        <view v-for="(line, idx) in order.lines" :key="idx" class="flex-between fee-row">
          <text>{{ line.title }} × {{ line.qty }}</text>
          <text>{{ formatUsd(line.unitPrice * line.qty) }}</text>
        </view>
        <view class="divider-line" />
        <view class="flex-between fee-row">
          <text>配送费</text>
          <text>${{ order.deliveryFee }}</text>
        </view>
        <view class="flex-between fee-row">
          <text class="bold-txt">线下美元支付</text>
          <text class="price-text final-price">{{ formatUsd(order.amount) }}</text>
        </view>
      </view>
      <view class="card-box">
        <view class="btn-primary btn-wide" @tap="openTarget">进入店铺</view>
      </view>
    </view>

    <!-- 团购 / 美食外卖 / 超市便利订单视图 -->
    <view v-else>
      <view class="vt-top">
        <text class="vt-top-state">{{ order.status }}</text>
        <text class="vt-top-sub">
          {{ channels[order.kind] }} · {{ order.isCoupon ? '到店消费' : order.isPickup ? '到店自取' : '商家配送' }}
        </text>
      </view>

      <!-- 状态进度 / 团购凭证卡 -->
      <view class="vt-card vt-main">
        <view v-if="order.isCoupon">
          <view class="flex-between">
            <text class="bold-txt">到店凭证 · 共 {{ order.tickets?.length || 0 }} 张</text>
            <view class="btn-primary mini-btn" @tap="openTarget">查看团购券</view>
          </view>
          <text class="sub-text coupon-hint">
            待使用 {{ unusedTicketCount }} 张 · 请在有效期内到店出示券码
          </text>
        </view>
        <view v-else>
          <view class="o-steps">
            <view
              v-for="(s, idx) in stepLabels"
              :key="s"
              class="o-step"
              :class="{ 'o-step-done': idx <= currentStage }"
            >
              <view class="o-step-bar" />
              <text class="o-step-txt">{{ s }}</text>
            </view>
          </view>
          <view class="divider-line" />
          <text class="bold-txt dest-heading">
            {{ order.isPickup ? '取餐信息' : order.kind === 3 ? '超市配送信息' : '送餐信息' }}
          </text>
          <text class="info-main">{{ order.dest }}</text>
        </view>
      </view>

      <!-- 团购券列表卡片 -->
      <view v-if="order.isCoupon && order.tickets">
        <view
          v-for="t in order.tickets"
          :key="t.num"
          class="card-box ticket-mini"
          @tap="openTicket(t.num)"
        >
          <view class="flex-between">
            <text class="bold-txt">{{ t.dealTitle }}（第 {{ t.indexInOrder }} / {{ t.totalInOrder }} 张）</text>
            <text class="ticket-state">{{ ticketStateLabels[t.state] }}</text>
          </view>
          <view class="flex-between ticket-foot">
            <text class="sub-text">有效期至 {{ t.expiresAt }}</text>
            <view :class="t.state === 0 ? 'btn-primary mini-btn' : 'mini-btn-lite'">
              {{ t.state === 0 ? '出示券码' : '查看详情' }}
            </view>
          </view>
        </view>
      </view>

      <!-- 商家与商品明细 -->
      <view class="card-box">
        <view class="flex-between shop-head">
          <text class="box-h2">{{ order.shopName }}</text>
          <text class="sub-text" @tap="openTarget">
            {{ order.isCoupon ? '套餐详情 〉' : order.kind === 3 ? '再逛超市 〉' : '进入店铺 〉' }}
          </text>
        </view>

        <view v-for="(line, idx) in order.lines" :key="idx" class="o-line">
          <image class="o-line-img" :src="line.image" mode="aspectFill" />
          <view class="o-line-info">
            <text class="o-line-name">{{ line.title }}</text>
            <text class="sub-text">{{ line.specText ? line.specText + ' ' : '' }}× {{ line.qty }}</text>
          </view>
          <PricePair
            :price="line.unitPrice"
            :original-price="line.originalPrice"
            :count="line.qty"
            size="sm"
          />
        </view>

        <view class="divider-line" />

        <view v-if="!order.isCoupon">
          <view class="flex-between fee-row">
            <text>配送费</text>
            <text>{{ order.isPickup ? '免配送费' : `$${order.deliveryFee}` }}</text>
          </view>
          <view v-if="order.discount > 0" class="flex-between fee-row">
            <text>店铺满减</text>
            <text class="discount-num">−${{ order.discount }}</text>
          </view>
        </view>

        <view class="flex-between fee-row">
          <text class="bold-txt">{{ order.pay === 1 ? '线下应付' : '实付金额' }}</text>
          <text class="price-text final-price">{{ formatUsd(order.amount) }}</text>
        </view>
      </view>

      <!-- 订单信息 -->
      <view class="card-box">
        <text class="box-h2">订单信息</text>
        <view class="flex-between fee-row">
          <text class="sub-text">订单号</text>
          <text>{{ order.number }}</text>
        </view>
        <view class="flex-between fee-row">
          <text class="sub-text">下单时间</text>
          <text>{{ order.createdAt }}</text>
        </view>
        <view class="flex-between fee-row">
          <text class="sub-text">支付方式</text>
          <text>{{ order.pay === 1 ? '线下美元支付' : '微信支付（模拟）' }}</text>
        </view>
        <view v-if="order.memo" class="fee-row">
          <text class="sub-text">备注　{{ order.memo }}</text>
        </view>
        <view class="divider-line" />
        <view class="btn-plain btn-wide support-btn" @tap="openSupport">联系平台客服</view>
      </view>

      <text class="demo-note">模拟订单 · 无真实交易</text>
    </view>

    <view style="height: 60rpx" />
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
import { appStore, navigateToMarketHome } from '../../../stores/app'
import { formatUsd } from '../../../utils/system'

const orderNum = ref('')
const channels = ['全部', '团购', '美食外卖', '超市便利', '药房配送']
const ticketStateLabels = ['待使用', '已使用', '已过期']

onLoad((query) => {
  if (query && typeof query.number === 'string') {
    orderNum.value = query.number
  }
})

const order = computed(
  () => appStore.orders.find((o) => o.number === orderNum.value) || appStore.orders[0],
)

const rxArrival = computed(() => {
  if (!order.value || order.value.rxStoreId === undefined) return 30
  const s = appApi.getPharmacyStoresSync().find((x) => x.id === order.value?.rxStoreId)
  return s?.arrivalMinutes || 30
})

const unusedTicketCount = computed(
  () => order.value?.tickets?.filter((t) => t.state === 0).length || 0,
)

const stepLabels = computed(() => {
  if (!order.value) return []
  if (order.value.isPickup) return ['已下单', '商家备餐', '待自取', '已完成']
  return ['已下单', order.value.kind === 3 ? '商品分拣' : '商家备餐', '配送中', '已送达']
})

const currentStage = computed(() => {
  const st = order.value?.status || ''
  if (['已完成', '已送达'].includes(st)) return 3
  if (['配送中', '待自取'].includes(st)) return 2
  if (['商家备餐', '商品分拣'].includes(st)) return 1
  return 0
})

function openTicket(num: number) {
  uni.navigateTo({ url: `/subpackages/deals/ticket/index?num=${num}` })
}

function openTarget() {
  if (!order.value) return
  if (order.value.kind === 4 && order.value.rxStoreId !== undefined) {
    uni.navigateTo({ url: `/subpackages/service/pharmacy-detail/index?id=${order.value.rxStoreId}` })
    return
  }
  if (order.value.isCoupon && order.value.tickets && order.value.tickets.length > 0) {
    openTicket(order.value.tickets[0].num)
    return
  }
  if (order.value.kind === 3) {
    navigateToMarketHome()
    return
  }
  uni.navigateTo({ url: `/subpackages/food/merchant/index?id=${order.value.merchantId}` })
}

function openSupport() {
  appStore.supportFaqIndex = -1
  appStore.showSupportSheet = true
}
</script>

<style scoped>
.rx-banner {
  background: linear-gradient(#FFDC27, #FFED98);
  padding: 36rpx;
}

.rx-banner-status {
  display: block;
  font-size: 44rpx;
  font-weight: 700;
  color: #201E18;
}

.rx-banner-sub {
  display: block;
  margin-top: 10rpx;
  font-size: 26rpx;
  color: #544717;
}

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
}

.vt-top-sub {
  font-size: 25rpx;
  color: #544717;
}

.vt-card {
  background-color: #FFFFFF;
  margin: 0 27rpx 20rpx;
  border-radius: 30rpx;
  padding: 28rpx;
  box-shadow: 0 6rpx 20rpx rgba(56, 42, 8, 0.04);
}

.vt-main {
  margin-top: -92rpx;
}

.o-steps {
  display: flex;
  flex-direction: row;
  gap: 14rpx;
}

.o-step {
  flex: 1;
  text-align: center;
}

.o-step-bar {
  height: 10rpx;
  border-radius: 999rpx;
  background-color: #EEEEEE;
  margin-bottom: 12rpx;
}

.o-step-done .o-step-bar {
  background-color: #FFDC27;
}

.o-step-txt {
  font-size: 23rpx;
  color: #888888;
}

.o-step-done .o-step-txt {
  color: #201E18;
  font-weight: 700;
}

.dest-heading {
  display: block;
  margin-bottom: 8rpx;
}

.info-main {
  display: block;
  font-size: 28rpx;
  color: #201E18;
  margin-bottom: 6rpx;
}

.coupon-hint {
  display: block;
  margin-top: 12rpx;
}

.ticket-mini {
  padding: 24rpx 28rpx;
}

.ticket-state {
  font-size: 24rpx;
  color: #907032;
}

.ticket-foot {
  margin-top: 16rpx;
}

.mini-btn {
  padding: 10rpx 24rpx;
  font-size: 24rpx;
}

.mini-btn-lite {
  background-color: #F7F7F4;
  color: #201E18;
  font-weight: 700;
  border-radius: 999rpx;
  padding: 10rpx 24rpx;
  font-size: 24rpx;
}

.shop-head {
  margin-bottom: 12rpx;
}

.box-h2 {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  margin-bottom: 10rpx;
}

.o-line {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 18rpx;
  margin: 18rpx 0;
}

.o-line-img {
  width: 108rpx;
  height: 108rpx;
  border-radius: 16rpx;
  flex-shrink: 0;
}

.o-line-info {
  flex: 1;
  min-width: 0;
}

.o-line-name {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
}

.fee-row {
  font-size: 27rpx;
  margin-top: 12rpx;
}

.discount-num {
  color: #CF4714;
  font-weight: 700;
}

.bold-txt {
  font-size: 28rpx;
  font-weight: 700;
}

.final-price {
  font-size: 36rpx;
}

.support-btn {
  text-align: center;
}

.demo-note {
  display: block;
  text-align: center;
  font-size: 23rpx;
  color: #898579;
  margin-top: 16rpx;
}
</style>
