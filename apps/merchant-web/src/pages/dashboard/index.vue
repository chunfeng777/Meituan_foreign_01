<script setup lang="ts">
import {ref,computed,onMounted,onUnmounted} from 'vue'
import {Button as AButton,Input as AInput,InputPassword,ConfigProvider,Modal,Alert} from 'ant-design-vue'
import {ShopOutlined,ReloadOutlined,LogoutOutlined,ShoppingOutlined} from '@ant-design/icons-vue'
import {api,SessionExpired,type Dashboard,type Order,type Action} from '../../api'
import Products from '../products/index.vue'
import Finance from '../finance/index.vue'
import VoucherDesk from '../orders/VoucherDesk.vue'
import QrScanner from '../../components/QrScanner.vue'
const page=ref('工作台'), history=ref<Order[]>([]),query=ref(''),mode=ref('全部')
function navigate(next:string){page.value=next;tab.value='全部';query.value='';mode.value='全部';if(next==='订单管理')void run(sync)}
function scannedPin(code:string){if(/^(?:\d{4}|\d{6})$/.test(code)){pin.value=code;error.value=''}else error.value='请扫描四位或六位数字取餐码'}
function expire(){page.value='工作台';history.value=[];clear();error.value='登录已失效，请重新登录'}
const account=ref(''),password=ref(''),error=ref(''),busy=ref(false),signed=ref(false)
const data=ref<Dashboard>(),active=ref<Order>(),pin=ref(''),tab=ref('全部'),time=ref(''),stale=ref(false)
const stages={NEW:'待接单',COOKING:'制作中',READY:'待配送',DELIVERING:'配送中',PICKUP:'待取餐',DONE:'已完成'}
const actions:Record<Order['state'],[Action['action'],string]>={
  NEW:['accept','接单'],COOKING:['ready','制作完成'],READY:['dispatch','开始配送'],
  DELIVERING:['deliver','确认送达'],PICKUP:['collect','验证取餐'],DONE:['deliver','已完成']
}
const filters=['全部','待接单','制作中','待配送','配送中','待取餐']
const source=computed(()=>page.value==='订单管理'?history.value:data.value?.orders??[])
const list=computed(()=>source.value.filter(o=>(tab.value==='全部'||stages[o.state]===tab.value)&&
 (mode.value==='全部'||o.mode===mode.value)&&(o.id+o.summary).includes(query.value.trim())))
