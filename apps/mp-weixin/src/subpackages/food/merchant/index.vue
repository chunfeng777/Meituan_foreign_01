<template>
  <view v-if="merchant" class="shop-page">
    <!-- 白色顶部导航（返回 / 店内搜索 / 分享 / 收藏） -->
    <NavHeader bg-color="#FFFFFF" :sticky="true" :show-help="false">
      <template #right>
        <view class="shop-nav-btn" @tap="toggleSearch">
          <image class="shop-nav-ic" src="/static/icons/ic-search.svg" mode="aspectFit" />
        </view>
        <view class="shop-nav-btn" @tap="showShare">
          <image class="shop-nav-ic" src="/static/icons/ic-share.svg" mode="aspectFit" />
        </view>
        <view class="shop-nav-btn" @tap="toggleFav">
          <text class="shop-star">{{ isSaved ? '★' : '☆' }}</text>
        </view>
      </template>
    </NavHeader>

    <!-- 店铺头部卡片 -->
    <view class="shop-top">
      <view class="shop-identity">
        <image class="shop-logo" :src="merchant.coverImage" mode="aspectFill" />
        <view class="shop-id-meta">
          <text class="shop-name">{{ merchant.name }}</text>
          <view class="shop-metrics">
            <view class="metric-col">
              <text class="metric-label">评分</text>
              <text class="metric-val">{{ merchant.rating }} 分</text>
            </view>
            <view class="metric-divider" />
            <view class="metric-col">
              <text class="metric-label">{{ isPickup ? '到店自取' : '商家配送' }}</text>
              <text class="metric-val">
                {{ isPickup ? '约 15 分钟可取' : `约 ${merchant.arrivalMinutes} 分钟送达` }}
              </text>
            </view>
          </view>
        </view>
      </view>

      <!-- 配送 / 自取切换 -->
      <view class="fulfill-pill">
        <view
          class="fulfill-opt"
          :class="{ 'fulfill-opt-on': !isPickup }"
          @tap="appStore.pickupByMerchant[merchantId] = false"
        >
          配送
        </view>
        <view
          class="fulfill-opt"
          :class="{ 'fulfill-opt-on': isPickup }"
          @tap="appStore.pickupByMerchant[merchantId] = true"
        >
          自取 · {{ merchant.distanceKm }} km
        </view>
      </view>

      <view class="flex-between">
        <view class="ticket-btn" @tap="claimOffer">
          满 $15 减 $3　┊　{{ hasOffer ? '已领取' : '领券' }}
        </view>
        <text class="fees-btn" @tap="showFeeInfo">费用说明 ⓘ</text>
      </view>
    </view>

    <!-- 点餐 / 评价 / 商家 Tab -->
    <view class="shop-panels">
      <view
        v-for="(label, idx) in ['点餐', '评价 2', '商家']"
        :key="label"
        class="panel-tab"
        :class="{ 'panel-tab-on': activePanel === idx }"
        @tap="activePanel = idx"
      >
        {{ label }}
      </view>
    </view>

    <!-- 面板 0：点餐 -->
    <view v-if="activePanel === 0">
      <view v-if="searchOpen" class="inside-search-wrap">
        <view class="search-bar">
          <image class="search-bar-icon" src="/static/icons/ic-search-muted.svg" mode="aspectFit" />
          <input
            v-model="needle"
            class="search-bar-input"
            type="text"
            placeholder="搜索店内商品"
            :focus="searchOpen"
          />
          <view v-if="needle" class="search-bar-clear" @tap="needle = ''">×</view>
        </view>
      </view>

      <view class="split-body">
        <!-- 左侧分类栏 -->
        <view class="left-rail">
          <view
            v-for="cat in visibleSections"
            :key="cat.idx"
            class="rail-item"
            :class="{ 'rail-item-on': sectionIdx === cat.idx }"
            @tap="sectionIdx = cat.idx"
          >
            {{ cat.label }}
          </view>
        </view>

        <!-- 右侧菜品列表 -->
        <view class="dish-list">
          <text class="dish-list-heading">{{ sectionLabels[sectionIdx] }}</text>
          <view
            v-for="dish in filteredDishes"
            :key="dish.id"
            :id="'dish-' + dish.id"
            class="dish-row"
            :class="{ 'dish-row-focus': focusDishId === dish.id }"
          >
            <image
              class="dish-thumb"
              :src="dish.image"
              mode="aspectFill"
              @tap="openDishDetail(dish.id)"
            />
            <view class="dish-body">
              <view @tap="openDishDetail(dish.id)">
                <text class="dish-title">{{ dish.title }}</text>
                <text class="dish-sub">
                  {{ dish.subtitle }}{{ appStore.dishFlavors[dish.id] ? ' · ' + appStore.dishFlavors[dish.id] : '' }}
                </text>
              </view>
              <view class="flex-between dish-bottom">
                <PricePair :price="dish.price" :original-price="dish.originalPrice" size="sm" />
                <view v-if="getItemQty(merchantId, dish.id) > 0" class="stepper">
                  <view class="stepper-btn" @tap="changeItemQty(merchantId, dish.id, -1)">−</view>
                  <text class="stepper-val">{{ getItemQty(merchantId, dish.id) }}</text>
                  <view class="stepper-btn" @tap="changeItemQty(merchantId, dish.id, 1)">+</view>
                </view>
                <view v-else class="btn-primary dish-spec-btn" @tap="openSpec(dish.id)">
                  选规格
                </view>
              </view>
            </view>
          </view>

          <view v-if="filteredDishes.length === 0" class="empty-box">
            <text class="empty-box-title">没有匹配的商品</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 面板 1：评价 -->
    <view v-else-if="activePanel === 1" class="review-wrap">
      <view class="card-box">
        <text class="review-user">林女士　★★★★★</text>
        <text class="review-text">{{ allDishes[0]?.title }} 很合口味，分量足。</text>
      </view>
      <view class="card-box">
        <text class="review-user">陈先生　★★★★★</text>
        <text class="review-text">出餐快，下次还会再来。</text>
        <text class="sub-text review-note">以上均为示例评价</text>
      </view>
    </view>

    <!-- 面板 2：商家 -->
    <view v-else class="card-box">
      <text class="merchant-info-title">{{ merchant.name }}</text>
      <text class="merchant-info-line">营业时间　{{ merchant.openHours }}</text>
      <text class="merchant-info-line">门店位置　{{ merchant.zoneName }} · {{ merchant.distanceKm }} km</text>
      <view class="btn-primary btn-wide merchant-contact-btn" @tap="contactMerchant">
        联系商家
      </view>
    </view>

    <view class="safe-dock-spacer" />

    <!-- 独立商家底部悬浮购物车栏 -->
    <view class="shop-dock">
      <view class="foodbar-dark">
        <view class="foodbar-icon-box" @tap="openCartSheet">
          <image class="foodbar-cart-icon" src="/static/icons/ic-cart-white.svg" mode="aspectFit" />
          <text v-if="cartCount > 0" class="foodbar-badge">{{ cartCount }}</text>
        </view>
        <view class="foodbar-info" @tap="openCartSheet">
          <text class="foodbar-price">{{ formatUsd(cartPayable) }}</text>
          <text class="foodbar-sub">
            {{ isPickup ? '到店自取' : '含配送费 $2' }}{{ discount > 0 ? ' · 已减 $3' : '' }}
          </text>
        </view>
        <view
          class="btn-primary foodbar-go"
          :class="{ 'btn-primary-disabled': cartCount === 0 }"
          @tap="goCheckout"
        >
          去结算
        </view>
      </view>
    </view>

    <!-- 选规格弹窗 -->
    <FoodSpecSheet
      :visible="specDishId !== null"
      :dish-id="specDishId"
      @close="specDishId = null"
    />

    <!-- 本店购物车弹层 -->
    <FoodCartSheet
      :visible="showCartSheet"
      :merchant-id="merchantId"
      @close="showCartSheet = false"
      @checkout="goCheckout"
    />

    <GlobalSheets />
  </view>
