<template>
  <view class="mcat-page">
    <!-- 搜索框 -->
    <view class="market-search-wrap">
      <view class="search-bar market-search-bar">
        <image class="search-bar-icon" src="/static/icons/ic-search-muted.svg" mode="aspectFit" />
        <input
          v-model="localTerm"
          class="search-bar-input"
          type="text"
          confirm-type="search"
          placeholder="搜索商品，如车厘子"
          placeholder-style="color:#898579"
        />
        <view v-if="localTerm" class="search-bar-clear" @tap="localTerm = ''">×</view>
        <view class="search-bar-btn" @tap="noop">搜索</view>
      </view>
    </view>

    <!-- 顶部横向大类 + 展开按钮 -->
    <view class="mcat-strip">
      <scroll-view
        scroll-x
        class="mcat-scroll"
        :scroll-into-view="'aisle-' + appStore.marketAisle"
        :show-scrollbar="false"
      >
        <view class="mcat-row">
          <view
            v-for="cat in categories"
            :id="'aisle-' + cat.id"
            :key="cat.id"
            class="mcat-item"
            :class="{ 'mcat-item-on': appStore.marketAisle === cat.id }"
            @tap="selectAisle(cat.id)"
          >
            <image class="mcat-img" :src="cat.icon" mode="aspectFill" />
            <text class="mcat-name">{{ cat.name }}</text>
          </view>
        </view>
      </scroll-view>
      <view class="mcat-expand-btn" @tap="appStore.marketExpanded = !appStore.marketExpanded">
        <text class="mcat-expand-txt">展开</text>
        <text class="mcat-expand-txt">☰</text>
      </view>
    </view>

    <!-- 展开全部分类五列面板 -->
    <view v-if="appStore.marketExpanded" class="dir-veil" @tap="appStore.marketExpanded = false">
      <view class="dir-panel" @tap.stop="noop">
        <text class="dir-panel-title">全部分类</text>
        <scroll-view scroll-y class="dir-panel-scroll">
          <view class="dir-five-grid">
            <view
              v-for="cat in categories"
              :key="cat.id"
              class="mcat-item"
              :class="{ 'mcat-item-on': appStore.marketAisle === cat.id }"
              @tap="selectAisle(cat.id)"
            >
              <image class="mcat-img" :src="cat.icon" mode="aspectFill" />
              <text class="mcat-name">{{ cat.name }}</text>
            </view>
          </view>
        </scroll-view>
        <view class="dir-collapse-btn" @tap="appStore.marketExpanded = false">
          点击收起 ︿
        </view>
      </view>
    </view>

    <!-- 左右分栏主体 -->
    <view class="msplit">
      <!-- 左侧子类 -->
      <scroll-view scroll-y class="mrail">
        <view
          v-for="(label, idx) in sideFilters"
          :key="label"
          class="mrail-item"
          :class="{ 'mrail-item-on': sideIdx === idx && !localTerm }"
          @tap="selectSide(idx)"
        >
          {{ label }}
        </view>
      </scroll-view>

      <!-- 右侧商品区 -->
      <scroll-view scroll-y class="mlist">
        <!-- 搜索结果头 或 广告横幅 -->
        <view v-if="localTerm" class="flex-between search-res-bar">
          <text class="search-res-title">搜索结果</text>
          <text class="sub-text" @tap="localTerm = ''">清除</text>
        </view>
        <view v-else class="mads">
          <image
            class="mad-img"
            src="/static/images/mart-ad.jpg"
            mode="aspectFill"
            @tap="openProduct(31)"
          />
          <view class="mad-card" @tap="selectAisle(0)">
            <text class="mad-strong">鲜果正当季</text>
            <text class="mad-sub">自营好价　›</text>
          </view>
        </view>

        <!-- 排序栏 -->
        <view class="msort">
          <text
            class="msort-btn"
            :class="{ 'msort-on': rank === 1 }"
            @tap="rank = rank === 1 ? 0 : 1"
          >
            销量
          </text>
          <text
            class="msort-btn"
            :class="{ 'msort-on': rank === 2 }"
            @tap="rank = rank === 2 ? 0 : 2"
          >
            折扣
          </text>
          <text
            class="msort-btn"
            :class="{ 'msort-on': rank === 3 || rank === 4 }"
            @tap="rank = rank === 3 ? 4 : 3"
          >
            价格 {{ rank === 3 ? '↑' : rank === 4 ? '↓' : '⇅' }}
          </text>
        </view>

        <!-- 标签栏 -->
        <view class="mtags">
          <view
            v-for="(t, idx) in ['全部', '省心价', '$5 以内', '新品']"
            :key="t"
            class="mtag-btn"
            :class="{ 'mtag-on': dealTag === idx }"
            @tap="dealTag = idx"
          >
            {{ t }}
          </view>
        </view>

        <!-- 商品列表 -->
        <view v-if="displayGoods.length > 0">
          <view v-for="item in displayGoods" :key="item.id" class="mitem">
            <image
              class="mitem-img"
              :src="item.image"
              mode="aspectFill"
              @tap="openProduct(item.id)"
            />
            <view class="mitem-body">
              <view @tap="openProduct(item.id)">
                <view class="mitem-title-line">
                  <text class="mitem-em">{{ item.id >= 31 && item.id <= 33 ? '时令' : '自营' }}</text>
                  <text class="mitem-title">{{ item.title }} {{ item.subtitle }}</text>
                </view>
                <text class="mitem-desc">{{ getItemTip(item.id) }}</text>
                <text class="mitem-tag">{{ isSale(item.id) ? '限时好价' : '人气推荐' }}</text>
              </view>
              <view class="flex-between mitem-foot">
                <PricePair :price="item.price" :original-price="item.originalPrice" size="sm" />
                <view v-if="getItemQty(3, item.id) > 0" class="stepper">
                  <view class="stepper-btn stepper-sm" @tap="changeItemQty(3, item.id, -1)">−</view>
                  <text class="stepper-val">{{ getItemQty(3, item.id) }}</text>
                  <view class="stepper-btn stepper-sm" @tap="changeItemQty(3, item.id, 1)">+</view>
                </view>
                <view v-else class="grab-btn" @tap="changeItemQty(3, item.id, 1)">抢</view>
              </view>
            </view>
          </view>
        </view>

        <view v-else class="empty-box">
          <text class="empty-box-title">暂无匹配商品</text>
          <view class="btn-pill" @tap="resetFilter">查看全部</view>
        </view>

        <view class="safe-bottom-spacer" />
      </scroll-view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { appApi } from '../api'
