<template>
  <view
    class="qr-frame"
    :style="{ width: size + 'rpx', height: size + 'rpx', padding: padding + 'rpx' }"
  >
    <view class="qr-grid" :style="{ gridTemplateColumns: `repeat(${matrix.length}, 1fr)` }">
      <view
        v-for="(dark, idx) in flatCells"
        :key="idx"
        class="qr-cell"
        :class="{ 'qr-cell-dark': dark }"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { generateQrMatrix } from '../utils/qrcode'

const props = withDefaults(
  defineProps<{
    text: string
    size?: number
    padding?: number
  }>(),
  {
    size: 320,
    padding: 20,
  },
)

const matrix = computed(() => generateQrMatrix(props.text))
const flatCells = computed(() => matrix.value.flat())
</script>

<style scoped>
.qr-frame {
  background-color: #FFFFFF;
  border-radius: 16rpx;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.qr-grid {
  width: 100%;
  height: 100%;
  display: grid;
}

.qr-cell {
  width: 100%;
  height: 100%;
  background-color: #FFFFFF;
}

.qr-cell-dark {
  background-color: #171612;
}
</style>