</template>

<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { computed, nextTick, ref } from 'vue'
import { appApi } from '../../../api'
import FoodCartSheet from '../../../components/FoodCartSheet.vue'
import FoodSpecSheet from '../../../components/FoodSpecSheet.vue'
import GlobalSheets from '../../../components/GlobalSheets.vue'
import NavHeader from '../../../components/NavHeader.vue'
import PricePair from '../../../components/PricePair.vue'
import {
  appStore,
  changeItemQty,
  getFoodDiscount,
  getFoodPayable,
  getItemQty,
  getMerchantBasketCount,
  toggleFavoriteMerchant,
} from '../../../stores/app'
import type { CatalogItem } from '../../../types/domain'
import { formatUsd } from '../../../utils/system'

const merchantId = ref(0)
const activePanel = ref(0)
const sectionIdx = ref(0)
const searchOpen = ref(false)
const needle = ref('')
const specDishId = ref<number | null>(null)
const showCartSheet = ref(false)
const focusDishId = ref<number | null>(null)

const sectionLabels = ['招牌推荐', '主食', '小吃', '饮品']

onLoad((query) => {
  if (query && query.id !== undefined) {
    merchantId.value = Number(query.id) || 0
  }
  const focus = appStore.pendingFocusDishId
  if (focus !== null) {
    appStore.pendingFocusDishId = null
    focusDishId.value = focus
    nextTick(() => {
      uni.pageScrollTo({
        selector: `#dish-${focus}`,
        duration: 200,
      })
    })
    setTimeout(() => {
      focusDishId.value = null
    }, 2400)
  }
})