import { appStore, changeItemQty, getItemQty } from '../stores/app'
import type { CatalogItem } from '../types/domain'
import PricePair from './PricePair.vue'

const props = defineProps<{
  initialTerm?: string
}>()

const categories = appApi.getMarketCategoriesSync()
const allMarketItems = appApi.getCatalogSync().filter((x) => x.isMarket)

const localTerm = ref(props.initialTerm || '')
const sideIdx = ref(0)
const rank = ref(0)
const dealTag = ref(0)

watch(
  () => props.initialTerm,
  (val) => {
    if (val !== undefined) {
      localTerm.value = val
      sideIdx.value = 0
      rank.value = 0
      dealTag.value = 0
    }
  },
)

const currentCategory = computed(() => categories[appStore.marketAisle] || categories[0])

const sideFilters = computed(() => {
  if (appStore.marketAisle === 0) {
    return ['为你推荐', '限时特价', '鲜花绿植', '车厘子/草莓', '蓝莓', '苹果/香蕉', '礼盒/箱装']
  }
  const names = currentCategory.value.itemIds
    .map((id) => appApi.getItemById(id)?.title || '')
    .filter(Boolean)
  return ['为你推荐', '限时特价', ...names]
})

function isSale(id: number): boolean {
  return id % 3 !== 0
}

function getDiscountScore(id: number): number {
  return isSale(id) ? (id % 4) + 1 : 0
}

function getItemTip(id: number): string {
  if (id === 31) return '礼盒精选 · 自吃划算'
  if (id === 32) return '清甜多汁 · 软糯奶香'
  if (id === 33) return '大果饱满 · 高山种植'
  return '品质优选 · 自营直送'
}

