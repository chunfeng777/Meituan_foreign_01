import {Body, Controller, Delete, Get, Headers, HttpCode, Inject, Ip, Param, Post, Put} from '@nestjs/common'
import { MerchantService,fail } from './merchant-service'

function check(body:unknown,keys:string[]):asserts body is Record<string,unknown>{
  if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).length!==keys.length||
    !keys.every(k=>Object.hasOwn(body,k)))fail(400,'请求字段不正确')
}
@Controller('merchant')
export class MerchantController {
  constructor(@Inject(MerchantService) private service:MerchantService){}
  @Post('session') @HttpCode(200)
  login(@Body() body:unknown,@Ip() ip:string){
    check(body,['account','password'])
    const {account,password}=body
    if(typeof account!=='string'||!/^[-a-zA-Z0-9_]{3,48}$/.test(account)||typeof password!=='string'||password.length<12||password.length>128)fail(400,'请检查账号和密码格式')
    return this.service.login({account,password},ip)
  }
  @Delete('session') @HttpCode(204)
  async logout(@Headers('authorization') auth:string){
    await this.service.logout((await this.service.auth(auth)).hash)
  }
  @Get('dashboard')
  async get(@Headers('authorization') auth:string){
    return this.service.dashboard(await this.service.auth(auth))
  }
  @Get('orders')
  async orders(@Headers('authorization') auth:string){
    return this.service.orders((await this.service.auth(auth)).id)
  }
  @Get('vouchers')
  async vouchers(@Headers('authorization') auth:string){
    return this.service.vouchers(await this.service.auth(auth))
  }
  private async voucher(auth:string,body:unknown,confirm:boolean){
    const user=await this.service.auth(auth)
    check(body,['code'])
    if(typeof body.code!=='string'||!/^[A-Z0-9]{8,32}$/.test(body.code))fail(400,'券码格式无效')
    return this.service.voucher(user,body.code,confirm)
  }
  @Post('vouchers/lookup') @HttpCode(200)
  lookup(@Headers('authorization') auth:string,@Body() body:unknown){return this.voucher(auth,body,false)}
  @Post('vouchers/redeem') @HttpCode(200)
  redeem(@Headers('authorization') auth:string,@Body() body:unknown){return this.voucher(auth,body,true)}
  @Put('opening')
  async opening(@Headers('authorization') auth:string,@Body() body:unknown){
    const {id}=await this.service.auth(auth)
    check(body,['open'])
    if(typeof body.open!=='boolean')fail(400,'营业状态无效')
    return this.service.opening(id,body.open)
  }
  @Post('orders/:id/actions') @HttpCode(200)
  async action(@Headers('authorization') auth:string,@Param('id') id:string,@Body() body:unknown){
    const user=await this.service.auth(auth)
    if(!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id))fail(400,'编号无效')
    check(body,['action',...(typeof body==='object'&&body!==null&&'action' in body&&body.action==='collect'?['code']:[])])
    const {action,code}=body
    if(action==='collect'&&typeof code==='string'&&/^(?:\d{4}|\d{6})$/.test(code))return this.service.act(user.id,id,{action,code})
    if(action==='accept'||action==='ready'||action==='dispatch'||action==='deliver')return this.service.act(user.id,id,{action})
    fail(400,'操作或取餐码格式无效')
  }
}
