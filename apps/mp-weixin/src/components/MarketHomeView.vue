<template>
  <view class="market-home">
    <!-- 搜索条 -->
    <view class="market-search-wrap">
      <view class="search-bar market-search-bar">
        <image class="search-bar-icon" src="/static/icons/ic-search-muted.svg" mode="aspectFit" />
        <input
          v-model="searchText"
          class="search-bar-input"
          type="text"
          confirm-type="search"
          placeholder="搜索水果、鲜奶、粮油调味"
          placeholder-style="color:#898579"
          @confirm="doSearch"
        />
        <view v-if="searchText" class="search-bar-clear" @tap="searchText = ''">×</view>
        <view class="search-bar-btn" @tap="doSearch">搜索</view>
      </view>
    </view>

    <view class="landing-body">
      <!-- 配送标头 -->
      <view class="delivery-head">
        <text class="delivery-title">华人自营超市</text>
        <text class="delivery-eta">约 30 分钟送达</text>
      </view>

      <!-- 今日鲜选主横幅 -->
      <view v-if="appleItem" class="fresh-hero" @tap="openProduct(appleItem.id)">
        <view class="fresh-copy">
          <text class="fresh-sub">今日鲜选　·　产地直送</text>
          <text class="fresh-title">一口清甜好滋味</text>
          <view class="fresh-cta">
            <text>红富士苹果　{{ formatUsd(Number(appleItem.price)) }} ›</text>
          </view>
        </view>
        <image class="fresh-img" :src="appleItem.image" mode="aspectFill" />
      </view>

      <!-- 2×5 圆形分类入口 -->
      <view class="depart-grid">
        <view
          v-for="cat in quickDepartList"
          :key="cat.label"
          class="depart-btn"
          @tap="onDepartTap(cat.aisleIndex)"
        >
          <image class="depart-img" :src="cat.icon" mode="aspectFill" />
          <text class="depart-label">{{ cat.label }}</text>
        </view>
      </view>

      <!-- 时令鲜果横滑区 -->
      <view class="rush-card">
        <view class="flex-between">
          <view class="flex-row rush-head">
            <text class="rush-title">时令鲜果</text>
            <text class="rush-sub">每日鲜选</text>
          </view>
          <text class="section-more" @tap="$emit('openCategory', 0, false)">更多 ›</text>
        </view>
        <scroll-view scroll-x class="fruit-scroll" :show-scrollbar="false">
          <view class="fruit-row">
            <view
              v-for="item in seasonalFruits"
              :key="item.id"
              class="sku-card fruit-sku"
            >
              <view @tap="openProduct(item.id)">
                <image class="sku-img" :src="item.image" mode="aspectFill" />
                <text class="sku-name">{{ item.title }}</text>
                <text class="sku-spec">{{ item.subtitle }}</text>
              </view>
              <view class="flex-between sku-foot">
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
        </scroll-view>
      </view>

      <!-- 肉禽精选 & 早餐搭档双促卡 -->
      <view class="sale-duo">
        <view class="sale-card sale-card-peach" @tap="$emit('openCategory', 2, false)">
          <view>
            <text class="sale-title">肉禽精选</text>
            <text class="sale-sub">去选购 ›</text>
          </view>
          <image class="sale-img" src="/static/images/grocery-5.jpg" mode="aspectFill" />
        </view>
        <view class="sale-card sale-card-cream" @tap="$emit('openCategory', 4, false)">
          <view>
            <text class="sale-title">早餐搭档</text>
            <text class="sale-sub">去选购 ›</text>
          </view>
          <image class="sale-img" src="/static/images/grocery-4.jpg" mode="aspectFill" />
        </view>
      </view>

      <!-- 推荐分类胶囊 -->
      <scroll-view scroll-x class="chips-scroll" :show-scrollbar="false">
        <view class="chips-row">
          <view
            v-for="(label, idx) in collectionTabs"
            :key="label"
            class="btn-pill"
            :class="{ 'btn-pill-active': collectionIdx === idx }"
            @tap="collectionIdx = idx"
          >
            {{ label }}
          </view>
        </view>
      </scroll-view>

      <!-- 双列货架商品 -->
      <view class="produce-grid">
        <view
          v-for="item in currentProduce"
          :key="item.id"
          class="sku-card produce-card"
        >
          <view @tap="openProduct(item.id)">
            <image class="produce-img" :src="item.image" mode="aspectFill" />
            <text class="produce-name">{{ item.title }}</text>
            <text class="sku-spec">{{ item.subtitle }}</text>
          </view>
          <view class="flex-between sku-foot">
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
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { appApi } from '../api'
import { changeItemQty, getItemQty } from '../stores/app'
import type { CatalogItem } from '../types/domain'
import { formatUsd } from '../utils/system'
import PricePair from './PricePair.vue'

const emit = defineEmits<{
  (e: 'openCategory', aisleIndex: number, expanded: boolean): void
  (e: 'search', keyword: string): void
}>()

const searchText = ref('')
const collectionIdx = ref(0)
const categories = appApi.getMarketCategoriesSync()
const appleItem = computed(() => appApi.getItemById(23))

const departIndices = [0, 1, 2, 3, 4, 6, 8, 9, 12, -1]
const quickDepartList = departIndices.map((idx) =>
  idx < 0
    ? { aisleIndex: -1, label: '全部分类', icon: categories[18].icon }
    : { aisleIndex: idx, label: categories[idx].name, icon: categories[idx].icon },
)

const seasonalFruits = computed(() =>
  [31, 32, 33, 23, 22]
    .map((id) => appApi.getItemById(id))
    .filter((x): x is CatalogItem => Boolean(x)),
)

