<template>
  <!-- 1. 全部服务半屏弹窗（V2.23） -->
  <HalfSheet
    :visible="appStore.showServiceDirectory"
    title="全部服务"
    :center-title="true"
    :flush="true"
    max-height="78vh"
    @close="appStore.showServiceDirectory = false"
  >
    <view class="service-dir">
      <view
        v-for="(group, gIdx) in homeTiles.directoryGroups"
        :key="group.title"
        class="dir-section"
        :class="{ 'dir-section-border': gIdx > 0 }"
      >
        <view class="dir-heading">
          <view class="dir-bar" />
          <text class="dir-title">{{ group.title }}</text>
        </view>
        <view class="dir-grid">
          <view
            v-for="tile in group.items"
            :key="tile.name"
            class="dir-tile"
            @tap="onDirectoryTileTap(tile)"
          >
            <SymbolBadge :icon="tile.icon" :color="tile.color" :size="78" />
            <text class="dir-tile-name">{{ tile.name }}</text>
          </view>
        </view>
      </view>
    </view>
  </HalfSheet>

  <!-- 2. 联系商家半屏弹窗（支持 5 种渠道） -->
  <HalfSheet
    :visible="appStore.contactTargetItemId !== null"
    :title="contactSheetTitle"
    @close="closeContact"
  >
    <view v-if="contactSubView === null" class="contact-list">
      <view
        v-for="(ch, idx) in contactChannels"
        :key="ch.label"
        class="sheet-option"
        @tap="onSelectContactChannel(idx)"
      >
        <image class="sheet-opt-icon" :src="ch.icon" mode="aspectFit" />
        <text class="sheet-opt-label">{{ ch.label }}</text>
        <text class="sheet-opt-arrow">›</text>
      </view>
      <text class="contact-hint">演示商家 · 不会发起真实联系</text>
    </view>

    <view v-else class="contact-sub">
      <view v-if="contactSubView === 2" class="demo-qr-wrap">
        <QrCodeBox text="DEMO-WECHAT-CONTACT-01" :size="280" />
      </view>
      <text v-else class="demo-phone">+252 ••• •• 018</text>
      <text class="sub-text contact-sub-hint">
        {{ contactSubView === 2 ? '示例图案，无法扫码' : '原型预览，不会连接真实号码' }}
      </text>
      <view class="btn-primary btn-wide contact-back-btn" @tap="contactSubView = null">
        返回联系方式
      </view>
    </view>
  </HalfSheet>

  <!-- 3. 平台客服半屏弹窗 -->
  <HalfSheet
    :visible="appStore.showSupportSheet"
    title="平台客服"
    @close="closeSupport"
  >
    <view v-if="appStore.supportFaqIndex < 0">
      <text class="sub-text support-sub">常见问题 · 模拟客服</text>
      <view
        v-for="(faq, idx) in faqs"
        :key="faq.q"
        class="sheet-option"
        @tap="appStore.supportFaqIndex = idx"
      >
        <text class="sheet-opt-label">{{ faq.q }}</text>
        <text class="sheet-opt-arrow">›</text>
      </view>
    </view>
    <view v-else>
      <view class="faq-answer-box">
        <text class="faq-answer-text">{{ faqs[appStore.supportFaqIndex]?.a }}</text>
      </view>
      <view class="btn-primary btn-wide" @tap="appStore.supportFaqIndex = -1">
        其他问题
      </view>
    </view>
  </HalfSheet>

  <!-- 4. 收货地址选择弹窗 -->
  <HalfSheet
    :visible="appStore.showAddressSheet"
    title="选择收货地址"
    @close="appStore.showAddressSheet = false"
  >
    <view
      v-for="(addr, idx) in addresses"
      :key="addr"
      class="sheet-option"
      @tap="selectAddress(idx)"
    >
      <text class="sheet-opt-label" :class="{ 'sheet-opt-active': appStore.addressIndex === idx }">
        {{ addr }}
      </text>
      <image
        v-if="appStore.addressIndex === idx"
        class="sheet-check-icon"
        src="/static/icons/ic-check.svg"
        mode="aspectFit"
      />
      <text v-else class="sheet-opt-arrow">›</text>
    </view>
  </HalfSheet>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { appApi } from '../api'
import {
  appStore,
  navigateToLocalCategory,
  navigateToMarketHome,
  navigateToTab,
} from '../stores/app'
import type { SymbolItem } from '../types/domain'
import HalfSheet from './HalfSheet.vue'
import QrCodeBox from './QrCodeBox.vue'
import SymbolBadge from './SymbolBadge.vue'

