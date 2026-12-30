<template>
  <view class="zero-wrap">
    <image class="zero-img" src="/static/icons/empty-orders.svg" mode="aspectFit" />
    <text class="zero-title">{{ titleText }}</text>
    <text class="zero-desc">{{ descText }}</text>
    <view class="btn-primary zero-btn" @tap="$emit('action')">
      {{ btnText }}
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { OrderChannelKind } from '../types/domain'

const props = defineProps<{
  orderType: OrderChannelKind
  searchText: string
}>()

defineEmits<{
  (e: 'action'): void
}>()

const channels = ['全部', '团购', '美食外卖', '超市便利', '药房配送']
const hints = [
  '下单后，可以在这里查看订单进度',
  '购买团购套餐后，可在这里查看到店券',
  '点餐后，可以在这里查看备餐和送达进度',
  '选购日用品后，可以在这里查看配送进度',
  '提交订单后，可以在这里查看药房配送进度',
]
const actions = ['去首页逛逛', '逛逛团购', '去点外卖', '逛逛超市', '查看药房']

const titleText = computed(() => {
  if (props.searchText) return '没有找到相关订单'
  if (props.orderType > 0) return `暂无${channels[props.orderType]}订单`
  return '还没有订单'
})

const descText = computed(() => {
  if (props.searchText) return '换个关键词，或清除搜索查看当前分类'
  return hints[props.orderType]
})

const btnText = computed(() => {
  if (props.searchText) return '清除搜索'
  return actions[props.orderType]
})
</script>

<style scoped>
.zero-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 120rpx 40rpx 60rpx;
}

.zero-img {
  width: 248rpx;
  height: 196rpx;
}

.zero-title {
  font-size: 36rpx;
  font-weight: 700;
  color: #201E18;
  margin-top: 30rpx;
  margin-bottom: 10rpx;
}

.zero-desc {
  font-size: 26rpx;
  color: #79776F;
  margin-bottom: 38rpx;
}

.zero-btn {
  padding: 22rpx 60rpx;
  font-size: 28rpx;
}
</style>
