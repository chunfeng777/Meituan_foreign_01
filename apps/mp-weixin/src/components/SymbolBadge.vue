<template>
  <view
    class="symbol-badge"
    :style="{
      width: size + 'rpx',
      height: size + 'rpx',
      borderRadius: Math.round(size * 0.34) + 'rpx',
      background: `linear-gradient(145deg, ${color}14 0%, ${color}29 100%)`,
      border: `1.5rpx solid ${color}26`,
      boxShadow: `0 8rpx 18rpx -6rpx ${color}42, inset 0 2rpx 3rpx rgba(255, 255, 255, 0.88)`,
    }"
  >
    <image
      class="symbol-icon"
      :style="{ width: Math.round(size * 0.68) + 'rpx', height: Math.round(size * 0.68) + 'rpx' }"
      :src="icon"
      mode="aspectFit"
    />
  </view>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    icon: string
    color: string
    size?: number
  }>(),
  {
    size: 82,
  },
)
</script>

<style scoped>
.symbol-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: transform 0.16s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.symbol-badge:active {
  transform: scale(0.93);
}

.symbol-icon {
  display: block;
}
</style>
