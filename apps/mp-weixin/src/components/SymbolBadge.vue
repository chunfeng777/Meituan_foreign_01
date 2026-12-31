<template>
  <view
    class="symbol-badge"
    :style="{
      width: size + 'rpx',
      height: size + 'rpx',
    }"
  >
    <image
      class="symbol-icon"
      :style="{ width: Math.round(size * 0.94) + 'rpx', height: Math.round(size * 0.94) + 'rpx' }"
      :src="icon"
      mode="aspectFit"
    />
  </view>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    icon: string
    color?: string
    size?: number
  }>(),
  {
    color: '',
    size: 80,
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
  transform: scale(0.92);
}

.symbol-icon {
  display: block;
}
</style>
