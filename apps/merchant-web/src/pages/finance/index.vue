<script setup lang="ts">
import {computed,ref,onMounted} from 'vue'
import {Button as AButton,Input as AInput,Modal,Alert} from 'ant-design-vue'
import {api,SessionExpired,type FinanceAction,type FinanceDesk,type Order,type Voucher} from '../../api'
const emit=defineEmits<{expired:[]}>()
const props=defineProps<{section:string}>()
const refund=computed(()=>props.section==='退款售后'),settle=computed(()=>props.section==='结算对账')
const desk=ref<FinanceDesk>({cases:[],statements:[]}),orders=ref<Order[]>([]),vouchers=ref<Voucher[]>([])
const busy=ref(false),error=ref(''),search=ref(''),filter=ref(''),details=ref('')
type Verb=FinanceAction['action']
const draft=ref<FinanceAction>(),money=ref(''),cap=ref(0)
const labels:Record<string,string>={REFUND:'登记退款',AGREE:'同意退款',REJECT:'拒绝退款',REVERSE:'申请撤销核销',CONFIRM:'确认对账',DISPUTE:'反馈差异',OPEN:'待处理',PROCESSING:'退款处理中',SUCCEEDED:'已完成',FAILED:'退款失败',REJECTED:'已驳回',CONFIRMED:'已对账',DISPUTED:'差异处理中',PAID:'已打款'}
const fmt=(n:number)=>(n/100).toFixed(2)
const date=(s:string)=>new Date(s).toLocaleString('zh-CN',{timeZone:'Africa/Mogadishu'})
const match=(text:string,status:string)=>text.toLowerCase().includes(search.value.trim().toLowerCase())&&(!filter.value||filter.value===status)
const cases=computed(()=>desk.value.cases.filter(c=>c.kind===(refund.value?'REFUND':'REVERSE')&&match(c.target+c.title+c.id,c.status)))
const statements=computed(()=>desk.value.statements.filter(s=>match(s.period+s.currency+s.id,s.status)))
function available(o:Order){return o.amountCents-desk.value.cases.filter(c=>c.target===o.id&&['OPEN','PROCESSING','SUCCEEDED'].includes(c.status)).reduce((n,c)=>n+c.amountCents,0)}
async function run(fn:()=>Promise<void>){if(busy.value)return;busy.value=true;error.value=''
 try{await fn()}catch(e){if(e instanceof SessionExpired)emit('expired');error.value=e instanceof Error?e.message:'加载失败，请刷新'}finally{busy.value=false}}
