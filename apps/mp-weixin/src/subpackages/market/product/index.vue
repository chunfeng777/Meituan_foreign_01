<template>
  <view v-if="product" class="paper-bg pdp-page">
    <!-- 顶部锚点导航：商品 / 详情 / 推荐 -->
    <NavHeader bg-color="#FFFFFF" :sticky="true" :show-help="false">
      <template #center>
        <view class="pdp-tabs">
          <view
            v-for="(label, idx) in ['商品', '详情', '推荐']"
            :key="label"
            class="pdp-tab"
            :class="{ 'pdp-tab-on': activeAnchor === idx }"
            @tap="jumpTo(idx)"
          >
            {{ label }}
          </view>
        </view>
      </template>
    </NavHeader>

    <!-- 商品大图 -->
    <view id="pdp-0" class="pdp-hero-wrap" @tap="previewHero">
      <image class="pdp-hero-img" :src="product.image" mode="aspectFit" />
      <text class="pdp-zoom-tag">放大查看 ⤢</text>
    </view>

    <!-- 价格与名称 -->
    <view class="pdp-intro">
      <view class="flex-between">
        <view class="flex-row pdp-price-row">
          <PricePair :price="product.price" :original-price="product.originalPrice" size="lg" />
          <text v-if="isSale" class="sale-badge">限时好价</text>
        </view>
        <text class="sub-text fav-btn" @tap="onToggleFav">
          {{ isFav ? '★ 已收藏' : '☆ 收藏' }}
        </text>
      </view>
      <view class="pdp-title-line">
        <text class="self-tag">自营</text>
        <text class="pdp-title">{{ product.title }} {{ product.subtitle }}</text>
      </view>
      <text class="sub-text pdp-tip">{{ productTip }}</text>
    </view>

    <!-- 规格与地址 -->
    <view class="card-box pdp-opts-box">
      <view class="flex-between pdp-opt" @tap="openQtySheet">
        <text class="sub-text">规格</text>
        <text class="pdp-opt-mid">{{ product.subtitle }}</text>
        <text class="sub-text">选数量 〉</text>
      </view>
      <view class="flex-between pdp-opt" @tap="appStore.showAddressSheet = true">
        <text class="sub-text">送至</text>
        <text class="pdp-opt-mid">{{ addresses[appStore.addressIndex] }}</text>
        <text class="sub-text">〉</text>
      </view>
      <text class="pdp-arrival">约 30 分钟送达　<text class="sub-text">配送费 $2</text></text>
    </view>

    <!-- 商品详情 -->
    <view id="pdp-1" class="card-box">
      <text class="block-title">商品详情</text>
      <view class="flex-between param-row">
        <text class="sub-text">品名</text>
        <text>{{ product.title }}</text>
      </view>
      <view class="flex-between param-row">
        <text class="sub-text">包装规格</text>
        <text>{{ product.subtitle }}</text>
      </view>
      <view class="flex-between param-row">
        <text class="sub-text">销售方</text>
        <text>华人自营超市</text>
      </view>
      <view class="flex-between param-row">
        <text class="sub-text">配送方式</text>
        <text>自营直送</text>
      </view>
      <text class="sub-text param-note">
        商品图片仅供参考，生产日期、保质期及保存条件请以实物包装为准。
      </text>
    </view>

    <!-- 关联推荐 -->
    <view id="pdp-2">
      <view class="section-bar">
        <text class="section-title">一起买更方便</text>
      </view>
      <view class="produce-grid">
        <view v-for="item in relatedItems" :key="item.id" class="produce-card">
          <view @tap="openOtherProduct(item.id)">
            <image class="produce-img" :src="item.image" mode="aspectFill" />
            <text class="produce-name">{{ item.title }}</text>
            <text class="sub-text">{{ item.subtitle }}</text>
          </view>
          <view class="flex-between produce-foot">
            <PricePair :price="item.price" :original-price="item.originalPrice" size="sm" />
            <view class="stepper">
              <view
                v-if="getItemQty(3, item.id) > 0"
                class="stepper-btn stepper-sm"
                @tap="changeItemQty(3, item.id, -1)"
              >
                −
              </view>
              <text v-if="getItemQty(3, item.id) > 0" class="stepper-val">
                {{ getItemQty(3, item.id) }}
              </text>
              <view class="stepper-btn stepper-sm" @tap="changeItemQty(3, item.id, 1)">+</view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="safe-dock-spacer" />

    <!-- 底部栏 -->
    <view class="pdp-dock">
      <view class="dock-icon-btn" @tap="openSupport">
        <image class="dock-ic" src="/static/icons/ic-headset.svg" mode="aspectFit" />
        <text class="dock-ic-txt">客服</text>
      </view>
      <view class="dock-icon-btn" @tap="goMarketCart">
        <view class="dock-cart-wrap">
          <image class="dock-ic" src="/static/icons/ic-cart.svg" mode="aspectFit" />
          <text v-if="marketCartCount > 0" class="dock-badge">{{ marketCartCount }}</text>
        </view>
        <text class="dock-ic-txt">购物车</text>
      </view>
      <view v-if="currentQty > 0" class="stepper">
        <view class="stepper-btn" @tap="changeItemQty(3, product.id, -1)">−</view>
        <text class="stepper-val">{{ currentQty }}</text>
        <view class="stepper-btn" @tap="changeItemQty(3, product.id, 1)">+</view>
      </view>
      <view class="btn-primary pdp-add-btn" @tap="addOne">加入购物车</view>
    </view>

    <!-- 选数量半屏弹窗 -->
    <HalfSheet :visible="showQtySheet" title="选择购买数量" @close="showQtySheet = false">
      <view class="flex-between qty-head">
        <text class="qty-name">{{ product.title }} · {{ product.subtitle }}</text>
        <PricePair :price="product.price" :original-price="product.originalPrice" />
      </view>
      <view class="flex-between qty-row">
        <text>数量</text>
        <view class="stepper">
          <view class="stepper-btn" @tap="sheetQty = Math.max(1, sheetQty - 1)">−</view>
          <text class="stepper-val">{{ sheetQty }}</text>
          <view class="stepper-btn" @tap="sheetQty += 1">+</view>
        </view>
      </view>
      <view class="btn-primary btn-wide" @tap="confirmSheetQty">
        加入购物车 · {{ formatUsd(Number(product.price) * sheetQty) }}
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
  changeItemQty,
  getItemQty,
  getMerchantBasketCount,
  toggleFavoriteItem,
} from '../../../stores/app'
import type { CatalogItem } from '../../../types/domain'
import { formatUsd } from '../../../utils/system'

