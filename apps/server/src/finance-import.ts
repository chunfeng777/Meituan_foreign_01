import 'dotenv/config'
import {readFileSync} from 'node:fs'
import {Database} from './database'

function record(value:unknown):Record<string,unknown>{
  if(!value||typeof value!=='object'||Array.isArray(value))throw Error('需要 JSON 对象')
  return value as Record<string,unknown>
}
function text(value:unknown,max=500){
  if(typeof value!=='string'||!value.trim()||value.length>max)throw Error('文本字段无效')
  return value.trim()
}
function cents(value:unknown,signed=false){
  if(typeof value!=='number'||!Number.isSafeInteger(value)||Math.abs(value)>2147483647||(!signed&&value<0))throw Error('金额须填写整数分')
  return value
}
function line(value:unknown){
  const r=record(value)
  if(!['ONLINE','OFFLINE'].includes(String(r.channel)))throw Error('收款渠道无效')
  return {source:text(r.source,128),channel:String(r.channel),goods:cents(r.goods),delivery:cents(r.delivery),commission:cents(r.commission),refund:cents(r.refund),adjustment:cents(r.adjustment,true)}
}
export async function importFinance(db:Database,account:string,data:unknown){
  const r=record(data)
  const {id:merchantId}=await db.merchant.findUniqueOrThrow({where:{account},select:{id:true}})
  await db.$transaction(async tx=>{
    await tx.$queryRaw`SELECT id FROM "Merchant" WHERE id=${merchantId} FOR UPDATE`
    if(r.type==='STATEMENT'){
      if(typeof r.currency!=='string'||!/^[A-Z]{3}$/.test(r.currency)||!Array.isArray(r.lines)||!r.lines.length)throw Error('账单币种或明细无效')
      const lines=r.lines.map(line)
      await tx.merchantStatement.create({data:{merchantId,period:text(r.period,80),currency:r.currency,lines:{create:lines}}})
      return
    }
    const id=text(r.id,64),note=text(r.note)
    if(r.type==='PAID'||r.type==='RESOLVE'){
      const paidAt=r.type==='PAID'?new Date(text(r.paidAt)):null
      if(paidAt&&Number.isNaN(paidAt.valueOf()))throw Error('打款时间无效')
      const statement=await tx.merchantStatement.findFirst({where:{id,merchantId}})
      const result=await tx.merchantStatement.updateMany({where:{id,merchantId,status:r.type==='PAID'?'CONFIRMED':'DISPUTED'},
        data:r.type==='PAID'?{status:'PAID',paidAt,proof:note}:{status:'OPEN',response:[statement?.response,new Date().toISOString()+' '+note].filter(Boolean).join('\n')}})
      if(!result.count)throw Error('账单状态无效')
      return
    }
    const c=await tx.financeCase.findFirstOrThrow({where:{id,merchantId}})
    const refund=c.kind==='REFUND'
    if(refund?(c.status!=='PROCESSING'||!['REFUNDED','FAILED'].includes(String(r.type))):
      (c.status!=='OPEN'||!['APPROVE','DENY'].includes(String(r.type))))throw Error('单据状态或操作无效')
    if(!refund&&r.type==='APPROVE'){
      if(!c.usedAt)throw Error('缺少原核销时间')
      const result=await tx.merchantVoucher.updateMany({where:{id:c.target,merchantId,usedAt:c.usedAt,refund:'NONE'},data:{usedAt:null,operator:''}})
      if(!result.count)throw Error('原核销记录已变化')
    }
    if(refund)await tx.merchantVoucher.updateMany({where:{id:c.target,merchantId,refund:'PENDING'},data:{refund:r.type==='REFUNDED'?'REFUNDED':'NONE'}})
    const status=r.type==='FAILED'?'FAILED':r.type==='DENY'?'REJECTED':'SUCCEEDED'
    await tx.financeCase.update({where:{id},data:{status,evidence:note}})
  })
}
if(require.main===module){
 const [account,file]=process.argv.slice(2)
 const db=new Database()
 void Promise.resolve().then(()=>importFinance(db,account,JSON.parse(readFileSync(file,'utf8').replace(/^\uFEFF/,''))))
   .then(()=>console.log('财务结果已登记')).catch(()=>{console.error('登记失败，请核对店铺、文件、单据归属和状态');process.exitCode=1})
   .finally(()=>db.$disconnect())
}
