<script setup lang="ts">
import {ref,onMounted,computed} from 'vue'
import {Button as AButton,Input as AInput,Alert} from 'ant-design-vue'
import {api,SessionExpired,type Voucher} from '../../api'
import QrScanner from '../../components/QrScanner.vue'
const emit=defineEmits<{expired:[]}>()
const code=ref(''), selectedCode=ref(''),current=ref<Voucher>(),rows=ref<Voucher[]>([]),busy=ref(false),error=ref(''),search=ref('')
const history=computed(()=>rows.value.filter(v=>(v.title+v.id+v.operator+date(v.usedAt)).includes(search.value.trim())))
const date=(v:string)=>v?new Date(v).toLocaleString('zh-CN',{timeZone:'Africa/Mogadishu'}):''
function status(v:Voucher){
 if(v.usedAt)return '已核销'
 if(v.refund!=='NONE')return v.refund==='REFUNDED'?'已退款':'退款中'
 if(Date.parse(v.validUntil)<=Date.now())return '已过期'
 return Date.parse(v.validFrom)>Date.now()?'待生效':'待核销'
}
async function run(fn:()=>Promise<void>){if(busy.value)return;busy.value=true;error.value=''
 try{await fn()}catch(e){if(e instanceof SessionExpired)emit('expired');error.value=e instanceof Error?e.message:'请求失败'}finally{busy.value=false}}
function lookup(value:string){return run(async()=>{
 current.value=undefined
 const normalized=value.trim().toUpperCase()
 if(!/^[A-Z0-9]{8,32}$/.test(normalized))throw Error('请输入或扫描 8 至 32 位字母数字团购券码')
 code.value=normalized; current.value=await api.voucher(normalized);selectedCode.value=normalized
})}
function redeem(){return run(async()=>{current.value=await api.voucher(selectedCode.value,true);rows.value=await api.vouchers()})}
onMounted(()=>run(async()=>{rows.value=await api.vouchers()}))
</script>
<template><main><h1>到店核销</h1><section><h2>扫码核销</h2>
<template v-if="!current"><QrScanner @scan="lookup"/><div class="entry"><a-input v-model:value="code" placeholder="手动输入团购券码" :maxlength="32" @press-enter="lookup(code)"/><a-button type="primary" :loading="busy" @click="lookup(code)">查券</a-button></div></template>
<template v-else><h3>{{current.title}} × {{current.quantity}}</h3><p>{{current.store}} · {{status(current)}}</p>
<p>有效期 {{date(current.validFrom)}} 至 {{date(current.validUntil)}}</p><p>{{current.terms}} · 券金额 ${{(current.amountCents/100).toFixed(2)}}</p>
<p v-if="current.usedAt">核销人 {{current.operator}} · {{date(current.usedAt)}}</p>
<a-button v-if="status(current)==='待核销'" type="primary" :loading="busy" @click="redeem">确认核销</a-button>
<a-button :disabled="busy" @click="current=undefined;code=''">继续查券</a-button></template>
<Alert v-if="error" type="warning" :message="error"/></section>
<section><h2>团购订单与核销记录</h2><a-input v-model:value="search" placeholder="搜索套餐、券编号、核销人或日期"/>
<article v-for="v in history" :key="v.id"><div><h3>{{v.title}} × {{v.quantity}}</h3><small>{{v.id}} · {{v.operator}} {{date(v.usedAt)}}</small></div><b>{{status(v)}}</b></article><p v-if="!history.length">暂无匹配记录</p></section></main></template>
<style scoped>.entry{display:flex;gap:8px}section h2{margin-bottom:12px}section button+button{margin-left:8px}</style>