const productId = ref(23)
const activeAnchor = ref(0)
const showQtySheet = ref(false)
const sheetQty = ref(1)
const addresses = appApi.getAddresses()

onLoad((query) => {
  if (query && query.id !== undefined) {
    productId.value = Number(query.id) || 23
  }
})

const product = computed(() => appApi.getItemById(productId.value))
const isSale = computed(() => productId.value % 3 !== 0)
const isFav = computed(() => Boolean(appStore.favoriteItems[productId.value]))
const currentQty = computed(() => getItemQty(3, productId.value))
const marketCartCount = computed(() => getMerchantBasketCount(3))

const productTip = computed(() => {
  const custom = [
    '香甜绵软，早餐或下午茶都合适。',
    '果肉脆甜，清爽多汁。',
    '鲜嫩爽口，适合清炒或煮汤。',
  ][productId.value - 22]
  return custom || product.value?.description || ''
})

const relatedItems = computed(() =>
  [23, 31, 26, 25, 32, 22, 24]
    .filter((id) => id !== productId.value)
    .slice(0, 6)
    .map((id) => appApi.getItemById(id))
    .filter((x): x is CatalogItem => Boolean(x)),
)

function jumpTo(idx: number) {
  activeAnchor.value = idx
  uni.pageScrollTo({
    selector: `#pdp-${idx}`,
    duration: 240,
  })
}

function previewHero() {
  if (!product.value) return
  uni.previewImage({ urls: [product.value.image] })
}

function onToggleFav() {
  const next = toggleFavoriteItem(productId.value)
  uni.showToast({ title: next ? '已收藏' : '已取消收藏', icon: 'none' })
}

function openQtySheet() {
  sheetQty.value = 1
  showQtySheet.value = true
}

function confirmSheetQty() {
  if (!product.value) return
  changeItemQty(3, product.value.id, sheetQty.value)
  showQtySheet.value = false
  uni.showToast({ title: `已加入购物车 × ${sheetQty.value}`, icon: 'none' })
}

