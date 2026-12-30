<template>
  <view v-if="item" class="paper-bg">
    <NavHeader back-title="服务详情" bg-color="#FFDF28" :sticky="true" />

    <!-- 大图 -->
    <view class="hero-wrap" @tap="previewImg">
      <image class="hero-img" :src="item.image" mode="aspectFill" />
    </view>

    <!-- 价格与标题 -->
    <view class="card-box">
      <view class="flex-between">
        <PricePair :price="item.price" :show-original="false" size="lg" />
        <text class="sub-text">{{ catName }}</text>
      </view>
      <text class="detail-title">{{ item.title }}</text>
      <text class="detail-sub">{{ item.subtitle }}</text>
    </view>

    <!-- 商家位置 -->
    <view class="card-box">
      <view class="flex-row merchant-row">
        <image class="pin-ic" src="/static/icons/ic-pin.svg" mode="aspectFit" />
        <text class="merchant-name">{{ item.merchantName }}</text>
      </view>
      <text class="sub-text">索马里南部 · {{ zoneName }}</text>
    </view>

    <!-- 服务详情（展示型：无加购与下单） -->
    <view class="card-box">
      <text class="box-h3">服务详情</text>
      <text class="desc-body">{{ item.description }}</text>
      <text class="sub-text safety-tip">请与商家确认详情，线下交易请注意安全。</text>
    </view>

    <view class="safe-dock-spacer" />

    <!-- 底部联系商家按钮 -->
    <view class="contact-dock">
      <view class="btn-primary btn-wide" @tap="openContact">联系商家</view>
    </view>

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
import { appStore } from '../../../stores/app'

const itemId = ref(0)
const tiles = appApi.getHomeTiles()

onLoad((query) => {
  if (query && query.id !== undefined) {
    itemId.value = Number(query.id) || 0
  }
})

const item = computed(() => appApi.getItemById(itemId.value))
const catName = computed(() =>
  item.value ? tiles.categories[item.value.categoryId] || '本地服务' : '',
)
const zoneName = computed(() =>
  item.value ? tiles.zones[item.value.zoneId] || '海滨区' : '海滨区',
)

function previewImg() {
  if (item.value) uni.previewImage({ urls: [item.value.image] })
}

function openContact() {
  if (item.value) {
    appStore.contactTargetItemId = item.value.id
  }
}
</script>

<style scoped>
.hero-wrap {
  padding: 20rpx 27rpx 0;
}

.hero-img {
  width: 100%;
  height: 460rpx;
  border-radius: 36rpx;
  background-color: #FFFFFF;
}

.detail-title {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
  color: #201E18;
  margin: 14rpx 0 8rpx;
}

.detail-sub {
  display: block;
  font-size: 27rpx;
  color: #5B574D;
}

.merchant-row {
  gap: 10rpx;
  margin-bottom: 8rpx;
}

.pin-ic {
  width: 34rpx;
  height: 34rpx;
}

.merchant-name {
  font-size: 31rpx;
  font-weight: 700;
}

.box-h3 {
  display: block;
  font-size: 31rpx;
  font-weight: 700;
  margin-bottom: 12rpx;
}

.desc-body {
  display: block;
  font-size: 28rpx;
  line-height: 1.65;
  color: #201E18;
}

.safety-tip {
  display: block;
  margin-top: 16rpx;
}

.contact-dock {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  background-color: #FFFFFF;
  border-top: 1rpx solid #EBEAE4;
  padding: 16rpx 28rpx calc(18rpx + env(safe-area-inset-bottom));
}
</style>
