<template>
  <view v-if="dish && merchant" class="paper-bg">
    <NavHeader back-title="菜品详情" bg-color="#FFFFFF" :sticky="true" />

    <!-- 大图 -->
    <image
      class="dish-hero"
      :src="dish.image"
      mode="aspectFill"
      @tap="previewHero"
    />

    <!-- 价格与名称卡片 -->
    <view class="dish-intro">
      <view class="flex-between">
        <view class="flex-row">
          <PricePair :price="dish.price" :original-price="dish.originalPrice" size="lg" />
          <text class="sub-text unit-label"> / 份</text>
        </view>
        <view class="fav-btn" @tap="onToggleFav">
          {{ isFav ? '★ 已收藏' : '☆ 收藏' }}
        </view>
      </view>
      <text class="dish-intro-title">{{ dish.title }}</text>
      <text class="dish-intro-sub">
        {{ dish.subtitle }}　·　{{ isPickup ? '约 15 分钟自取' : `预计 ${merchant.arrivalMinutes} 分钟送达` }}
      </text>
      <view class="offer-strip" @tap="claimOffer">
        <text class="offer-left">店铺券　满 $15 减 $3</text>
        <text class="offer-right">{{ hasOffer ? '已领取' : '领取 〉' }}</text>
      </view>
    </view>

    <!-- 规格选择卡片 -->
    <view class="card-box flex-between" @tap="showSpec = true">
      <text class="row-bold">规格</text>
      <text class="row-muted">{{ specSummary }}　〉</text>
    </view>

    <!-- 商品详情卡片 -->
    <view class="card-box">
      <text class="box-title">商品详情</text>
      <text class="detail-desc">{{ dish.description }}</text>
      <view class="divider-line" />
      <view class="flex-between detail-row">
        <text class="sub-text">规格</text>
        <text>{{ dish.subtitle }}</text>
      </view>
      <view class="flex-between detail-row">
        <text class="sub-text">配送方式</text>
        <text>{{ isPickup ? '到店自取' : '商家配送 · $2' }}</text>
      </view>
    </view>

    <!-- 回店选购 -->
    <view class="card-box flex-between" @tap="goBackMerchant">
      <text class="row-bold">{{ merchant.name }}　★ {{ merchant.rating }}</text>
      <text class="row-muted">回店选购 〉</text>
    </view>

    <view class="safe-dock-spacer" />

    <!-- 底部操作栏 -->
    <view class="dish-dock">
      <view class="dock-cart-btn" @tap="openCart">
        <image class="dock-cart-ic" src="/static/icons/ic-cart.svg" mode="aspectFit" />
        <text v-if="cartCount > 0" class="dock-badge">{{ cartCount }}</text>
      </view>
      <view class="dock-price-col" @tap="openCart">
        <text class="dock-price">{{ formatUsd(cartPayable) }}</text>
        <text class="sub-text dock-sub">
          {{ isPickup ? '到店自取' : cartCount > 0 ? '含配送费 $2' : '配送费 $2' }}
        </text>
      </view>
      <view class="btn-primary dock-spec-btn" @tap="showSpec = true">选规格</view>
      <view v-if="cartCount > 0" class="dock-pay-btn" @tap="goCheckout">去结算</view>
    </view>

    <FoodSpecSheet :visible="showSpec" :dish-id="dish.id" @close="showSpec = false" />
    <FoodCartSheet
      :visible="showCart"
      :merchant-id="merchant.id"
      @close="showCart = false"
      @checkout="goCheckout"
    />
    <GlobalSheets />
  </view>
</template>

<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'
import { appApi } from '../../../api'
import FoodCartSheet from '../../../components/FoodCartSheet.vue'
import FoodSpecSheet from '../../../components/FoodSpecSheet.vue'
import GlobalSheets from '../../../components/GlobalSheets.vue'
import NavHeader from '../../../components/NavHeader.vue'
import PricePair from '../../../components/PricePair.vue'
import {
  appStore,
  getFoodPayable,
  getMerchantBasketCount,
  toggleFavoriteItem,
} from '../../../stores/app'
import { formatUsd } from '../../../utils/system'

const dishId = ref(8)
const merchantId = ref(0)
const showSpec = ref(false)
const showCart = ref(false)

onLoad((query) => {
  if (query && query.id !== undefined) {
    dishId.value = Number(query.id) || 8
  }
  const item = appApi.getItemById(dishId.value)
  merchantId.value =
    query && query.merchantId !== undefined ? Number(query.merchantId) : item?.merchantId || 0
})