function addOne() {
  if (!product.value) return
  changeItemQty(3, product.value.id, 1)
  uni.showToast({ title: '已加入购物车', icon: 'none' })
}

function goMarketCart() {
  appStore.foodChannelMode = 1
  appStore.marketTabIndex = 2
  uni.reLaunch({ url: '/pages/food/index' })
}

function openOtherProduct(id: number) {
  uni.navigateTo({ url: `/subpackages/market/product/index?id=${id}` })
}

function openSupport() {
  appStore.supportFaqIndex = -1
  appStore.showSupportSheet = true
}
</script>

<style scoped>
.pdp-tabs {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 36rpx;
}

.pdp-tab {
  font-size: 29rpx;
  color: #5B574D;
  padding: 12rpx 0;
  border-bottom: 5rpx solid transparent;
}

.pdp-tab-on {
  color: #201E18;
  font-weight: 700;
  border-bottom-color: #FFDC27;
}

.pdp-hero-wrap {
  position: relative;
  width: 100%;
  background-color: #FFFFFF;
  display: flex;
  justify-content: center;
  padding: 20rpx 0;
}

.pdp-hero-img {
  width: 560rpx;
  height: 520rpx;
}

.pdp-zoom-tag {
  position: absolute;
  right: 28rpx;
  bottom: 20rpx;
  background-color: rgba(0, 0, 0, 0.45);
  color: #FFFFFF;
  border-radius: 999rpx;
  padding: 6rpx 18rpx;
  font-size: 22rpx;
}

.pdp-intro {
  background-color: #FFFFFF;
  padding: 22rpx 30rpx 30rpx;
  border-radius: 0 0 32rpx 32rpx;
}

.pdp-price-row {
  gap: 14rpx;
}

.sale-badge {
  background-color: #FFF0E8;
  color: #EF4614;
  font-size: 22rpx;
  font-weight: 700;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
}

.pdp-title-line {
  margin: 16rpx 0 8rpx;
  line-height: 1.4;
}

.self-tag {
  background-color: #FFDC27;
  color: #241E08;
  font-size: 22rpx;
  font-weight: 700;
  padding: 4rpx 10rpx;
  border-radius: 8rpx;
  margin-right: 10rpx;
}

.pdp-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #201E18;
}

.pdp-tip {
  display: block;
}

.pdp-opts-box {
  padding: 18rpx 28rpx 24rpx;
}

.pdp-opt {
  padding: 18rpx 0;
  border-bottom: 1rpx solid #EFEEE7;
  gap: 16rpx;
}

.pdp-opt-mid {
  flex: 1;
  font-size: 27rpx;
  font-weight: 700;
  color: #201E18;
}

.pdp-arrival {
  display: block;
  margin-top: 16rpx;
  font-size: 25rpx;
  font-weight: 600;
  color: #201E18;
}

.block-title {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  margin-bottom: 14rpx;
}

.param-row {
  padding: 10rpx 0;
  font-size: 26rpx;
}

.param-note {
  display: block;
  margin-top: 14rpx;
  line-height: 1.5;
}

.produce-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16rpx;
  padding: 0 27rpx;
}

.produce-card {
  background-color: #FFFFFF;
  border-radius: 24rpx;
  padding: 18rpx;
}

.produce-img {
  width: 100%;
  height: 240rpx;
  border-radius: 16rpx;
  background-color: #F3F2EC;
  margin-bottom: 10rpx;
}

.produce-name {
  display: block;
  font-size: 28rpx;
  font-weight: 700;
}

.produce-foot {
  margin-top: 12rpx;
}

.stepper-sm {
  width: 40rpx;
  height: 40rpx;
  font-size: 28rpx;
}

.pdp-dock {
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

.dock-icon-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4rpx;
}

.dock-cart-wrap {
  position: relative;
}

.dock-ic {
  width: 42rpx;
  height: 42rpx;
}

.dock-ic-txt {
  font-size: 21rpx;
  color: #201E18;
}

.dock-badge {
  position: absolute;
  top: -8rpx;
  right: -16rpx;
  background-color: #FF5124;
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

.pdp-add-btn {
  flex: 1;
  padding: 22rpx 0;
  font-size: 30rpx;
}

.qty-head {
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid #EFEEE7;
}

.qty-name {
  font-size: 28rpx;
  font-weight: 700;
}

.qty-row {
  padding: 36rpx 0;
  font-size: 29rpx;
}
</style>
