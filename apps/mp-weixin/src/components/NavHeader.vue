<template>
  <view
    class="nav-header-wrap"
    :class="{ 'nav-header-sticky': sticky }"
    :style="{
      paddingTop: metrics.statusBarHeight + 'px',
      backgroundColor: bgColor,
    }"
  >
    <view
      class="nav-header-bar"
      :style="{
        height: metrics.navBarHeight + 'px',
        paddingRight: metrics.capsuleRightInset + 'px',
      }"
    >
      <view v-if="showBack" class="nav-back-btn" @tap="handleBack">
        <image class="nav-icon" src="/static/icons/ic-back.svg" mode="aspectFit" />
        <text v-if="backTitle" class="nav-back-title">{{ backTitle }}</text>
      </view>

      <slot name="center">
        <view v-if="showRegion" class="nav-region-btn" @tap="handleRegionTap">
          <image class="nav-icon-sm" src="/static/icons/ic-pin.svg" mode="aspectFit" />
          <text class="nav-region-text">索马里南部 ﹀</text>
        </view>
        <text v-else-if="title && !backTitle" class="nav-title">{{ title }}</text>
      </slot>

      <view class="nav-right">
        <slot name="right">
          <view v-if="showHelp" class="nav-help-btn" @tap="openSupport">
            <image class="nav-icon-sm" src="/static/icons/ic-headset.svg" mode="aspectFit" />
            <text class="nav-help-text">客服</text>
          </view>
        </slot>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { appStore } from '../stores/app'
import { getSafeHeaderMetrics } from '../utils/system'

const props = withDefaults(
  defineProps<{
    title?: string
    backTitle?: string
    showBack?: boolean
    showRegion?: boolean
    showHelp?: boolean
    bgColor?: string
    sticky?: boolean
    customBack?: boolean
  }>(),
  {
    title: '',
    backTitle: '',
    showBack: true,
    showRegion: false,
    showHelp: true,
    bgColor: 'transparent',
    sticky: false,
    customBack: false,
  },
)

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'regionTap'): void
}>()

const metrics = getSafeHeaderMetrics()

function handleBack() {
  if (props.customBack) {
    emit('back')
    return
  }
  const pages = getCurrentPages()
  if (pages.length > 1) {
    uni.navigateBack()
  } else {
    uni.reLaunch({ url: '/pages/index/index' })
  }
}

function handleRegionTap() {
  emit('regionTap')
  uni.showModal({
    title: '当前服务范围',
    content: '当前仅支持索马里南部地区（演示区域）。',
    showCancel: false,
    confirmText: '知道了',
  })
}

function openSupport() {
  appStore.supportFaqIndex = -1
  appStore.showSupportSheet = true
}
</script>

<style scoped>
.nav-header-wrap {
  width: 100%;
  z-index: 30;
}

.nav-header-sticky {
  position: sticky;
  top: 0;
}

.nav-header-bar {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding-left: 20rpx;
  gap: 10rpx;
}

.nav-back-btn {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 6rpx;
  min-width: 56rpx;
  height: 64rpx;
  flex-shrink: 0;
}

.nav-back-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #201E18;
  white-space: nowrap;
}

.nav-region-btn {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8rpx;
  flex-shrink: 0;
}

.nav-region-text {
  font-size: 31rpx;
  font-weight: 700;
  color: #201E18;
}

.nav-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #201E18;
}

.nav-right {
  margin-left: auto;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 14rpx;
}

.nav-help-btn {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 6rpx;
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  background-color: rgba(255, 255, 255, 0.52);
}

.nav-help-text {
  font-size: 25rpx;
  font-weight: 700;
  color: #201E18;
}

.nav-icon {
  width: 38rpx;
  height: 38rpx;
}

.nav-icon-sm {
  width: 34rpx;
  height: 34rpx;
}
</style>
