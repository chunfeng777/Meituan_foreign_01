<template>
  <view class="price-pair">
    <text
      class="price-now"
      :class="{
        'price-now-lg': size === 'lg',
        'price-now-sm': size === 'sm',
        'price-now-text': isNonNumeric,
      }"
    >
      {{ formattedNow }}
    </text>
    <text
      v-if="showOriginal && formattedOriginal"
      class="price-origin"
      :class="{ 'price-origin-sm': size === 'sm' }"
    >
      {{ formattedOriginal }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { formatUsd, isTextPrice } from '../utils/system'

const props = withDefaults(
  defineProps<{
    price: number | string
    originalPrice?: number
    count?: number
    size?: 'sm' | 'md' | 'lg'
    showOriginal?: boolean
  }>(),
  {
    count: 1,
    size: 'md',
    showOriginal: true,
  },
)

const isNonNumeric = computed(() => isTextPrice(props.price))

const formattedNow = computed(() => {
  if (typeof props.price === 'number') {
    return formatUsd(props.price * props.count)
  }
  return props.price
})

const formattedOriginal = computed(() => {
  if (typeof props.price !== 'number' || !props.originalPrice) return ''
  return formatUsd(props.originalPrice * props.count)
})
</script>

<style scoped>
.price-pair {
  display: inline-flex;
  flex-direction: row;
  align-items: baseline;
  gap: 8rpx;
  white-space: nowrap;
}

.price-now {
  color: #F0441C;
  font-family: "Plus Jakarta Sans", "DIN Alternate", "SF Pro Rounded", "SF Pro Display", -apple-system, sans-serif;
  font-variant-numeric: tabular-nums;
  font-size: 34rpx;
  font-weight: 800;
  letter-spacing: -0.8rpx;
}

.price-now-sm {
  font-size: 30rpx;
}

.price-now-lg {
  font-size: 54rpx;
}

.price-now-text {
  font-family: inherit;
  color: #6B5314;
  background-color: #FFF5CC;
  font-size: 23rpx;
  font-weight: 700;
  letter-spacing: 0.2rpx;
  padding: 5rpx 14rpx;
  border-radius: 10rpx;
}

.price-origin {
  color: #9A968E;
  font-family: "Plus Jakarta Sans", "DIN Alternate", sans-serif;
  font-variant-numeric: tabular-nums;
  font-size: 22rpx;
  font-weight: 400;
  text-decoration: line-through;
}

.price-origin-sm {
  font-size: 20rpx;
}
</style>
