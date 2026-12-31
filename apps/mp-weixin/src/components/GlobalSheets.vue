<template>
  <!-- 1. 全部服务半屏弹窗（V2.23） -->
  <HalfSheet
    :visible="appStore.showServiceDirectory"
    title="全部服务"
    :center-title="true"
    :flush="true"
    max-height="78vh"
    @close="appStore.showServiceDirectory = false"
  >
    <view class="service-dir">
      <view
        v-for="(group, gIdx) in homeTiles.directoryGroups"
        :key="group.title"
        class="dir-section"
        :class="{ 'dir-section-border': gIdx > 0 }"
      >
        <view class="dir-heading">
          <view class="dir-bar" />
          <text class="dir-title">{{ group.title }}</text>
        </view>
        <view class="dir-grid">
          <view
            v-for="tile in group.items"
            :key="tile.name"
            class="dir-tile"
            @tap="onDirectoryTileTap(tile)"
          >
            <SymbolBadge :icon="tile.icon" :color="tile.color" :size="78" />
            <text class="dir-tile-name">{{ tile.name }}</text>
          </view>
        </view>
      </view>
    </view>
  </HalfSheet>

  <!-- 2. 联系商家半屏弹窗（支持 5 种渠道） -->
  <HalfSheet
    :visible="appStore.contactTargetItemId !== null"
    :title="contactSheetTitle"
    @close="closeContact"
  >
    <view v-if="contactSubView === null" class="contact-list">
      <view
        v-for="(ch, idx) in contactChannels"
        :key="ch.label"
        class="sheet-option"
        @tap="onSelectContactChannel(idx)"
      >
        <image class="sheet-opt-icon" :src="ch.icon" mode="aspectFit" />
        <text class="sheet-opt-label">{{ ch.label }}</text>
        <text class="sheet-opt-arrow">›</text>
      </view>
      <text class="contact-hint">演示商家 · 不会发起真实联系</text>
    </view>

    <view v-else class="contact-sub">
      <view v-if="contactSubView === 2" class="demo-qr-wrap">
        <QrCodeBox text="DEMO-WECHAT-CONTACT-01" :size="280" />
      </view>
      <text v-else class="demo-phone">+252 ••• •• 018</text>
      <text class="sub-text contact-sub-hint">
        {{ contactSubView === 2 ? '示例图案，无法扫码' : '原型预览，不会连接真实号码' }}
      </text>
      <view class="btn-primary btn-wide contact-back-btn" @tap="contactSubView = null">
        返回联系方式
      </view>
    </view>
  </HalfSheet>

  <!-- 3. 平台客服半屏弹窗（含常见问题 + 在线客服对话） -->
  <HalfSheet
    :visible="appStore.showSupportSheet"
    :title="supportMode === 'chat' ? '在线客服' : '平台客服'"
    @close="closeSupport"
  >
    <!-- 常见问题列表 -->
    <view v-if="supportMode === 'faq' && appStore.supportFaqIndex < 0">
      <text class="sub-text support-sub">常见问题 · 模拟客服</text>
      <view
        v-for="(faq, idx) in faqs"
        :key="faq.q"
        class="sheet-option"
        @tap="appStore.supportFaqIndex = idx"
      >
        <text class="sheet-opt-label">{{ faq.q }}</text>
        <text class="sheet-opt-arrow">›</text>
      </view>

      <!-- 在线客服入口卡片（预留跳转微信服务号实时对话） -->
      <view class="online-entry" @tap="handleOnlineServiceTap">
        <view class="online-entry-left">
          <view class="online-avatar-wrap">
            <image class="online-avatar" src="/static/images/camel.png" mode="aspectFit" />
            <view class="online-dot" />
          </view>
          <view>
            <text class="online-title">在线客服</text>
            <text class="sub-text online-sub">跳转微信服务号 · 与平台客服实时对话</text>
          </view>
        </view>
        <!-- #ifdef MP-WEIXIN -->
        <button
          v-if="!csConfig?.enabled"
          class="btn-primary online-go-btn"
          open-type="contact"
          @tap.stop="noop"
        >
          立即对话
        </button>
        <view v-else class="btn-primary online-go-btn">立即对话</view>
        <!-- #endif -->
        <!-- #ifndef MP-WEIXIN -->
        <view class="btn-primary online-go-btn">立即对话</view>
        <!-- #endif -->
      </view>
    </view>

    <!-- 常见问题详情 -->
    <view v-else-if="supportMode === 'faq'">
      <view class="faq-answer-box">
        <text class="faq-answer-text">{{ faqs[appStore.supportFaqIndex]?.a }}</text>
      </view>
      <view class="faq-actions">
        <view class="btn-plain faq-act-half" @tap="appStore.supportFaqIndex = -1">其他问题</view>
        <view class="btn-primary faq-act-half" @tap="handleOnlineServiceTap">跳转在线客服</view>
      </view>
    </view>

    <!-- 微信服务号跳转预留确认页 -->
    <view v-else-if="supportMode === 'wx-bridge'" class="wx-bridge-panel">
      <view class="wx-bridge-card">
        <view class="wx-bridge-badge">微信服务号实时对话 · 预留接口</view>
        <text class="wx-bridge-name">{{ csConfig?.serviceAccountName || '索马里兰华人生活圈服务号' }}</text>
        <text class="sub-text wx-bridge-desc">
          正式上线后，点击将通过接口自动拉起微信服务号 / 微信客服会话，与平台中文客服进行实时一对一沟通。
        </text>
        <view class="wx-bridge-meta">
          <text class="wx-meta-row">预留接口：GET /app/customer-service/config</text>
          <text class="wx-meta-row">接入方式：小程序 wx.openCustomerServiceChat / 服务号会话链接</text>
        </view>
      </view>
      <view class="btn-primary btn-wide" @tap="openOnlineChat">进入模拟对话体验</view>
      <view class="btn-plain btn-wide wx-bridge-back" @tap="supportMode = 'faq'">返回常见问题</view>
    </view>

    <!-- 在线客服对话界面 -->
    <view v-else class="chat-panel">
      <view class="flex-between chat-bar">
        <view class="flex-row chat-agent">
          <view class="online-dot-inline" />
          <text class="chat-agent-name">索马里兰中文客服 · 在线</text>
        </view>
        <text class="chat-back-faq" @tap="supportMode = 'faq'">常见问题</text>
      </view>

      <scroll-view scroll-y class="chat-messages" :scroll-top="chatScrollTop">
        <view
          v-for="(msg, idx) in chatMessages"
          :key="idx"
          class="chat-row"
          :class="msg.role === 'user' ? 'chat-row-user' : 'chat-row-bot'"
        >
          <view class="chat-bubble" :class="msg.role === 'user' ? 'bubble-user' : 'bubble-bot'">
            <text class="chat-text">{{ msg.text }}</text>
            <text class="chat-time">{{ msg.time }}</text>
          </view>
        </view>
      </scroll-view>

      <!-- 快捷提问胶囊 -->
      <scroll-view scroll-x class="chat-quick-scroll" :show-scrollbar="false">
        <view class="chat-quick-row">
          <view
            v-for="q in quickQuestions"
            :key="q"
            class="chat-quick-pill"
            @tap="sendChatMessage(q)"
          >
            {{ q }}
          </view>
        </view>
      </scroll-view>

      <!-- 输入与发送 -->
      <view class="chat-input-bar">
        <input
          v-model="chatInput"
          class="chat-input"
          type="text"
          confirm-type="send"
          placeholder="请输入您的问题..."
          placeholder-style="color:#8C887D"
          @confirm="sendChatMessage()"
        />
        <view
          class="btn-primary chat-send-btn"
          :class="{ 'btn-primary-disabled': !chatInput.trim() }"
          @tap="sendChatMessage()"
        >
          发送
        </view>
      </view>
      <text class="chat-demo-tip">演示在线客服 · 正式版可接入微信原生客服会话</text>
    </view>
  </HalfSheet>

  <!-- 4. 收货地址选择弹窗 -->
  <HalfSheet
    :visible="appStore.showAddressSheet"
    title="选择收货地址"
    @close="appStore.showAddressSheet = false"
  >
    <view
      v-for="(addr, idx) in addresses"
      :key="addr"
      class="sheet-option"
      @tap="selectAddress(idx)"
    >
      <text class="sheet-opt-label" :class="{ 'sheet-opt-active': appStore.addressIndex === idx }">
        {{ addr }}
      </text>
      <image
        v-if="appStore.addressIndex === idx"
        class="sheet-check-icon"
        src="/static/icons/ic-check.svg"
        mode="aspectFit"
      />
      <text v-else class="sheet-opt-arrow">›</text>
    </view>
  </HalfSheet>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { appApi } from '../api'