const merchant = computed(() => appApi.getMerchantById(merchantId.value))
const isPickup = computed(() => Boolean(appStore.pickupByMerchant[merchantId.value]))
const hasOffer = computed(() => Boolean(appStore.offerByMerchant[merchantId.value]))
const isSaved = computed(() => Boolean(appStore.favoriteMerchants[merchantId.value]))
const cartCount = computed(() => getMerchantBasketCount(merchantId.value))
const discount = computed(() => getFoodDiscount(merchantId.value))
const cartPayable = computed(() => getFoodPayable(merchantId.value))

const allDishes = computed(() => {
  if (!merchant.value) return []
  return merchant.value.foodItemIds
    .map((id) => appApi.getItemById(id))
    .filter((x): x is CatalogItem => Boolean(x))
})

function dishPart(id: number): number {
  if (id === 11) return 3
  if (id === 10 || id === 20) return 2
  return 1
}

const visibleSections = computed(() =>
  sectionLabels
    .map((label, idx) => ({ label, idx }))
    .filter((s) => s.idx === 0 || allDishes.value.some((d) => dishPart(d.id) === s.idx)),
)

const filteredDishes = computed(() => {
  const q = needle.value.trim()
  return allDishes.value.filter(
    (d) =>
      (sectionIdx.value === 0 || dishPart(d.id) === sectionIdx.value) &&
      (!q || d.title.includes(q)),
  )
})

function toggleSearch() {
  searchOpen.value = !searchOpen.value
  activePanel.value = 0
  if (!searchOpen.value) needle.value = ''
}

function showShare() {
  uni.showModal({
    title: '分享店铺',
    content: `${merchant.value?.name || ''} · 索马里南部（演示分享卡片，不会发送消息）`,
    showCancel: false,
  })
}

function toggleFav() {
  const saved = toggleFavoriteMerchant(merchantId.value)
  uni.showToast({ title: saved ? '已收藏店铺' : '已取消收藏', icon: 'none' })
}