const homeTiles = appApi.getHomeTiles()
const faqs = appApi.getSupportFaqs()
const addresses = appApi.getAddresses()

const contactSubView = ref<number | null>(null)

const contactChannels = [
  { label: '拨打电话', icon: '/static/icons/ic-phone-gold.svg' },
  { label: '复制微信号', icon: '/static/icons/ic-copy-gold.svg' },
  { label: '微信二维码', icon: '/static/icons/ic-qrcode-gold.svg' },
  { label: 'WhatsApp 联系', icon: '/static/icons/ic-whatsapp-gold.svg' },
  { label: '平台客服', icon: '/static/icons/ic-headset-gold.svg' },
]

const contactSheetTitle = computed(() => {
  if (contactSubView.value !== null) {
    return ['拨打电话', '', '微信二维码', 'WhatsApp 联系'][contactSubView.value] || '联系商家'
  }
  const item =
    appStore.contactTargetItemId !== null
      ? appApi.getItemById(appStore.contactTargetItemId)
      : undefined
  return item?.merchantName || '联系商家'
})

function onDirectoryTileTap(tile: SymbolItem) {
  appStore.showServiceDirectory = false
  if (tile.action === 'deals') {
    navigateToTab(1)
  } else if (tile.action === 'food') {
    navigateToTab(2)
  } else if (tile.action === 'market') {
    navigateToMarketHome()
  } else if (tile.action === 'pharmacy') {
    uni.navigateTo({ url: '/subpackages/service/pharmacy-list/index' })
  } else if (tile.action === 'local' && tile.categoryId !== undefined) {
    navigateToLocalCategory(tile.categoryId)
  }
}

function closeContact() {
  appStore.contactTargetItemId = null
  contactSubView.value = null
}

function onSelectContactChannel(idx: number) {
  if (idx === 4) {
    closeContact()
    appStore.supportFaqIndex = -1
    appStore.showSupportSheet = true
    return
  }
  if (idx === 1) {
    uni.setClipboardData({
      data: 'DEMO_SERVICE_01',
      success: () => uni.showToast({ title: '已复制演示微信号', icon: 'none' }),
    })
    return
  }
  contactSubView.value = idx
}

function closeSupport() {
  appStore.showSupportSheet = false
  appStore.supportFaqIndex = -1
}

function selectAddress(idx: number) {
  appStore.addressIndex = idx
  appStore.showAddressSheet = false
  uni.showToast({ title: '已切换收货地址', icon: 'none' })
}
</script>

<style scoped>
.service-dir {
  padding-bottom: 16rpx;
}

.dir-section {
  padding: 22rpx 30rpx 30rpx;
}

.dir-section-border {
  border-top: 1rpx solid #F3F3EF;
  padding-top: 30rpx;
}

.dir-heading {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 24rpx;
  padding-left: 8rpx;
}

.dir-bar {
  width: 9rpx;
  height: 28rpx;
  border-radius: 999rpx;
  background-color: #FFDC27;
}

.dir-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #201E18;
}

.dir-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  row-gap: 24rpx;
}

.dir-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.dir-tile-name {
  font-size: 25rpx;
  font-weight: 500;
  color: #27241D;
}

.sheet-option {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: 26rpx 0;
  border-bottom: 1rpx solid #EFEEE7;
}

.sheet-opt-icon {
  width: 38rpx;
  height: 38rpx;
  flex-shrink: 0;
}

.sheet-opt-label {
  flex: 1;
  font-size: 30rpx;
  color: #201E18;
}

.sheet-opt-active {
  font-weight: 700;
}

.sheet-opt-arrow {
  font-size: 34rpx;
  color: #998E77;
}

.sheet-check-icon {
  width: 34rpx;
  height: 34rpx;
}

.contact-hint {
  display: block;
  margin-top: 20rpx;
  font-size: 24rpx;
  color: #898579;
}

.contact-sub {
  text-align: center;
  padding: 20rpx 0 8rpx;
}

.demo-qr-wrap {
  display: flex;
  justify-content: center;
  margin: 16rpx 0 24rpx;
}

.demo-phone {
  display: block;
  font-size: 42rpx;
  font-weight: 700;
  color: #201E18;
  margin: 24rpx 0 12rpx;
}

.contact-sub-hint {
  display: block;
  margin-bottom: 32rpx;
}

.contact-back-btn {
  margin-top: 12rpx;
}

.support-sub {
  display: block;
  margin-bottom: 8rpx;
}

.faq-answer-box {
  background-color: #F7F7F4;
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 28rpx;
}

.faq-answer-text {
  font-size: 29rpx;
  line-height: 1.7;
  color: #201E18;
}
</style>