function refresh(){return run(async()=>{
 const [d,o,v]=await Promise.all([api.finance(),api.orders(),api.vouchers()]);desk.value=d;orders.value=o;vouchers.value=v
})}
function start(action:Verb,target:string,limit=0){
 error.value='';money.value=fmt(limit);cap.value=limit
 draft.value={action,target,reason:'',amountCents:0,requestId:crypto.randomUUID()}
}
function save(){return run(async()=>{
 const d=draft.value;if(!d)return
 if(d.action==='REFUND'){
 if(!/^\d+(?:\.\d{1,2})?$/.test(money.value))throw Error('金额最多支持两位小数')
 d.amountCents=Math.round(Number(money.value)*100)
 if(d.amountCents<=0||d.amountCents>cap.value)throw Error('退款金额超过可退范围')
 }
 if(d.action!=='CONFIRM'&&!d.reason.trim())throw Error('请填写原因')
 desk.value=await api.financeAction(d);draft.value=undefined;vouchers.value=await api.vouchers()
})}
type Statement=FinanceDesk['statements'][number]
function exportRows(s:Statement){
 const quote=(v:string|number)=>'"'+String(typeof v==='string'&&/^[=+@\-\t\r]/.test(v)?"'"+v:v).replaceAll('"','""')+'"'
 const rows=[['单号','渠道','币种','商品额','配送分成','佣金','退款','调整','净额'],...s.lines.map(l=>[l.source,l.channel==='ONLINE'?'线上':'线下',s.currency,...[l.goods,l.delivery,l.commission,l.refund,l.adjustment,l.net].map(fmt)])]
 const blob=new Blob(['\uFEFF'+rows.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=s.period+'-'+s.currency+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
onMounted(refresh)
</script>
<template><main class="finance"><div class="row"><h1>{{section}}</h1><a-button :loading="busy" @click="refresh">刷新</a-button></div>
<Alert v-if="error&&!draft" type="warning" :message="error"/>
<div class="tools"><a-input v-model:value="search" :placeholder="settle?'搜索账期、币种或单号':'搜索商品、订单或申请编号'"/><select v-model="filter" aria-label="筛选状态"><option value="">全部状态</option><option v-for="k in (settle?['OPEN','CONFIRMED','DISPUTED','PAID']:['OPEN','PROCESSING','SUCCEEDED','FAILED','REJECTED'])" :key="k" :value="k">{{labels[k]}}</option></select></div>
<section v-if="!settle"><h2>{{refund?'退款申请':'撤销申请'}}</h2><article v-for="c in cases" :key="c.id"><div><b>{{c.title}}</b> <span class="badge">{{labels[c.status]||c.status}}</span><p>申请编号 {{c.id}} · 原单 {{c.target}}</p><p>{{date(c.createdAt)}} · {{c.reason}}</p><p v-if="c.evidence">凭证 {{c.evidence}}</p><p v-if="c.reply">处理意见 {{c.reply}} · {{date(c.updatedAt)}}</p><p v-if="refund">申请 USD {{fmt(c.amountCents)}} · 剩余可退 USD {{fmt(c.availableCents)}}</p></div>
<div v-if="refund&&c.status==='OPEN'"><a-button @click="start('REJECT',c.id)">拒绝</a-button> <a-button type="primary" @click="start('AGREE',c.id)">同意</a-button></div></article><p v-if="!cases.length">暂无匹配申请</p></section>
<section v-if="refund"><h2>已支付订单</h2><article v-for="o in orders.filter(o=>(o.id+o.summary).includes(search.trim()))" :key="o.id"><div><b>{{o.summary}}</b><p>{{o.id}}</p><small>可退 USD {{fmt(available(o))}}</small></div><a-button :disabled="available(o)<=0" @click="start('REFUND',o.id,available(o))">登记退款</a-button></article><p v-if="!orders.length">暂无已支付订单</p></section>
<section v-if="refund"><h2>团购券退款</h2><article v-for="v in vouchers.filter(v=>!v.usedAt&&(v.id+v.title).includes(search.trim()))" :key="v.id"><div><b>{{v.title}}</b><p>{{v.id}} · USD {{fmt(v.amountCents)}}</p></div><a-button :disabled="v.refund!=='NONE'" @click="start('REFUND',v.id,v.amountCents)">{{v.refund==='NONE'?'单券退款':v.refund==='REFUNDED'?'已退款':'退款中'}}</a-button></article><p v-if="!vouchers.some(v=>!v.usedAt)">暂无未核销券</p></section>
<section v-if="!refund&&!settle"><h2>已核销记录</h2><article v-for="v in vouchers.filter(v=>v.usedAt&&(v.id+v.title).includes(search.trim()))" :key="v.id"><div><b>{{v.title}}</b><p>{{v.id}} · {{date(v.usedAt)}} · {{v.operator}}</p></div><a-button :disabled="desk.cases.some(c=>c.target===v.id&&c.status==='OPEN')" @click="start('REVERSE',v.id)">申请撤销</a-button></article><p v-if="!vouchers.some(v=>v.usedAt)">暂无已核销券</p></section>
<template v-if="settle"><section v-for="s in statements" :key="s.id"><div class="row"><h2>{{s.period}} · {{s.currency}}</h2><span class="badge">{{labels[s.status]||s.status}}</span></div><p>{{s.id}}</p><strong>{{s.currency}} {{fmt(s.lines.reduce((n,l)=>n+l.net,0))}}</strong><p>本期净结算额 · {{s.lines.length}} 笔明细</p>
<p v-if="s.paidAt">打款时间 {{date(s.paidAt)}} · {{s.proof}}</p><p v-if="s.feedback">差异说明 {{s.feedback}} {{s.response}}</p>
<div class="actions"><a-button @click="details=details===s.id?'':s.id">逐单明细</a-button><a-button @click="exportRows(s)">导出 CSV</a-button><template v-if="s.status==='OPEN'"><a-button @click="start('DISPUTE',s.id)">反馈差异</a-button><a-button type="primary" @click="start('CONFIRM',s.id)">确认对账</a-button></template></div>
<template v-if="details===s.id"><article v-for="(l,i) in s.lines" :key="i"><div><b>{{l.source}}</b><p>{{l.channel==='ONLINE'?'线上代收':'线下实收'}} {{fmt(l.goods)}} · 配送 {{fmt(l.delivery)}} · 佣金 {{fmt(l.commission)}} · 退款 {{fmt(l.refund)}} · 调整 {{fmt(l.adjustment)}}</p></div><b>{{fmt(l.net)}}</b></article></template></section>
</template><section v-if="settle&&!statements.length"><p>暂无匹配结算单</p></section>
<Modal :open="!!draft" :title="draft&&labels[draft.action]" ok-text="确认提交" cancel-text="取消" :confirm-loading="busy" @ok="save" @cancel="!busy&&(draft=undefined)">
<template v-if="draft"><p>关联单据 {{draft.target}}</p><label v-if="draft.action==='REFUND'">退款金额（USD）<a-input v-model:value="money" inputmode="decimal"/></label><label v-if="draft.action!=='CONFIRM'">原因或处理意见<a-input v-model:value="draft.reason" :maxlength="500"/></label><Alert v-if="error" type="error" :message="error"/></template></Modal></main></template>
<style scoped>.finance section{min-width:0}.finance p{overflow-wrap:anywhere;margin:5px 0}.finance article{gap:12px}.badge{background:#fff4b0;padding:3px 9px;border-radius:12px;font-size:12px}.tools,.actions{display:flex;gap:8px}.actions{flex-wrap:wrap}.tools select{border:1px solid #ddd;border-radius:8px;padding:6px;background:white}label{display:block;margin:10px 0}</style>
