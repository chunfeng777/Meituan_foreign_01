<template>
  <HalfSheet :visible="visible && !!dish" title="选择规格" @close="$emit('close')">
    <view v-if="dish" class="spec-body">
      <view class="spec-item-head">
        <image class="spec-thumb" :src="dish.image" mode="aspectFill" />
        <view class="spec-meta">
          <text class="spec-name">{{ dish.title }}</text>
          <PricePair :price="dish.price" :original-price="dish.originalPrice" />
          <text class="spec-chosen">已选　{{ selectedText }}</text>
        </view>
      </view>

      <view v-for="(group, gIdx) in specGroups" :key="group.name" class="spec-group">
        <view class="spec-group-title">
          <text class="spec-group-name">{{ group.name }}</text>
          <text class="spec-group-req">必选</text>
        </view>
        <view class="spec-opts">
          <view
            v-for="opt in group.options"
            :key="opt"
            class="spec-opt-btn"
            :class="{ 'spec-opt-on': selected[gIdx] === opt }"
            @tap="selectOption(gIdx, opt)"
          >
            {{ opt }}
          </view>
        </view>
      </view>

      <text v-if="existingQty > 0" class="spec-hint">
        购物车已有 {{ existingQty }} 份，所选规格将应用于全部同款。
      </text>

      <view class="spec-end">
        <view class="flex-between">
          <text class="spec-qty-label">购买数量</text>
          <view class="stepper">
            <view
              class="stepper-btn stepper-btn-light"
              :class="{ 'stepper-btn-disabled': qty <= 1 }"
              @tap="changeQty(-1)"
            >
              −
            </view>
            <text class="stepper-val">{{ qty }}</text>
            <view
              class="stepper-btn"
              :class="{ 'stepper-btn-disabled': qty >= 99 }"
              @tap="changeQty(1)"
            >
              +
            </view>
          </view>
        </view>
        <view class="btn-primary btn-wide spec-submit" @tap="confirmAdd">
          加入购物车　{{ formatUsd(Number(dish.price) * qty) }}
        </view>
      </view>
    </view>
  </HalfSheet>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { appApi } from '../api'
import { appStore, changeItemQty, getItemQty } from '../stores/app'
import { formatUsd } from '../utils/system'
import HalfSheet from './HalfSheet.vue'
import PricePair from './PricePair.vue'

const props = defineProps<{
  visible: boolean
  dishId: number | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'added', qty: number): void
}>()

const qty = ref(1)
const selected = ref<string[]>([])

const dish = computed(() => (props.dishId !== null ? appApi.getItemById(props.dishId) : undefined))
const specGroups = computed(() => (props.dishId !== null ? appApi.getDishSpecs(props.dishId) : []))
const existingQty = computed(() =>
  dish.value ? getItemQty(dish.value.merchantId, dish.value.id) : 0,
)
const selectedText = computed(() => selected.value.join(' / '))

watch(
  () => [props.visible, props.dishId] as const,
  ([vis, id]) => {
    if (!vis || id === null) return
    qty.value = 1
    const groups = appApi.getDishSpecs(id)
    const oldParts = (appStore.dishFlavors[id] || '').split(' / ')
    selected.value = groups.map((g, idx) =>
      g.options.includes(oldParts[idx]) ? oldParts[idx] : g.options[0],
    )
  },
  { immediate: true },
)

function selectOption(gIdx: number, opt: string) {
  selected.value[gIdx] = opt
}

function changeQty(delta: number) {
  qty.value = Math.min(99, Math.max(1, qty.value + delta))
}

function confirmAdd() {
  if (!dish.value) return
  appStore.dishFlavors[dish.value.id] = selected.value.join(' / ')
  changeItemQty(dish.value.merchantId, dish.value.id, qty.value)
  uni.showToast({ title: `已加入购物车 · ${qty.value} 份`, icon: 'none' })
  emit('added', qty.value)
  emit('close')
}
</script>

<style scoped>
.spec-item-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 22rpx;
  padding: 12rpx 0 24rpx;
  border-bottom: 1rpx solid #EEEEEE;
}

.spec-thumb {
  width: 160rpx;
  height: 160rpx;
  border-radius: 22rpx;
  flex-shrink: 0;
  background-color: #F3F2EC;
}

.spec-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.spec-name {
  font-size: 34rpx;
  font-weight: 700;
  color: #201E18;
}

.spec-chosen {
  font-size: 24rpx;
  color: #898579;
}

.spec-group {
  margin-top: 28rpx;
}

.spec-group-title {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.spec-group-name {
  font-size: 29rpx;
  font-weight: 700;
  color: #201E18;
}

.spec-group-req {
  font-size: 22rpx;
  color: #8C8575;
}

.spec-opts {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 16rpx;
}

.spec-opt-btn {
  flex: 1;
  min-width: 140rpx;
  text-align: center;
  background-color: #F6F6F5;
  border: 2rpx solid transparent;
  border-radius: 16rpx;
  padding: 18rpx 12rpx;
  font-size: 26rpx;
  color: #201E18;
}

.spec-opt-on {
  background-color: #FFF7CE;
  border-color: #F1C700;
  font-weight: 700;
  color: #4A3700;
}

.spec-hint {
  display: block;
  margin-top: 20rpx;
  font-size: 25rpx;
  color: #76736B;
}

.spec-end {
  margin-top: 32rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #F0F0EC;
}

.spec-qty-label {
  font-size: 29rpx;
  font-weight: 700;
  color: #201E18;
}

.spec-submit {
  margin-top: 24rpx;
}
</style>