import {
  appStore,
  navigateToLocalCategory,
  navigateToMarketHome,
  navigateToTab,
} from '../stores/app'
import type { CustomerServiceConfig, SymbolItem } from '../types/domain'
import HalfSheet from './HalfSheet.vue'
import QrCodeBox from './QrCodeBox.vue'
import SymbolBadge from './SymbolBadge.vue'

const homeTiles = appApi.getHomeTiles()
const faqs = appApi.getSupportFaqs()
const addresses = appApi.getAddresses()

const contactSubView = ref<number | null>(null)
const supportMode = ref<'faq' | 'wx-bridge' | 'chat'>('faq')
const csConfig = ref<CustomerServiceConfig | null>(null)
const chatInput = ref('')
const chatScrollTop = ref(0)

interface ChatMsg {
  role: 'bot' | 'user'
  text: string
  time: string
}

const quickQuestions = ['配送费怎么算？', '支持哪些支付方式？', '团购券怎么核销？', '转人工微信号']

function nowShortTime(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const chatMessages = ref<ChatMsg[]>([
  {
    role: 'bot',
    text: '您好！欢迎来到索马里兰华人生活圈在线客服，请问有什么可以帮您？您也可以直接点击下方快捷问题咨询。',
    time: nowShortTime(),
  },
])

const contactChannels = [
  { label: '拨打电话', icon: '/static/icons/ic-phone-gold.svg' },
  { label: '复制微信号', icon: '/static/icons/ic-copy-gold.svg' },
  { label: '微信二维码', icon: '/static/icons/ic-qrcode-gold.svg' },
  { label: 'WhatsApp 联系', icon: '/static/icons/ic-whatsapp-gold.svg' },
  { label: '平台客服', icon: '/static/icons/ic-headset-gold.svg' },
]

const contactSheetTitle = computed(() => {
  if (contactSubView.value !== null) {
    return ['拨打电话', '', '微信二维码', 'WhatsApp 联系'][contactSubView.value] || '联系商家'
  }
  const item =
    appStore.contactTargetItemId !== null
      ? appApi.getItemById(appStore.contactTargetItemId)
      : undefined
  return item?.merchantName || '联系商家'
})

function onDirectoryTileTap(tile: SymbolItem) {
  appStore.showServiceDirectory = false
  if (tile.action === 'deals') {
    navigateToTab(1)
  } else if (tile.action === 'food') {
    navigateToTab(2)
  } else if (tile.action === 'market') {
    navigateToMarketHome()
  } else if (tile.action === 'pharmacy') {
    uni.navigateTo({ url: '/subpackages/service/pharmacy-list/index' })
  } else if (tile.action === 'local' && tile.categoryId !== undefined) {
    navigateToLocalCategory(tile.categoryId)
  }
}

function closeContact() {
  appStore.contactTargetItemId = null
  contactSubView.value = null
}

function onSelectContactChannel(idx: number) {
  if (idx === 4) {
    closeContact()
    appStore.supportFaqIndex = -1
    appStore.showSupportSheet = true
    return
  }
  if (idx === 1) {
    uni.setClipboardData({
      data: 'DEMO_SERVICE_01',
      success: () => uni.showToast({ title: '已复制演示微信号', icon: 'none' }),
    })
    return
  }
  contactSubView.value = idx
}

function closeSupport() {
  appStore.showSupportSheet = false
  appStore.supportFaqIndex = -1
  supportMode.value = 'faq'
}

function noop() {
  // prevent bubbling
}

/**
 * 在线客服统一跳转入口：
 * 1. 先向预留接口 fetchCustomerServiceConfig() 拉取服务号/微信客服配置；
 * 2. 小程序端若已配置 wxKfUrl + wxCorpId，则原生调用 wx.openCustomerServiceChat 实时对话；
 * 3. H5 端若已配置 officialAccountUrl，则直接跳转微信服务号对话链接；
 * 4. 未对接真实服务号时，展示预留接口说明并可进入模拟对话体验。
 */
async function handleOnlineServiceTap() {
  try {
    const cfg = await appApi.fetchCustomerServiceConfig()
    csConfig.value = cfg

    // #ifdef MP-WEIXIN
    if (cfg.wxKfUrl && cfg.wxCorpId) {
      const wxApi = (
        globalThis as unknown as {
          wx?: {
            openCustomerServiceChat?: (opts: {
              extInfo: { url: string }
              corpId: string
              fail?: () => void
            }) => void
          }
        }
      ).wx
      if (wxApi?.openCustomerServiceChat) {
        wxApi.openCustomerServiceChat({
          extInfo: { url: cfg.wxKfUrl },
          corpId: cfg.wxCorpId,
          fail: () => {
            supportMode.value = 'wx-bridge'
          },
        })
        return
      }
    }
    // #endif

    // #ifdef H5
    if (cfg.officialAccountUrl) {
      uni.navigateTo({
        url: cfg.officialAccountUrl,
        fail: () => {
          uni.setClipboardData({
            data: cfg.officialAccountUrl,
            success: () => uni.showToast({ title: '已复制微信服务号链接', icon: 'none' }),
          })
        },
      })
      return
    }
    // #endif

    supportMode.value = 'wx-bridge'
  } catch {
    supportMode.value = 'wx-bridge'
  }
}

function openOnlineChat() {
  supportMode.value = 'chat'
  chatScrollTop.value = chatMessages.value.length * 200
}

function buildAutoReply(question: string): string {
  if (question.includes('配送') || question.includes('运费') || question.includes('自取')) {
    return '美食外卖、华人自营超市及药房配送默认配送费 $2（演示规则）；美食外卖支持切换「到店自取」免配送费，约 15 分钟可取。'
  }
  if (question.includes('支付') || question.includes('美元') || question.includes('付款')) {
    return '平台商品统一美元标价，支持线上微信支付与线下美元现金支付（当前为原型演示，不会真实扣款）。'
  }
  if (question.includes('团购') || question.includes('核销') || question.includes('券') || question.includes('退款')) {
    return '团购支付后按份生成团购券，可在「我的 → 团购券」查看二维码，到店出示给店员核销即可。未使用支持申请退款。'
  }
  if (question.includes('人工') || question.includes('微信') || question.includes('电话')) {
    return '人工客服微信号：DEMO_SUPPORT_01，服务电话：+252 ••• •• 018（每日 09:00–22:00 中文接待，当前为演示信息）。'
  }
  return '已收到您的咨询！当前为在线客服演示模式，如需咨询订单、团购券、外卖配送或本地服务商家联系，可直接点击下方快捷问题或留下您的订单号。'
}

function sendChatMessage(preset?: string) {
  const text = (preset ?? chatInput.value).trim()
  if (!text) return
  chatMessages.value.push({ role: 'user', text, time: nowShortTime() })
  if (!preset) chatInput.value = ''
  chatScrollTop.value += 300
  setTimeout(() => {
    chatMessages.value.push({
      role: 'bot',
      text: buildAutoReply(text),
      time: nowShortTime(),
    })
    chatScrollTop.value += 400
  }, 260)
}

function selectAddress(idx: number) {
  appStore.addressIndex = idx
  appStore.showAddressSheet = false
  uni.showToast({ title: '已切换收货地址', icon: 'none' })
}
</script>

<style scoped>
.service-dir {
  padding-bottom: 16rpx;
}

.dir-section {
  padding: 22rpx 30rpx 30rpx;
}

.dir-section-border {
  border-top: 1rpx solid #F3F3EF;
  padding-top: 30rpx;
}

.dir-heading {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 24rpx;
  padding-left: 8rpx;
}

.dir-bar {
  width: 9rpx;
  height: 28rpx;
  border-radius: 999rpx;
  background-color: #FFDC27;
}

.dir-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #201E18;
}

