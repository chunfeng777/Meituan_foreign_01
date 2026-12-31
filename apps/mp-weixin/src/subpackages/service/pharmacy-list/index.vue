<template>
  <view class="paper-bg">
    <NavHeader back-title="药房配送" bg-color="#FFE24A" :sticky="true" />
    <PharmacyListView />
    <GlobalSheets />
  </view>
</template>

<script setup lang="ts">
import GlobalSheets from '../../../components/GlobalSheets.vue'
import NavHeader from '../../../components/NavHeader.vue'
import PharmacyListView from '../../../components/PharmacyListView.vue'
</script>
