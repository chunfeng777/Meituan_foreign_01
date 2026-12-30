<template>
  <view class="market-tabbar">
    <view
      v-for="(item, idx) in tabs"
      :key="item.label"
      class="tabbar-item"
      :class="{ 'tabbar-item-active': current === idx }"
      @tap="$emit('change', idx as 0 | 1 | 2 | 3)"
    >
      <view class="tabbar-icon-wrap">
        <image
          class="tabbar-icon"
          :class="{ 'tabbar-icon-active': current === idx }"
          :src="current === idx ? item.activeIcon : item.icon"
          mode="aspectFit"
        />
        <text v-if="idx === 2 && cartCount > 0" class="tabbar-badge">{{ cartCount }}</text>
      </view>
      <text class="tabbar-label">{{ item.label }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
defineProps<{
  current: 0 | 1 | 2 | 3
  cartCount: number
}>()

defineEmits<{
  (e: 'change', idx: 0 | 1 | 2 | 3): void
}>()

const tabs = [
  { label: '首页', icon: '/static/icons/ic-home-muted.svg', activeIcon: '/static/icons/ic-home-active.svg' },
  { label: '分类', icon: '/static/icons/ic-grid-muted.svg', activeIcon: '/static/icons/ic-grid-active.svg' },
  { label: '购物车', icon: '/static/icons/ic-cart-muted.svg', activeIcon: '/static/icons/ic-cart-active.svg' },
  { label: '我的', icon: '/static/icons/ic-mine-muted.svg', activeIcon: '/static/icons/ic-mine-active.svg' },
]
</script>

<style scoped>
.market-tabbar {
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

.tabbar-icon-wrap {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tabbar-icon {
  width: 46rpx;
  height: 46rpx;
  margin-bottom: 5rpx;
  transition: transform 0.18s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.tabbar-icon-active {
  transform: scale(1.08);
}

.tabbar-badge {
  position: absolute;
  top: -8rpx;
  right: -20rpx;
  min-width: 30rpx;
  height: 30rpx;
  line-height: 30rpx;
  padding: 0 8rpx;
  border-radius: 999rpx;
  background-color: #FF5124;
  color: #FFFFFF;
  font-size: 20rpx;
  font-weight: 700;
  text-align: center;
}

.tabbar-label {
  position: relative;
  z-index: 1;
  font-size: 23rpx;
  line-height: 1.2;
}
</style>