.dir-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  row-gap: 24rpx;
}

.dir-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.dir-tile-name {
  font-size: 25rpx;
  font-weight: 500;
  color: #27241D;
}

.sheet-option {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  padding: 26rpx 0;
  border-bottom: 1rpx solid #EFEEE7;
}

.sheet-opt-icon {
  width: 38rpx;
  height: 38rpx;
  flex-shrink: 0;
}

.sheet-opt-label {
  flex: 1;
  font-size: 30rpx;
  color: #201E18;
}

.sheet-opt-active {
  font-weight: 700;
}

.sheet-opt-arrow {
  font-size: 34rpx;
  color: #998E77;
}

.sheet-check-icon {
  width: 34rpx;
  height: 34rpx;
}

.contact-hint {
  display: block;
  margin-top: 20rpx;
  font-size: 24rpx;
  color: #898579;
}

.contact-sub {
  text-align: center;
  padding: 20rpx 0 8rpx;
}

.demo-qr-wrap {
  display: flex;
  justify-content: center;
  margin: 16rpx 0 24rpx;
}

.demo-phone {
  display: block;
  font-size: 42rpx;
  font-weight: 700;
  color: #201E18;
  margin: 24rpx 0 12rpx;
}

.contact-sub-hint {
  display: block;
  margin-bottom: 32rpx;
}