const displayGoods = computed(() => {
  const q = localTerm.value.trim()
  let ids: number[]
  if (q) {
    ids = allMarketItems
      .filter((item) => `${item.title}${item.subtitle}`.includes(q))
      .map((item) => item.id)
  } else {
    ids = currentCategory.value.itemIds.slice()
    if (sideIdx.value > 1) {
      if (appStore.marketAisle === 0) {
        const fruitGroups = [[34], [31, 32], [33], [23, 22], [31]]
        ids = fruitGroups[sideIdx.value - 2] || ids
      } else {
        const pick = ids[sideIdx.value - 2]
        ids = pick !== undefined ? [pick] : ids
      }
    }
  }

  let items = ids
    .map((id) => appApi.getItemById(id))
    .filter((x): x is CatalogItem => Boolean(x))

  if (sideIdx.value === 1 || dealTag.value === 1) {
    items = items.filter((x) => isSale(x.id))
  }
  if (dealTag.value === 2) {
    items = items.filter((x) => Number(x.price) <= 5)
  }
  if (dealTag.value === 3) {
    items = items.filter((x) => x.id >= 31)
  }

  if (rank.value === 1) {
    items = items.slice().sort((a, b) => ((b.id * 53) % 257) - ((a.id * 53) % 257))
  } else if (rank.value === 2) {
    items = items.slice().sort((a, b) => getDiscountScore(b.id) - getDiscountScore(a.id))
  } else if (rank.value === 3) {
    items = items.slice().sort((a, b) => Number(a.price) - Number(b.price))
  } else if (rank.value === 4) {
    items = items.slice().sort((a, b) => Number(b.price) - Number(a.price))
  }

  return items
})

function selectAisle(idx: number) {
  appStore.marketAisle = idx
  appStore.marketExpanded = false
  localTerm.value = ''
  sideIdx.value = 0
  rank.value = 0
  dealTag.value = 0
}

function selectSide(idx: number) {
  localTerm.value = ''
  sideIdx.value = idx
  dealTag.value = 0
}

function resetFilter() {
  localTerm.value = ''
  sideIdx.value = 0
  rank.value = 0
  dealTag.value = 0
}

function openProduct(id: number) {
  uni.navigateTo({ url: `/subpackages/market/product/index?id=${id}` })
}

function noop() {
  // prevent bubble
}
</script>

<style scoped>
.mcat-page {
  position: relative;
  display: flex;
  flex-direction: column;
  height: calc(100vh - 220rpx);
}

