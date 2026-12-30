import {Body, Controller, Get, Headers, HttpCode, Inject, Injectable, Post} from '@nestjs/common'
import type {components} from '@repo/shared'
import { Database } from './database'
import { MerchantService, fail } from './merchant-service'

type Schemas=components['schemas']
type Action=Schemas['FinanceAction']
const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i
const reserved=['OPEN','PROCESSING','SUCCEEDED']
function input(raw:unknown):Action{
  if(!raw||typeof raw!=='object')fail(400,'参数无效')
  const a=raw as Action
  if(Object.keys(a).length!==5||!uuid.test(a.requestId)||!uuid.test(a.target)||
    !['REFUND','REVERSE','AGREE','REJECT','CONFIRM','DISPUTE'].includes(a.action)||
    typeof a.reason!=='string'||a.reason.length>500||(a.action!=='CONFIRM'&&!a.reason.trim())||
    !Number.isInteger(a.amountCents)||a.amountCents>2147483647||
    (a.action==='REFUND'?a.amountCents<=0:a.amountCents!==0))fail(400,'请检查金额和处理原因')
  return {...a,reason:a.reason.trim()}
}
@Injectable()
export class FinanceService{
  constructor(@Inject(Database) private db:Database){}
  async read(merchantId:string):Promise<Schemas['FinanceDesk']>{
    const [cases,statements,orders,vouchers]=await this.db.$transaction([
      this.db.financeCase.findMany({where:{merchantId},orderBy:{createdAt:'desc'}}),
      this.db.merchantStatement.findMany({where:{merchantId},include:{lines:{orderBy:{id:'asc'}}},orderBy:{period:'desc'}}),
      this.db.merchantOrder.findMany({where:{merchantId,onlinePaidAt:{not:null}},select:{id:true,amountCents:true}}),
      this.db.merchantVoucher.findMany({where:{merchantId},select:{id:true,amountCents:true}})
    ],{isolationLevel:'RepeatableRead'})
    const available=new Map([...orders,...vouchers].map(o=>[o.id,o.amountCents]))
    for(const c of cases)if(c.kind==='REFUND'&&reserved.includes(c.status))available.set(c.target,(available.get(c.target)??0)-c.amountCents)
    return {cases:cases.map(({id,target,title,kind,status,reason,reply,evidence,amountCents,createdAt,updatedAt})=>({
      id,target,title,kind,status,reason,reply,evidence,amountCents,availableCents:available.get(target)??0,
      createdAt:createdAt.toISOString(),updatedAt:updatedAt.toISOString()
    })),statements:statements.map(({id,period,currency,status,paidAt,proof,feedback,response,lines})=>({
      id,period,currency,status,paidAt:paidAt?.toISOString()??'',proof,feedback,response,
      lines:lines.map(({source,channel,goods,delivery,commission,refund,adjustment})=>({
        source,channel,goods,delivery,commission,refund,adjustment,net:(channel==='ONLINE'?goods:0)+delivery-commission-refund+adjustment
      }))
    }))}
  }
  async apply(merchantId:string,a:Action){
    await this.db.$transaction(async tx=>{
      await tx.$queryRaw`SELECT id FROM "Merchant" WHERE id=${merchantId} FOR UPDATE`
      const where={merchantId,id:a.target}
      if(a.action==='REFUND'||a.action==='REVERSE'){
        const replay=await tx.financeCase.findUnique({where:{id:a.requestId}})
        if(replay){
          if(replay.merchantId!==merchantId||replay.target!==a.target||replay.kind!==a.action||replay.amountCents!==a.amountCents||replay.reason!==a.reason)fail(409,'请求编号已使用')
          return
        }
        const base={id:a.requestId,merchantId,target:a.target,kind:a.action,reason:a.reason,status:'OPEN'}
        if(a.action==='REFUND'){
          const order=await tx.merchantOrder.findFirst({where:{...where,onlinePaidAt:{not:null}}})
          let title=order?.summary
          if(!order){
            const voucher=await tx.merchantVoucher.findFirst({where})
            if(!voucher)fail(404,'订单或团购券不存在')
            if(voucher.amountCents!==a.amountCents)fail(409,'团购券须按单券全额退款')
            const locked=await tx.merchantVoucher.updateMany({where:{...where,usedAt:null,refund:'NONE'},data:{refund:'PENDING'}})
            if(!locked.count)fail(409,'仅未核销且无退款申请的券可退款')
            title=voucher.title
          }
          const sum=await tx.financeCase.aggregate({where:{merchantId,target:a.target,kind:'REFUND',status:{in:reserved}},_sum:{amountCents:true}})
          if(order&&a.amountCents>order.amountCents-(sum._sum.amountCents??0))fail(409,'申请金额超过剩余可退金额')
          await tx.financeCase.create({data:{...base,title:title!,amountCents:a.amountCents}})
        }else{
          await tx.$queryRaw`SELECT id FROM "MerchantVoucher" WHERE id=${a.target} AND "merchantId"=${merchantId} FOR UPDATE`
          const voucher=await tx.merchantVoucher.findFirst({where})
          if(!voucher)fail(404,'券不存在')
          if(!voucher.usedAt)fail(409,'仅已核销券可申请撤销')
          if(await tx.financeCase.findFirst({where:{merchantId,target:a.target,kind:'REVERSE',status:'OPEN',usedAt:voucher.usedAt}}))fail(409,'该次核销已申请撤销')
          await tx.financeCase.create({data:{...base,title:voucher.title,usedAt:voucher.usedAt}})
        }
      }else if(a.action==='AGREE'||a.action==='REJECT'){
        const result=await tx.financeCase.updateMany({where:{...where,kind:'REFUND',status:'OPEN'},data:{status:a.action==='AGREE'?'PROCESSING':'REJECTED',reply:a.reason}})
        if(!result.count)fail(409,'售后单不可处理，请刷新')
        if(a.action==='REJECT'){
          const c=await tx.financeCase.findUniqueOrThrow({where:{id:a.target}})
          await tx.merchantVoucher.updateMany({where:{id:c.target,merchantId,refund:'PENDING'},data:{refund:'NONE'}})
        }
      }else{
        const statement=await tx.merchantStatement.findFirst({where})
        const result=await tx.merchantStatement.updateMany({where:{...where,status:'OPEN'},data:a.action==='CONFIRM'?{status:'CONFIRMED'}:{status:'DISPUTED',feedback:[statement?.feedback,new Date().toISOString()+' '+a.reason].filter(Boolean).join('\n')}})
        if(!result.count)fail(409,'结算单不可处理，请刷新')
      }
    })
    return this.read(merchantId)
  }
}
@Controller('merchant/finance')
export class FinanceController{
  constructor(@Inject(MerchantService) private merchants:MerchantService,@Inject(FinanceService) private finance:FinanceService){}
  @Get() async get(@Headers('authorization') auth:string){return this.finance.read((await this.merchants.auth(auth)).id)}
  @Post() @HttpCode(200) async apply(@Headers('authorization') auth:string,@Body() raw:unknown){
    return this.finance.apply((await this.merchants.auth(auth)).id,input(raw))
  }
}
