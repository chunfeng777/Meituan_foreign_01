<template>
  <view v-if="deal && merchant" class="paper-bg">
    <!-- 顶部锚点导航：团购 / 套餐 / 须知 -->
    <NavHeader bg-color="#FFFFFF" :sticky="true" :show-help="false">
      <template #center>
        <view class="deal-tabs">
          <view
            v-for="(label, idx) in ['团购', '套餐', '须知']"
            :key="label"
            class="deal-tab"
            :class="{ 'deal-tab-on': activeAnchor === idx }"
            @tap="jumpTo(idx)"
          >
            {{ label }}
          </view>
        </view>
      </template>
    </NavHeader>

    <!-- 封面大图 -->
    <view id="deal-0" class="deal-hero" @tap="previewHero">
      <image class="deal-hero-img" :src="deal.image" mode="aspectFill" />
      <text class="deal-hero-badge">到店团购</text>
    </view>

    <!-- 价格与标题卡片 -->
    <view class="deal-intro">
      <view class="flex-between">
        <PricePair :price="deal.price" :original-price="deal.originalPrice" size="lg" />
        <text class="save-badge">立省 ${{ saveAmount }}</text>
      </view>
      <text class="deal-title">{{ deal.title }}</text>
      <text class="deal-terms" @tap="showRulesSheet = true">
        ✓ 未使用可退　 ✓ 购买后 30 天有效　 〉
      </text>
    </view>

    <!-- 适用门店 -->
    <view class="card-box flex-between" @tap="openMerchant">
      <view>
        <view class="flex-row store-title-row">
          <text class="store-name">{{ merchant.name }}</text>
          <text class="store-rating">★ {{ merchant.rating }} 分</text>
        </view>
        <text class="sub-text">{{ merchant.zoneName }} · 距您 {{ merchant.distanceKm }} km</text>
      </view>
      <text class="enter-pill">进店 〉</text>
    </view>

    <!-- 套餐详情 -->
    <view id="deal-1" class="card-box">
      <view class="flex-between box-head">
        <text class="box-h2">套餐详情</text>
        <text class="sub-text">{{ deal.subtitle }}</text>
      </view>
      <view v-for="(course, idx) in courses" :key="idx" class="course-row">
        <image v-if="course.image" class="course-img" :src="course.image" mode="aspectFill" />
        <text class="course-name">{{ course.name }}</text>
        <text class="course-qty">{{ course.qty }}</text>
      </view>
    </view>

    <!-- 购买须知 -->
    <view id="deal-2" class="card-box">
      <text class="box-h2">购买须知</text>
      <view v-for="[k, v] in rules" :key="k" class="rule-row">
        <text class="rule-key">{{ k }}</text>
        <text class="rule-val">{{ v }}</text>
      </view>
    </view>

    <!-- 更多团购 -->
    <view class="section-bar">
      <text class="section-title">更多团购</text>
    </view>
    <view class="duo-row">
      <view
        v-for="other in moreDeals"
        :key="other.id"
        class="feature-card"
        @tap="openOtherDeal(other.id)"
      >
        <view class="feature-lead">
          <text class="feature-lead-title">{{ other.merchantName }}</text>
          <text class="feature-badge">到店</text>
          <text class="feature-arrow">›</text>
        </view>
        <image class="feature-img" :src="other.image" mode="aspectFill" />
        <text class="feature-caption">{{ other.title }}</text>
        <PricePair :price="other.price" :original-price="other.originalPrice" size="sm" />
      </view>
    </view>

    <view class="safe-dock-spacer" />

    <!-- 底部栏 -->
    <view class="deal-dock">
      <view class="dock-help" @tap="openSupport">
        <image class="dock-ic" src="/static/icons/ic-headset.svg" mode="aspectFit" />
        <text class="dock-ic-txt">客服</text>
      </view>
      <view class="dock-price-box">
        <text class="price-text dock-price">{{ formatUsd(Number(deal.price)) }}</text>
        <text class="sub-text">已省 ${{ saveAmount }}</text>
      </view>
      <view class="btn-primary dock-buy-btn" @tap="startBuy">立即购买</view>
    </view>

    <HalfSheet :visible="showRulesSheet" title="购买须知" @close="showRulesSheet = false">
      <view v-for="[k, v] in rules" :key="k" class="rule-row">
        <text class="rule-key">{{ k }}</text>
        <text class="rule-val">{{ v }}</text>
      </view>
      <view class="btn-primary btn-wide rule-ok-btn" @tap="showRulesSheet = false">我知道了</view>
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
import { appStore } from '../../../stores/app'
import { formatUsd } from '../../../utils/system'

const dealId = ref(14)
const activeAnchor = ref(0)
const showRulesSheet = ref(false)
const rules = appApi.getDealRules()

onLoad((query) => {
  if (query && query.id !== undefined) {
    dealId.value = Number(query.id) || 14
  }
})

const deal = computed(() => appApi.getItemById(dealId.value))
const merchant = computed(() => (deal.value ? appApi.getMerchantById(deal.value.merchantId) : undefined))
const courses = computed(() => appApi.getDealCourses(dealId.value))
const saveAmount = computed(() => {
  if (!deal.value || !deal.value.originalPrice) return 0
  return Math.max(0, deal.value.originalPrice - Number(deal.value.price))
})