.market-search-wrap {
  background: linear-gradient(#FFE24A, #FFEC7A);
  padding: 10rpx 0 18rpx;
  flex-shrink: 0;
}

.market-search-bar {
  margin-bottom: 0;
}

.mcat-strip {
  display: flex;
  flex-direction: row;
  align-items: center;
  background: linear-gradient(#FFEC7A, #FFF7CC);
  padding: 6rpx 10rpx 14rpx;
  flex-shrink: 0;
}

.mcat-scroll {
  flex: 1;
  min-width: 0;
}

.mcat-row {
  display: flex;
  flex-direction: row;
  gap: 8rpx;
}

.mcat-item {
  width: 120rpx;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.mcat-img {
  width: 82rpx;
  height: 82rpx;
  border-radius: 34rpx;
  border: 4rpx solid transparent;
  background-color: #FFFFFF;
}

.mcat-item-on .mcat-img {
  border-color: #FFDC27;
}

.mcat-name {
  font-size: 21rpx;
  color: #333333;
  white-space: nowrap;
  padding: 2rpx 10rpx;
  border-radius: 999rpx;
}

.mcat-item-on .mcat-name {
  background-color: #FFDC27;
  color: #241E08;
  font-weight: 700;
}

.mcat-expand-btn {
  width: 68rpx;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 22rpx;
  color: #201E18;
  font-weight: 600;
  padding-left: 6rpx;
}

.mcat-expand-txt {
  line-height: 1.3;
}

.dir-veil {
  position: fixed;
  left: 0;
  right: 0;
  top: 290rpx;
  bottom: 0;
  z-index: 60;
  background-color: rgba(0, 0, 0, 0.5);
}

.dir-panel {
  background: linear-gradient(#FFF4BE, #FFFFFF 22%);
  border-radius: 0 0 32rpx 32rpx;
  max-height: 75%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.dir-panel-title {
  font-size: 30rpx;
  font-weight: 700;
  padding: 26rpx 34rpx 16rpx;
  color: #201E18;
}

.dir-panel-scroll {
  max-height: 640rpx;
}

.dir-five-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  row-gap: 24rpx;
  padding: 8rpx 16rpx 24rpx;
}

.dir-collapse-btn {
  text-align: center;
  padding: 22rpx 0;
  border-top: 1rpx solid #EEEEEE;
  color: #666666;
  font-size: 26rpx;
}

.msplit {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: row;
  background-color: #FFFFFF;
  border-radius: 24rpx 24rpx 0 0;
  overflow: hidden;
}

.mrail {
  width: 172rpx;
  flex-shrink: 0;
  background-color: #F6F6F6;
  height: 100%;
}

.mrail-item {
  width: 100%;
  text-align: center;
  padding: 30rpx 8rpx;
  font-size: 24rpx;
  color: #555555;
  border-left: 8rpx solid transparent;
}

.mrail-item-on {
  background-color: #FFFFFF;
  color: #201E18;
  font-weight: 700;
  border-left-color: #FFDC27;
}

.mlist {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 16rpx 18rpx;
}

.search-res-bar {
  padding-bottom: 14rpx;
}

.search-res-title {
  font-size: 28rpx;
  font-weight: 700;
}

.mads {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10rpx;
}

.mad-img {
  width: 100%;
  height: 136rpx;
  border-radius: 14rpx;
}

.mad-card {
  border-radius: 14rpx;
  background: linear-gradient(120deg, #FFF4BA, #FFDC27);
  color: #201E18;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 136rpx;
}

.mad-strong {
  font-size: 30rpx;
  font-weight: 700;
}

.mad-sub {
  font-size: 22rpx;
  margin-top: 6rpx;
}

.msort {
  display: flex;
  flex-direction: row;
  justify-content: space-around;
  padding: 20rpx 0;
  font-size: 25rpx;
  color: #848484;
}

.msort-on {
  color: #201E18;
  font-weight: 700;
}

.mtags {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  padding-bottom: 16rpx;
}

.mtag-btn {
  background-color: #F6F6F6;
  font-size: 22rpx;
  padding: 8rpx 16rpx;
  border-radius: 10rpx;
  color: #555555;
}

.mtag-on {
  background-color: #FFF5C3;
  color: #201E18;
  font-weight: 700;
}

.mitem {
  display: flex;
  flex-direction: row;
  gap: 16rpx;
  padding: 20rpx 0;
  border-top: 1rpx solid #EEEEEE;
}

.mitem-img {
  width: 168rpx;
  height: 168rpx;
  border-radius: 16rpx;
  flex-shrink: 0;
  background-color: #F3F2EC;
}

.mitem-body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.mitem-title-line {
  line-height: 1.4;
}

.mitem-em {
  display: inline-block;
  background-color: #FFDC27;
  color: #241E08;
  font-size: 20rpx;
  font-weight: 700;
  padding: 2rpx 8rpx;
  border-radius: 6rpx;
  margin-right: 8rpx;
}

.mitem-title {
  font-size: 26rpx;
  font-weight: 700;
  color: #201E18;
}

.mitem-desc {
  display: block;
  font-size: 21rpx;
  color: #898579;
  margin: 6rpx 0;
}

.mitem-tag {
  display: inline-block;
  font-size: 20rpx;
  color: #ED482F;
  border: 1rpx solid #FFD4CC;
  border-radius: 6rpx;
  padding: 2rpx 8rpx;
  margin-bottom: 10rpx;
}

.grab-btn {
  background-color: #FFDC27;
  color: #241E08;
  font-weight: 700;
  border-radius: 999rpx;
  width: 72rpx;
  height: 46rpx;
  line-height: 46rpx;
  text-align: center;
  font-size: 25rpx;
}

.stepper-sm {
  width: 40rpx;
  height: 40rpx;
  font-size: 28rpx;
}
</style>