.contact-back-btn {
  margin-top: 12rpx;
}

.support-sub {
  display: block;
  margin-bottom: 8rpx;
}

.faq-answer-box {
  background-color: #F7F7F4;
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 28rpx;
}

.faq-answer-text {
  font-size: 29rpx;
  line-height: 1.7;
  color: #201E18;
}

.faq-actions {
  display: flex;
  flex-direction: row;
  gap: 16rpx;
}

.faq-act-half {
  flex: 1;
  text-align: center;
  padding: 20rpx 0;
  font-size: 28rpx;
}

.online-entry {
  margin-top: 26rpx;
  padding: 22rpx 24rpx;
  border-radius: 26rpx;
  background: linear-gradient(135deg, #FFFDF4 0%, #FFF5CC 100%);
  border: 1rpx solid rgba(255, 200, 0, 0.28);
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.online-entry-left {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 18rpx;
}

.online-avatar-wrap {
  position: relative;
  width: 78rpx;
  height: 78rpx;
  border-radius: 50%;
  background-color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 12rpx rgba(84, 67, 16, 0.08);
}

.online-avatar {
  width: 62rpx;
  height: 62rpx;
}

.online-dot {
  position: absolute;
  right: 2rpx;
  bottom: 2rpx;
  width: 18rpx;
  height: 18rpx;
  border-radius: 50%;
  background-color: #16B868;
  border: 3rpx solid #FFFFFF;
}

.online-title {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
  color: #191815;
}

.online-sub {
  display: block;
  margin-top: 4rpx;
  font-size: 22rpx;
}

.online-go-btn {
  padding: 14rpx 26rpx;
  font-size: 25rpx;
}

.chat-panel {
  display: flex;
  flex-direction: column;
}

.chat-bar {
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid #EFEEE7;
  margin-bottom: 14rpx;
}

.chat-agent {
  gap: 10rpx;
}

.online-dot-inline {
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background-color: #16B868;
}

.chat-agent-name {
  font-size: 25rpx;
  font-weight: 600;
  color: #191815;
}

.chat-back-faq {
  font-size: 24rpx;
  color: #735C14;
  background-color: #FFF5CC;
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  font-weight: 600;
}

.chat-messages {
  height: 440rpx;
  padding: 8rpx 4rpx;
}

.chat-row {
  display: flex;
  flex-direction: row;
  margin-bottom: 18rpx;
}

.chat-row-bot {
  justify-content: flex-start;
}

.chat-row-user {
  justify-content: flex-end;
}

.chat-bubble {
  max-width: 82%;
  padding: 18rpx 22rpx;
  border-radius: 24rpx;
  line-height: 1.55;
}

.bubble-bot {
  background-color: #F6F5F0;
  color: #191815;
  border-top-left-radius: 8rpx;
}

.bubble-user {
  background: linear-gradient(135deg, #FFE54F 0%, #FFD11A 100%);
  color: #1C1706;
  border-top-right-radius: 8rpx;
}

.chat-text {
  display: block;
  font-size: 26rpx;
}

.chat-time {
  display: block;
  font-size: 19rpx;
  color: #8C887D;
  margin-top: 6rpx;
  text-align: right;
}

.chat-quick-scroll {
  width: 100%;
  margin: 10rpx 0 14rpx;
}

.chat-quick-row {
  display: flex;
  flex-direction: row;
  gap: 12rpx;
}

.chat-quick-pill {
  flex-shrink: 0;
  font-size: 22rpx;
  color: #5B574D;
  background-color: #F6F5F0;
  padding: 10rpx 18rpx;
  border-radius: 999rpx;
}

.chat-input-bar {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.chat-input {
  flex: 1;
  background-color: #F6F5F0;
  border-radius: 999rpx;
  height: 74rpx;
  padding: 0 26rpx;
  font-size: 26rpx;
  color: #191815;
}

.chat-send-btn {
  padding: 16rpx 30rpx;
  font-size: 26rpx;
}

.chat-demo-tip {
  display: block;
  text-align: center;
  font-size: 21rpx;
  color: #9A968E;
  margin-top: 14rpx;
}

.wx-bridge-panel {
  padding-top: 6rpx;
}

.wx-bridge-card {
  background: linear-gradient(150deg, #FFFDF4 0%, #F7F6F0 100%);
  border: 1rpx solid rgba(36, 29, 9, 0.06);
  border-radius: 26rpx;
  padding: 28rpx;
  margin-bottom: 24rpx;
}

.wx-bridge-badge {
  display: inline-block;
  background-color: #E7F9F0;
  color: #098A4E;
  font-size: 21rpx;
  font-weight: 700;
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  margin-bottom: 14rpx;
}

.wx-bridge-name {
  display: block;
  font-size: 32rpx;
  font-weight: 700;
  color: #191815;
  margin-bottom: 10rpx;
}

.wx-bridge-desc {
  display: block;
  line-height: 1.65;
  margin-bottom: 18rpx;
}

.wx-bridge-meta {
  background-color: #FFFFFF;
  border-radius: 16rpx;
  padding: 14rpx 18rpx;
}

.wx-meta-row {
  display: block;
  font-size: 21rpx;
  color: #736F64;
  line-height: 1.65;
}

.wx-bridge-back {
  margin-top: 14rpx;
  text-align: center;
}
</style>

