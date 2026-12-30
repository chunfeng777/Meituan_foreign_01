<template>
  <view class="lemon-hero-bg">
    <NavHeader :show-region="true" :show-help="true" :custom-back="true" @back="navigateToTab(0)" />
    <MineView />
    <MainTabBar :current="4" />
    <GlobalSheets />
  </view>
</template>

<script setup lang="ts">
import GlobalSheets from '../../components/GlobalSheets.vue'
import MainTabBar from '../../components/MainTabBar.vue'
import MineView from '../../components/MineView.vue'
import NavHeader from '../../components/NavHeader.vue'
import { navigateToTab } from '../../stores/app'
</script>
