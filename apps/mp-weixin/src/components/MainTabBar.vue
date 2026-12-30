<template>
  <view class="main-tabbar">
    <view
      v-for="(item, idx) in tabs"
      :key="item.label"
      class="tabbar-item"
      :class="{ 'tabbar-item-active': current === idx }"
      @tap="onSelect(idx as 0 | 1 | 2 | 3 | 4)"
    >
      <image
        class="tabbar-icon"
        :class="{ 'tabbar-icon-active': current === idx }"
        :src="current === idx ? item.activeIcon : item.icon"
        mode="aspectFit"
      />
      <text class="tabbar-label">{{ item.label }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { navigateToTab } from '../stores/app'

const props = defineProps<{
  current: 0 | 1 | 2 | 3 | 4
}>()

const tabs = [
  { label: '首页', icon: '/static/icons/ic-home-muted.svg', activeIcon: '/static/icons/ic-home-active.svg' },
  { label: '团购', icon: '/static/icons/ic-deals-muted.svg', activeIcon: '/static/icons/ic-deals-active.svg' },
  { label: '外卖', icon: '/static/icons/ic-food-muted.svg', activeIcon: '/static/icons/ic-food-active.svg' },
  { label: '本地服务', icon: '/static/icons/ic-local-muted.svg', activeIcon: '/static/icons/ic-local-active.svg' },
  { label: '我的', icon: '/static/icons/ic-mine-muted.svg', activeIcon: '/static/icons/ic-mine-active.svg' },
]

function onSelect(idx: 0 | 1 | 2 | 3 | 4) {
  if (idx === props.current) return
  navigateToTab(idx)
}
</script>

<style scoped>
.main-tabbar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
  display: flex;
  flex-direction: row;
  align-items: center;
  background-color: rgba(255, 255, 255, 0.96);
  border-top: 1rpx solid rgba(36, 29, 9, 0.06);
  box-shadow: 0 -6rpx 22rpx rgba(32, 30, 24, 0.045);
  padding-top: 12rpx;
  padding-bottom: calc(14rpx + env(safe-area-inset-bottom));
}

.tabbar-item {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #827E74;
}

.tabbar-item-active {
  color: #201E18;
  font-weight: 700;
}

.tabbar-icon {
  position: relative;
  z-index: 1;
  width: 46rpx;
  height: 46rpx;
  margin-bottom: 5rpx;
  transition: transform 0.18s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.tabbar-icon-active {
  transform: scale(1.08);
}

.tabbar-label {
  position: relative;
  z-index: 1;
  font-size: 22rpx;
  letter-spacing: 0.2rpx;
  line-height: 1.2;
}
</style>