const moreDeals = computed(() =>
  appApi
    .getCatalogSync()
    .filter((x) => x.isDeal && x.id !== dealId.value)
    .slice(0, 2),
)

function jumpTo(idx: number) {
  activeAnchor.value = idx
  uni.pageScrollTo({ selector: `#deal-${idx}`, duration: 240 })
}

function previewHero() {
  if (deal.value) uni.previewImage({ urls: [deal.value.image] })
}

function openMerchant() {
  if (merchant.value) {
    uni.navigateTo({ url: `/subpackages/deals/merchant/index?id=${merchant.value.id}` })
  }
}

function openOtherDeal(id: number) {
  uni.navigateTo({ url: `/subpackages/deals/detail/index?id=${id}` })
}

function openSupport() {
  appStore.supportFaqIndex = -1
  appStore.showSupportSheet = true
}

function startBuy() {
  uni.navigateTo({ url: `/subpackages/deals/checkout/index?id=${dealId.value}` })
}
</script>

<style scoped>
.deal-tabs {
  display: flex;
  flex-direction: row;
  gap: 36rpx;
}

.deal-tab {
  font-size: 29rpx;
  color: #5B574D;
  padding: 12rpx 0;
  border-bottom: 5rpx solid transparent;
}

.deal-tab-on {
  color: #201E18;
  font-weight: 700;
  border-bottom-color: #27210B;
}

.deal-hero {
  position: relative;
  width: 100%;
}

.deal-hero-img {
  width: 100%;
  height: 480rpx;
  display: block;
}

.deal-hero-badge {
  position: absolute;
  top: 22rpx;
  left: 22rpx;
  background-color: rgba(35, 28, 21, 0.68);
  color: #FFFFFF;
  font-size: 24rpx;
  padding: 8rpx 22rpx;
  border-radius: 999rpx;
}

.deal-intro {
  position: relative;
  margin-top: -28rpx;
  border-radius: 36rpx 36rpx 0 0;
  padding: 30rpx;
  background: linear-gradient(#FFF6CE, #FFFFFF 72%);
}

.save-badge {
  background-color: #FFEBAC;
  color: #9B4911;
  font-size: 24rpx;
  font-weight: 700;
  padding: 8rpx 16rpx;
  border-radius: 14rpx;
}

.deal-title {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
  color: #201E18;
  margin: 14rpx 0 12rpx;
}

.deal-terms {
  display: block;
  font-size: 25rpx;
  color: #80500A;
}

.store-title-row {
  gap: 14rpx;
  margin-bottom: 6rpx;
}

.store-name {
  font-size: 30rpx;
  font-weight: 700;
}

.store-rating {
  font-size: 25rpx;
  color: #ED5819;
  font-weight: 700;
}

.enter-pill {
  background-color: #FFDE27;
  color: #201E18;
  font-size: 25rpx;
  font-weight: 700;
  padding: 8rpx 20rpx;
  border-radius: 999rpx;
}

.box-head {
  margin-bottom: 14rpx;
}

.box-h2 {
  display: block;
  font-size: 33rpx;
  font-weight: 700;
  margin-bottom: 10rpx;
}

.course-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20rpx;
  padding: 16rpx 0;
  border-top: 1rpx solid #EEEEEE;
}

.course-img {
  width: 112rpx;
  height: 86rpx;
  border-radius: 14rpx;
  flex-shrink: 0;
}

.course-name {
  flex: 1;
  font-size: 28rpx;
  color: #201E18;
}

.course-qty {
  font-size: 26rpx;
  color: #69665F;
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
  color: #201E18;
}

.rule-ok-btn {
  margin-top: 24rpx;
}

.duo-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18rpx;
  padding: 0 27rpx;
}

.feature-card {
  background-color: #FFFFFF;
  border-radius: 34rpx;
  padding: 18rpx;
}

.feature-lead {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8rpx;
  margin-bottom: 12rpx;
}

.feature-lead-title {
  font-size: 27rpx;
  font-weight: 700;
}

.feature-badge {
  background-color: #FF6932;
  color: #FFFFFF;
  font-size: 19rpx;
  padding: 2rpx 10rpx;
  border-radius: 10rpx;
}

.feature-arrow {
  margin-left: auto;
  color: #998E77;
  font-size: 30rpx;
}

.feature-img {
  width: 100%;
  height: 180rpx;
  border-radius: 18rpx;
}

.feature-caption {
  display: block;
  font-size: 26rpx;
  font-weight: 700;
  margin: 12rpx 0 6rpx;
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
  gap: 22rpx;
  background-color: #FFFFFF;
  border-top: 1rpx solid #EBEAE4;
  padding: 14rpx 28rpx calc(16rpx + env(safe-area-inset-bottom));
}

.dock-help {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-right: 22rpx;
  border-right: 1rpx solid #EEEEEE;
}

.dock-ic {
  width: 40rpx;
  height: 40rpx;
}

.dock-ic-txt {
  font-size: 21rpx;
}

.dock-price-box {
  flex: 1;
}

.dock-price {
  display: block;
  font-size: 40rpx;
}

.dock-buy-btn {
  width: 310rpx;
  padding: 22rpx 0;
  font-size: 31rpx;
}
</style>
