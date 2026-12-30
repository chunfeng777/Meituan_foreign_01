import { Inject, Injectable, HttpException } from '@nestjs/common'
import { randomBytes } from 'node:crypto'
import { Database, digest, matches } from './database'
import type { components } from '@repo/shared'
import type { MerchantOrder, MerchantVoucher } from './generated/prisma/client'

type DTO=components['schemas']
export function fail(status:number,message:string):never {throw new HttpException({statusCode:status,message},status)}
function present({id,state,summary,mode,amountCents,createdAt}:MerchantOrder):DTO['Order']{
  return {id,state,summary,mode,amountCents,createdAt:createdAt.toISOString()}
}

function presentVoucher(row:MerchantVoucher,store:string):DTO['Voucher']{
  const {id,title,quantity,amountCents,terms,refund,operator}=row
  return {id,title,quantity,amountCents,terms,refund,operator,store,
    validFrom:row.validFrom.toISOString(),validUntil:row.validUntil.toISOString(),usedAt:row.usedAt?.toISOString()??''}
}
@Injectable()
export class MerchantService {
  constructor(@Inject(Database) private db:Database){}
  private attempts=new Map<string,{until:number,count:number}>()
  async login({account,password}:DTO['Credentials'],ip:string):Promise<DTO['Session']>{
    const now=Date.now()
    for(const [key,v] of this.attempts)if(v.until<=now)this.attempts.delete(key)
    for(const [key,limit] of [['ip:'+ip,60],['user:'+account,10]] as const){
      const v=this.attempts.get(key)??{until:now+600000,count:0}
      if(++v.count>limit)fail(429,'登录尝试过多，请稍后再试')
      this.attempts.set(key,v)
    }
    const user=await this.db.merchant.findUnique({where:{account}})
    const valid=await matches(password,user?.passwordHash??'0'.repeat(161))
    if(!valid||!user?.enabled)fail(401,'账号或密码错误')
    this.attempts.delete('user:'+account)
    const token=randomBytes(32).toString('hex'), expiresAt=new Date(now+8*3600000)
    await this.db.merchantSession.create({data:{merchantId:user.id,hash:digest(token),expiresAt}})
    return {token,expiresAt:expiresAt.toISOString()}
  }
  async auth(header:string){
    if(!/^Bearer [a-f0-9]{64}$/.test(header))fail(401,'请登录')
    const hash=digest(header.slice(7))
    const session=await this.db.merchantSession.findUnique({where:{hash},include:{merchant:{select:{id:true,enabled:true,name:true,open:true}}}})
    if(!session?.merchant.enabled||session.expiresAt<=new Date())fail(401,'登录已失效')
    return {...session.merchant,hash}
  }
  async logout(hash:string){await this.db.merchantSession.deleteMany({where:{hash}})}
  async opening(id:string,open:boolean){
    return this.db.merchant.update({where:{id,enabled:true},data:{open},select:{open:true}})
  }
  async dashboard({id:merchantId,name,open}:Awaited<ReturnType<MerchantService['auth']>>):Promise<DTO['Dashboard']>{
    const day=86400000, offset=10800000
    const gte=new Date(Math.floor((Date.now()+offset)/day)*day-offset)
    const where={merchantId,onlinePaidAt:{not:null}}
    const model=this.db.merchantOrder
    const [todayOrders,totals,rows]=await this.db.$transaction([
      model.count({where:{...where,createdAt:{gte}}}),
      model.aggregate({where:{...where,state:'DONE',completedAt:{gte}},_sum:{amountCents:true},_count:true}),
      model.findMany({where:{...where,state:{not:'DONE'}},orderBy:{createdAt:'asc'}})
    ],{isolationLevel:'RepeatableRead'})
    return {name,open,todayOrders,todayCompleted:totals._count,todaySalesCents:totals._sum.amountCents??0,orders:rows.map(present)}
  }
  async orders(merchantId:string){
    const rows=await this.db.merchantOrder.findMany({where:{merchantId,onlinePaidAt:{not:null}},orderBy:{createdAt:'desc'}})
    return rows.map(present)
  }
  async vouchers(user:{id:string,name:string}){
    const rows=await this.db.merchantVoucher.findMany({where:{merchantId:user.id},orderBy:{validUntil:'desc'}})
    return rows.map(row=>presentVoucher(row,user.name))
  }
  async voucher(user:{id:string,name:string},code:string,confirm:boolean){
    const codeHash=digest(code),merchantId=user.id
    return this.db.$transaction(async tx=>{
      await tx.$queryRaw`SELECT id FROM "MerchantVoucher" WHERE "merchantId"=${merchantId} AND "codeHash"=${codeHash} FOR UPDATE`
      const row=await tx.merchantVoucher.findFirst({where:{merchantId,codeHash}})
      if(!row)fail(404,'未找到本店券，请检查券码和门店')
      if(!confirm||row.usedAt)return presentVoucher(row,user.name)
      const now=new Date()
      if(row.refund!=='NONE'||row.validFrom>now||row.validUntil<=now)fail(409,'券已过期、尚未生效或正在退款，请重新查询')
      const owner=await tx.merchant.findUniqueOrThrow({where:{id:merchantId},select:{account:true}})
      return presentVoucher(await tx.merchantVoucher.update({where:{id:row.id},data:{usedAt:now,operator:owner.account}}),user.name)
    })
  }
  async act(merchantId:string,id:string,input:DTO['Action']){
    const result=await this.db.$transaction(async tx=>{
      const where={id,merchantId,onlinePaidAt:{not:null}}
      await tx.$queryRaw`SELECT id FROM "MerchantOrder" WHERE id=${id} AND "merchantId"=${merchantId} FOR UPDATE`
      const row=await tx.merchantOrder.findFirst({where})
      if(!row)fail(404,'订单不存在')
      const transitions={
        accept:['NEW','COOKING'],ready:['COOKING',row.mode==='PICKUP'?'PICKUP':'READY'],
        dispatch:['READY','DELIVERING'],deliver:['DELIVERING','DONE'],collect:['PICKUP','DONE']
      } as const
      const [from,state]=transitions[input.action]
      if(row.state!==from||(['dispatch','deliver'].includes(input.action)&&row.mode!=='DELIVERY')||
        (input.action==='collect'&&row.mode!=='PICKUP'))fail(409,'订单状态已变化')
      if(input.action==='collect'){
        if(row.blockedUntil&&row.blockedUntil>new Date())fail(429,'核验已暂停，请稍后重试')
        if(!row.pickupHash||!await matches(input.code!,row.pickupHash)){
          const attempts=(row.blockedUntil?0:row.attempts)+1
          await tx.merchantOrder.update({where:{id},data:{attempts,blockedUntil:attempts>=5?new Date(Date.now()+900000):null}})
          return attempts>=5?429:400
        }
      }
      return present(await tx.merchantOrder.update({where:{id},data:{state,...(state==='DONE'?{completedAt:new Date(),pickupHash:null,attempts:0,blockedUntil:null}:{})}}))
    })
    if(typeof result==='number')fail(result,result===429?'核验暂停 15 分钟':'取餐码错误')
    return result
  }
}