function claimOffer() {
  appStore.offerByMerchant[merchantId.value] = true
  uni.showToast({ title: '满 $15 自动抵扣 $3', icon: 'none' })
}

function showFeeInfo() {
  uni.showModal({
    title: '费用说明',
    content: '配送费 $2，自取免费。领券后商品满 $15 自动减 $3，同店使用一次。以上为演示规则。',
    showCancel: false,
  })
}

function openSpec(dishId: number) {
  specDishId.value = dishId
}

function openDishDetail(dishId: number) {
  uni.navigateTo({
    url: `/subpackages/food/dish/index?id=${dishId}&merchantId=${merchantId.value}`,
  })
}

function openCartSheet() {
  if (cartCount.value === 0) {
    uni.showToast({ title: '购物车还是空的', icon: 'none' })
    return
  }
  showCartSheet.value = true
}

function goCheckout() {
  if (cartCount.value === 0) return
  uni.navigateTo({ url: `/subpackages/food/checkout/index?merchantId=${merchantId.value}` })
}

function contactMerchant() {
  if (allDishes.value[0]) {
    appStore.contactTargetItemId = allDishes.value[0].id
  }
}
</script>

<style scoped>
.shop-page {
  min-height: 100vh;
  background-color: #F7F7F7;
}

.shop-nav-btn {
  width: 60rpx;
  height: 60rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.shop-nav-ic {
  width: 36rpx;
  height: 36rpx;
}

.shop-star {
  font-size: 46rpx;
  color: #201E18;
  line-height: 1;
}

.shop-top {
  background-color: #FFFFFF;
  padding: 20rpx 30rpx 28rpx;
  border-radius: 0 0 30rpx 30rpx;
  margin-bottom: 16rpx;
}

.shop-identity {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 22rpx;
}

.shop-logo {
  width: 132rpx;
  height: 132rpx;
  border-radius: 22rpx;
  flex-shrink: 0;
  background-color: #F3F2EC;
}

.shop-id-meta {
  flex: 1;
  min-width: 0;
}

.shop-name {
  display: block;
  font-size: 42rpx;
  font-weight: 700;
  color: #201E18;
}

.shop-metrics {
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-top: 14rpx;
}

.metric-col {
  display: flex;
  flex-direction: column;
}

.metric-label {
  font-size: 22rpx;
  color: #888888;
}

.metric-val {
  font-size: 27rpx;
  font-weight: 700;
  color: #222222;
}

.metric-divider {
  width: 1rpx;
  height: 44rpx;
  background-color: #EEEEEE;
  margin: 0 28rpx;
}

.fulfill-pill {
  display: flex;
  flex-direction: row;
  border: 2rpx solid #FFDB15;
  border-radius: 999rpx;
  background-color: #FFFBEA;
  margin: 28rpx 0 20rpx;
}

.fulfill-opt {
  flex: 1;
  text-align: center;
  font-size: 27rpx;
  font-weight: 700;
  padding: 13rpx 0;
  border-radius: 999rpx;
  color: #201E18;
}

.fulfill-opt-on {
  background-color: #FFDF14;
}

.ticket-btn {
  background-color: #FF4641;
  color: #FFFFFF;
  font-size: 24rpx;
  font-weight: 700;
  padding: 8rpx 18rpx;
  border-radius: 12rpx;
}

.fees-btn {
  font-size: 24rpx;
  color: #777777;
}

.shop-panels {
  display: flex;
  flex-direction: row;
  background-color: #FFFFFF;
  padding: 0 30rpx;
  gap: 58rpx;
  border-radius: 30rpx 30rpx 0 0;
  border-bottom: 1rpx solid #F0F0EC;
}

.panel-tab {
  font-size: 31rpx;
  color: #666666;
  padding: 22rpx 0;
  border-bottom: 6rpx solid transparent;
}

.panel-tab-on {
  color: #201E18;
  font-weight: 700;
  border-bottom-color: #FFBC13;
}

.inside-search-wrap {
  background-color: #FFFFFF;
  padding: 16rpx 0 4rpx;
}

.split-body {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  min-height: 700rpx;
}

.left-rail {
  width: 158rpx;
  flex-shrink: 0;
  background-color: #F7F7F7;
}

.rail-item {
  width: 100%;
  text-align: center;
  padding: 30rpx 10rpx;
  font-size: 26rpx;
  color: #777777;
}

.rail-item-on {
  background-color: #FFFFFF;
  color: #191919;
  font-weight: 700;
}

.dish-list {
  flex: 1;
  min-width: 0;
  background-color: #FFFFFF;
  padding: 22rpx 22rpx 40rpx;
  min-height: 740rpx;
}

.dish-list-heading {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
  color: #201E18;
  margin-bottom: 12rpx;
}

.dish-row {
  display: flex;
  flex-direction: row;
  gap: 18rpx;
  padding: 16rpx 8rpx;
  margin-bottom: 16rpx;
  border-radius: 22rpx;
  transition: background-color 0.3s ease;
}

.dish-row-focus {
  background-color: #FFF8D6;
  box-shadow: inset 0 0 0 3rpx #FFDC27;
}

.dish-thumb {
  width: 188rpx;
  height: 188rpx;
  border-radius: 18rpx;
  flex-shrink: 0;
  background-color: #F3F2EC;
}

.dish-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.dish-title {
  display: block;
  font-size: 29rpx;
  font-weight: 700;
  color: #201E18;
  margin-bottom: 6rpx;
}

.dish-sub {
  display: block;
  font-size: 22rpx;
  color: #898579;
}

.dish-bottom {
  margin-top: 12rpx;
}

.dish-spec-btn {
  padding: 10rpx 18rpx;
  font-size: 24rpx;
}

.review-user {
  display: block;
  font-size: 29rpx;
  font-weight: 700;
  margin-bottom: 10rpx;
}

.review-text {
  display: block;
  font-size: 27rpx;
  color: #201E18;
}

.review-note {
  display: block;
  margin-top: 12rpx;
}

.merchant-info-title {
  display: block;
  font-size: 34rpx;
  font-weight: 700;
  margin-bottom: 16rpx;
}

.merchant-info-line {
  display: block;
  font-size: 27rpx;
  color: #555555;
  margin-bottom: 10rpx;
}

.merchant-contact-btn {
  margin-top: 24rpx;
}

.shop-dock {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  padding: 14rpx 24rpx calc(16rpx + env(safe-area-inset-bottom));
  background: linear-gradient(transparent, #F7F7F7 35%);
}

.foodbar-dark {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  background-color: #24231E;
  color: #FFFFFF;
  padding: 10rpx 10rpx 10rpx 26rpx;
  border-radius: 999rpx;
  box-shadow: 0 10rpx 28rpx rgba(36, 35, 30, 0.25);
}

.foodbar-icon-box {
  position: relative;
  margin-right: 8rpx;
}

.foodbar-cart-icon {
  width: 48rpx;
  height: 48rpx;
}

.foodbar-badge {
  position: absolute;
  right: -14rpx;
  top: -10rpx;
  background-color: #FF5423;
  color: #FFFFFF;
  min-width: 30rpx;
  height: 30rpx;
  line-height: 30rpx;
  text-align: center;
  border-radius: 999rpx;
  font-size: 20rpx;
  font-weight: 700;
  padding: 0 6rpx;
}

.foodbar-info {
  flex: 1;
}

.foodbar-price {
  display: block;
  font-size: 38rpx;
  font-weight: 700;
  color: #FFFFFF;
}

.foodbar-sub {
  display: block;
  font-size: 21rpx;
  color: #DDD6C7;
}

.foodbar-go {
  padding: 22rpx 38rpx;
  font-size: 30rpx;
}
</style>