const usd=(n:number)=>(n/100).toLocaleString('en-US',{style:'currency',currency:'USD'})
const local=(date:Date)=>date.toLocaleTimeString('zh-CN',{timeZone:'Africa/Mogadishu',hour:'2-digit',minute:'2-digit'})
function clear(){page.value='工作台';history.value=[];data.value=undefined;signed.value=false;active.value=undefined;pin.value='';tab.value='全部';password.value=''}
async function sync(){
  stale.value=true
  data.value=await api.dashboard()
  if(page.value==='订单管理')history.value=await api.orders()
  time.value=local(new Date())
  stale.value=false
}
async function run(fn:()=>Promise<void>){
  if(busy.value)return
  busy.value=true;error.value=''
  try{await fn()}catch(e){
    if(e instanceof SessionExpired)clear()
    error.value=e instanceof TypeError||e instanceof DOMException?'网络异常，请刷新核对操作结果':e instanceof Error?e.message:'暂时无法访问'
  }finally{busy.value=false}
}
function login(){return run(async()=>{
  await api.login({account:account.value.trim(),password:password.value})
  password.value='';signed.value=true;await sync()
})}
function logout(){return run(async()=>{await api.logout();clear()})}
function toggle(){return run(async()=>{if(data.value){stale.value=true;await api.opening(!data.value.open);await sync()}})}
function submit(){return run(async()=>{
  const o=active.value
  if(!o)return
  const action=actions[o.state][0]
  if(action==='collect'&&!/^(?:\d{4}|\d{6})$/.test(pin.value))throw Error('请输入 4 位或 6 位数字取餐码')
  stale.value=true
  try{await api.act(o.id,action==='collect'?{action,code:pin.value}:{action})}
  catch(e){await sync();throw e}
  active.value=undefined;pin.value='';await sync()
})}
let timer:number
function poll(){if(signed.value&&!document.hidden&&!error.value&&!active.value)void run(sync)}
onMounted(()=>{timer=window.setInterval(poll,20000);document.addEventListener('visibilitychange',poll)})
onUnmounted(()=>{clearInterval(timer);document.removeEventListener('visibilitychange',poll)})
</script>
<template>
<ConfigProvider :theme="{token:{colorPrimary:'#ffda22',colorTextLightSolid:'#252313',borderRadius:10,controlHeight:40}}">
<header><div><span class="brand"><ShopOutlined/></span><b>商家中心</b>
<template v-if="signed"><span class="shop">{{data?.name}}</span><a-button type="text" :disabled="busy" @click="logout"><LogoutOutlined/> 退出</a-button></template></div></header>
<form v-if="!signed" @submit.prevent="login">
<small>华人生活圈　/　商家端</small><h1>登录店铺</h1>
<label>店主账号<a-input v-model:value="account" autocomplete="username" required/></label>
<label>密码<InputPassword v-model:value="password" autocomplete="current-password" required/></label>
<Alert v-if="error" type="error" :message="error"/>
<a-button type="primary" block html-type="submit" :loading="busy">登录</a-button>
</form>
<div v-else class="merchant-shell">
<div class="merchant-nav"><button v-for="item in ['工作台','订单管理','到店核销','商品管理','退款售后','撤销核销','结算对账']" :key="item" :disabled="busy" :class="{chosen:page===item}" @click="navigate(item)">{{item}}</button></div>
<Products v-if="page==='商品管理'" @expired="expire"/>
<Finance v-else-if="['退款售后','撤销核销','结算对账'].includes(page)" :key="page" :section="page" @expired="expire"/>
<VoucherDesk v-else-if="page==='到店核销'" @expired="expire"/>
<main v-else>
<div class="row"><div><h1>{{page}}</h1><small>摩加迪沙时间 {{time}}</small></div>
<a-button :loading="busy" @click="run(sync)"><ReloadOutlined/> 刷新</a-button></div>
<Alert v-if="error" type="warning" :message="error"/>
<template v-if="data">
<section v-if="page==='工作台'" class="metrics"><div><small>今日订单</small><strong>{{data.todayOrders}}</strong></div><div><small>今日完成</small><strong>{{data.todayCompleted}}</strong></div><div><small>完成商品额</small><strong>{{usd(data.todaySalesCents)}}</strong></div>
<div class="status"><span>{{data.open?'营业中':'已暂停'}}</span><a-button :disabled="busy||stale" @click="toggle">{{data.open?'暂停营业':'恢复营业'}}</a-button></div></section>
<section><div class="row"><h2><ShoppingOutlined/> {{page==='工作台'?'订单待办':'订单列表'}}</h2><small>线上已支付 · 无需收款</small></div>
<div v-if="page==='订单管理'" class="order-search"><a-input v-model:value="query" placeholder="搜索订单号或商品"/><select v-model="mode" aria-label="履约方式"><option>全部</option><option value="PICKUP">到店自取</option><option value="DELIVERY">商家配送</option></select></div>
<nav><button v-for="t in page==='订单管理'?[...filters,'已完成']:filters" :key="t" :class="{chosen:tab===t}" @click="tab=t">{{t}} {{source.filter(o=>t==='全部'||stages[o.state]===t).length}}</button></nav>
<article v-for="o in list" :key="o.id"><div><small>#{{o.id.slice(-8)}} · {{local(new Date(o.createdAt))}} · {{o.mode==='PICKUP'?'到店自取':'商家配送'}}</small><h3>{{o.summary}}</h3></div><div class="row"><b>{{usd(o.amountCents)}}</b><span>{{stages[o.state]}}</span><a-button v-if="o.state!=='DONE'" :disabled="busy||stale" type="primary" @click="active=o;pin='';error=''">{{actions[o.state][1]}}</a-button></div></article>
<p v-if="!list.length&&!stale">当前没有{{tab==='全部'?'待处理':tab}}订单</p>
</section></template>
<Modal :open="!!active" :title="active&&actions[active.state][1]" :confirm-loading="busy" ok-text="确认" cancel-text="返回" @cancel="active=undefined;pin=''" @ok="submit">
<template v-if="active"><h3>{{active.summary}}</h3><p>已在线支付 {{usd(active.amountCents)}} · 无需再次收款</p>
<QrScanner v-if="active.state==='PICKUP'" @scan="scannedPin"/>
<a-input v-if="active.state==='PICKUP'" v-model:value="pin" inputmode="numeric" placeholder="4 位或 6 位数字取餐码" :maxlength="6"/>
<Alert v-if="error" type="error" :message="error"/></template></Modal>
</main></div></ConfigProvider>
</template>

<style scoped>.merchant-nav{overflow-x:auto}.merchant-nav button{white-space:nowrap}.order-search{display:flex;gap:8px;margin-top:12px}.order-search select{border:1px solid #ddd;border-radius:8px;background:white;padding:0 10px}</style>
