<template>
  <view v-if="visible" class="sheet-mask" @tap="onMaskTap" @touchmove.stop.prevent="noop">
    <view class="sheet-panel" :class="{ 'sheet-panel-flush': flush }" @tap.stop="noop">
      <view class="sheet-head" :class="{ 'sheet-head-center': centerTitle }">
        <text class="sheet-title">{{ title }}</text>
        <view class="sheet-close" @tap="$emit('close')">
          <text class="sheet-close-x">×</text>
        </view>
      </view>
      <scroll-view scroll-y class="sheet-body" :style="{ maxHeight: maxHeight }">
        <slot />
      </scroll-view>
    </view>
  </view>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    visible: boolean
    title: string
    maxHeight?: string
    centerTitle?: boolean
    flush?: boolean
  }>(),
  {
    maxHeight: '72vh',
    centerTitle: false,
    flush: false,
  },
)

const emit = defineEmits<{
  (e: 'close'): void
}>()

function onMaskTap() {
  emit('close')
}

function noop() {
  // prevent background scroll
}
</script>

<style scoped>
.sheet-mask {
  position: fixed;
  inset: 0;
  z-index: 90;
  background-color: rgba(10, 39, 39, 0.38);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.sheet-panel {
  width: 100%;
  background-color: #FFFFFF;
  border-radius: 44rpx 44rpx 0 0;
  padding: 24rpx 36rpx calc(36rpx + env(safe-area-inset-bottom));
  animation: sheetRise 0.2s ease-out;
}

.sheet-panel-flush {
  padding: 0 0 calc(36rpx + env(safe-area-inset-bottom));
}

@keyframes sheetRise {
  from {
    transform: translateY(25%);
    opacity: 0.7;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.sheet-head {
  position: relative;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18rpx;
}

.sheet-panel-flush .sheet-head {
  padding: 28rpx 36rpx 20rpx;
  margin-bottom: 0;
}

.sheet-head-center {
  justify-content: center;
}

.sheet-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #201E18;
}

.sheet-close {
  position: absolute;
  right: 0;
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sheet-panel-flush .sheet-close {
  right: 20rpx;
}

.sheet-close-x {
  font-size: 48rpx;
  color: #777777;
  line-height: 1;
}

.sheet-body {
  width: 100%;
}
</style>