const dish = computed(() => appApi.getItemById(dishId.value))
const merchant = computed(() => appApi.getMerchantById(merchantId.value))
const isPickup = computed(() => Boolean(appStore.pickupByMerchant[merchantId.value]))
const hasOffer = computed(() => Boolean(appStore.offerByMerchant[merchantId.value]))
const isFav = computed(() => Boolean(appStore.favoriteItems[dishId.value]))
const cartCount = computed(() => getMerchantBasketCount(merchantId.value))
const cartPayable = computed(() => getFoodPayable(merchantId.value))

const specSummary = computed(() => {
  if (appStore.dishFlavors[dishId.value]) return appStore.dishFlavors[dishId.value]
  return appApi
    .getDishSpecs(dishId.value)
    .map((g) => g.name)
    .join(' / ')
})

function previewHero() {
  if (!dish.value) return
  uni.previewImage({ urls: [dish.value.image] })
}

function onToggleFav() {
  const next = toggleFavoriteItem(dishId.value)
  uni.showToast({ title: next ? '已收藏' : '已取消收藏', icon: 'none' })
}

function claimOffer() {
  appStore.offerByMerchant[merchantId.value] = true
  uni.showToast({ title: '已领取满 $15 减 $3 店铺券', icon: 'none' })
}

function openCart() {
  if (cartCount.value === 0) {
    uni.showToast({ title: '购物车还是空的', icon: 'none' })
    return
  }
  showCart.value = true
}

function goBackMerchant() {
  uni.navigateBack()
}

function goCheckout() {
  if (cartCount.value === 0) return
  uni.navigateTo({ url: `/subpackages/food/checkout/index?merchantId=${merchantId.value}` })
}
</script>

<style scoped>
.dish-hero {
  width: 100%;
  height: 540rpx;
  display: block;
  background-color: #FFFFFF;
}

.dish-intro {
  position: relative;
  background-color: #FFFFFF;
  margin-top: -28rpx;
  border-radius: 36rpx 36rpx 24rpx 24rpx;
  padding: 28rpx 30rpx;
}

.unit-label {
  margin-left: 8rpx;
}

.fav-btn {
  font-size: 26rpx;
  color: #5B574D;
  padding: 8rpx 16rpx;
}

.dish-intro-title {
  display: block;
  font-size: 42rpx;
  font-weight: 700;
  color: #201E18;
  margin: 14rpx 0 10rpx;
}

.dish-intro-sub {
  display: block;
  font-size: 25rpx;
  color: #76736B;
}

.offer-strip {
  margin-top: 18rpx;
  background-color: #FFF5DE;
  color: #A74A09;
  border-radius: 16rpx;
  padding: 18rpx 20rpx;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  font-size: 25rpx;
}

.offer-left {
  font-weight: 600;
}

.offer-right {
  font-weight: 700;
}

.row-bold {
  font-size: 29rpx;
  font-weight: 700;
  color: #201E18;
}

.row-muted {
  font-size: 26rpx;
  color: #736F64;
}

.box-title {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  margin-bottom: 12rpx;
}

.detail-desc {
  display: block;
  font-size: 27rpx;
  color: #201E18;
  line-height: 1.6;
}

.detail-row {
  margin-top: 14rpx;
  font-size: 26rpx;
}

.dish-dock {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 16rpx;
  background-color: #FFFFFF;
  border-top: 1rpx solid #EBEAE4;
  padding: 16rpx 24rpx calc(18rpx + env(safe-area-inset-bottom));
}

.dock-cart-btn {
  position: relative;
  width: 68rpx;
  height: 68rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dock-cart-ic {
  width: 46rpx;
  height: 46rpx;
}

.dock-badge {
  position: absolute;
  top: 0;
  right: -6rpx;
  background-color: #F55321;
  color: #FFFFFF;
  border-radius: 999rpx;
  min-width: 30rpx;
  height: 30rpx;
  line-height: 30rpx;
  text-align: center;
  font-size: 20rpx;
  font-weight: 700;
  padding: 0 6rpx;
}

.dock-price-col {
  flex: 1;
}

.dock-price {
  display: block;
  font-size: 36rpx;
  font-weight: 700;
  color: #201E18;
}

.dock-sub {
  display: block;
  font-size: 21rpx;
}

.dock-spec-btn {
  padding: 20rpx 36rpx;
  font-size: 28rpx;
}

.dock-pay-btn {
  background-color: #25231E;
  color: #FFFFFF;
  font-weight: 700;
  border-radius: 999rpx;
  padding: 20rpx 36rpx;
  font-size: 28rpx;
}
</style>