const collectionTabs = ['为你推荐', '时令果蔬', '肉禽水产', '粮油速食']
const collectionGroups = [
  [22, 25, 26, 27, 29, 30],
  [31, 32, 23, 24],
  [27, 30, 25, 35],
  [28, 29, 43, 62],
]

const currentProduce = computed(() =>
  collectionGroups[collectionIdx.value]
    .map((id) => appApi.getItemById(id))
    .filter((x): x is CatalogItem => Boolean(x)),
)

function doSearch() {
  emit('search', searchText.value.trim())
}

function onDepartTap(aisleIndex: number) {
  if (aisleIndex < 0) {
    emit('openCategory', 0, true)
  } else {
    emit('openCategory', aisleIndex, false)
  }
}

function openProduct(id: number) {
  uni.navigateTo({ url: `/subpackages/market/product/index?id=${id}` })
}
</script>

<style scoped>
.market-search-wrap {
  background: linear-gradient(#FFE24A, #FFEC7A);
  padding: 10rpx 0 20rpx;
}

.market-search-bar {
  margin-bottom: 0;
}

.landing-body {
  padding: 16rpx 24rpx 40rpx;
}

.delivery-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  color: #201E18;
  margin: 0 8rpx 16rpx;
}

.delivery-title {
  font-size: 34rpx;
  font-weight: 700;
}

.delivery-eta {
  font-size: 24rpx;
  color: #5B574D;
}

.fresh-hero {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(110deg, #FFFDF4, #FFF1C2);
  border-radius: 30rpx;
  padding: 20rpx 28rpx;
  border: 1rpx solid rgba(36, 29, 9, 0.05);
}

.fresh-copy {
  flex: 1;
}

.fresh-sub {
  display: block;
  font-size: 22rpx;
  color: #5B574D;
}

.fresh-title {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
  color: #201E18;
  margin: 8rpx 0 20rpx;
}

.fresh-cta {
  display: inline-block;
  background-color: #FFDC27;
  color: #241E08;
  font-size: 25rpx;
  font-weight: 700;
  padding: 10rpx 22rpx;
  border-radius: 999rpx;
}

.fresh-img {
  width: 196rpx;
  height: 196rpx;
  border-radius: 22rpx;
  flex-shrink: 0;
  mix-blend-mode: multiply;
}

.depart-grid {
  margin-top: 20rpx;
  background-color: #FFFFFF;
  border-radius: 30rpx;
  padding: 24rpx 8rpx;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  row-gap: 22rpx;
}

.depart-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.depart-img {
  width: 88rpx;
  height: 88rpx;
  border-radius: 36rpx;
  background-color: #F3F2EC;
}

.depart-label {
  font-size: 22rpx;
  color: #27241D;
  white-space: nowrap;
}

.rush-card {
  margin-top: 20rpx;
  border-radius: 30rpx;
  padding: 24rpx;
  background: linear-gradient(#FFF0E3, #FFFFFF 42%);
}

.rush-head {
  gap: 12rpx;
}

.rush-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #B63416;
}

.rush-sub {
  font-size: 24rpx;
  color: #CF6331;
}

.fruit-scroll {
  margin-top: 16rpx;
  width: 100%;
}

.fruit-row {
  display: flex;
  flex-direction: row;
  gap: 14rpx;
  padding-right: 10rpx;
}

.sku-card {
  background-color: #FFFFFF;
  border-radius: 22rpx;
  padding: 12rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: 0 4rpx 14rpx rgba(68, 54, 14, 0.04);
}

.fruit-sku {
  width: 204rpx;
  flex-shrink: 0;
}

.sku-img {
  width: 100%;
  height: 176rpx;
  border-radius: 16rpx;
  background-color: #F7F6F2;
  margin-bottom: 10rpx;
}

.sku-name {
  display: block;
  font-size: 25rpx;
  font-weight: 700;
  color: #201E18;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sku-spec {
  display: block;
  font-size: 21rpx;
  color: #898579;
  margin-top: 4rpx;
}

.sku-foot {
  margin-top: 12rpx;
  gap: 6rpx;
}

.stepper-sm {
  width: 38rpx;
  height: 38rpx;
  font-size: 28rpx;
}

.sale-duo {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
  margin-top: 20rpx;
}

.sale-card {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 18rpx 22rpx;
  border-radius: 24rpx;
}

.sale-card-peach {
  background-color: #FFEBDD;
}

.sale-card-cream {
  background-color: #FFF4CE;
}

.sale-title {
  display: block;
  font-size: 29rpx;
  font-weight: 700;
  color: #201E18;
}

.sale-sub {
  display: block;
  font-size: 22rpx;
  color: #6B655B;
  margin-top: 8rpx;
}

.sale-img {
  width: 114rpx;
  height: 114rpx;
  border-radius: 18rpx;
  flex-shrink: 0;
  mix-blend-mode: multiply;
}

.chips-scroll {
  margin: 22rpx 0 16rpx;
  width: 100%;
}

.chips-row {
  display: flex;
  flex-direction: row;
  gap: 16rpx;
}

.produce-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16rpx;
}

.produce-card {
  padding: 20rpx;
  border: 1rpx solid rgba(36, 29, 9, 0.05);
}

.produce-img {
  width: 100%;
  height: 260rpx;
  border-radius: 18rpx;
  background-color: #F3F2EC;
  margin-bottom: 12rpx;
}

.produce-name {
  display: block;
  font-size: 29rpx;
  font-weight: 700;
  color: #201E18;
}
</style>
