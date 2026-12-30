import {
  BadRequestException, Body, Controller, Get, Header, Headers, HttpCode,
  HttpException, Inject, Injectable, Post, ServiceUnavailableException, UnauthorizedException
} from '@nestjs/common'
import { randomBytes } from 'node:crypto'
import type { components } from '@repo/shared'
import { Database, digest } from './database'
import { check } from './validate-input'

type Api = components['schemas']
const lifetime = 7 * 86400000

@Injectable()
export class Wechat {
  async exchange(code: string) {
    const appId = process.env.WX_APP_ID
    const secret = process.env.WX_APP_SECRET
    if (!appId || !secret) throw new ServiceUnavailableException()
    const url = new URL('https://api.weixin.qq.com/sns/jscode2session')
    url.search = new URLSearchParams({
      appid: appId, secret, js_code: code, grant_type: 'authorization_code'
    }).toString()
    let data: Record<string, unknown>
    try {
      const response = await fetch(url, { redirect:'error', signal:AbortSignal.timeout(5000) })
      if (!response.ok) throw new Error()
      data = await response.json() as Record<string, unknown>
    } catch {
      throw new ServiceUnavailableException()
    }
    if (data?.errcode === 40029 || data?.errcode === 40163 || data?.errcode === 40226)
      throw new UnauthorizedException('请重新登录')
    if (data?.errcode === 45011) throw new HttpException('请稍后再试',429)
    if (!data || (data.errcode !== undefined && data.errcode !== 0) ||
        typeof data.openid !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(data.openid) ||
        typeof data.session_key !== 'string' || !data.session_key)
      throw new ServiceUnavailableException()
    return {appId,openId:data.openid}
  }
}

@Injectable()
export class UserAuth {
  constructor(@Inject(Database) private db: Database, @Inject(Wechat) private wechat: Wechat) {}

  async login(body: unknown): Promise<Api['UserLogin']> {
    const {code} = check('WxLogin',body)
    const identity = await this.wechat.exchange(code)
    const token = 'u_' + randomBytes(32).toString('hex')
    const expiresAt = new Date(Date.now()+lifetime)
    return this.db.$transaction(async tx=>{
      const user = await tx.appUser.upsert({
        where:{appId_openId:identity},create:identity,update:{openId:identity.openId},
        select:{id:true,enabled:true}
      })
      if (!user.enabled) throw new UnauthorizedException('账号不可用')
      const userId = user.id
      await tx.appSession.deleteMany({where:{userId,expiresAt:{lte:new Date()}}})
      await tx.appSession.create({data:{userId,hash:digest(token),expiresAt}})
      return {userId,token,expiresAt:expiresAt.toISOString()}
    })
  }

  async session(header?:string) {
    if (!header || !/^Bearer u_[a-f0-9]{64}$/.test(header)) throw new UnauthorizedException('请登录')
    const session=await this.db.appSession.findFirst({
      where:{hash:digest(header.slice(7)),expiresAt:{gt:new Date()},user:{enabled:true}},
      select:{userId:true,hash:true,expiresAt:true}
    })
    if (!session) throw new UnauthorizedException('请重新登录')
    return session
  }

  async logout(header:string) {
    const {hash}=await this.session(header)
    await this.db.appSession.deleteMany({where:{hash}})
    return {ok:true}
  }
}

@Controller('auth')
export class UserController {
  constructor(@Inject(UserAuth) private auth:UserAuth) {}

  @Post('wx-login')
  @HttpCode(200)
  @Header('Cache-Control','no-store')
  login(@Body() body:unknown) {
    if (!body) throw new BadRequestException()
    return this.auth.login(body)
  }

  @Get('me')
  @Header('Cache-Control','no-store')
  async me(@Headers('authorization') header:string):Promise<Api['UserSession']> {
    const {userId,expiresAt}=await this.auth.session(header)
    return {userId,expiresAt:expiresAt.toISOString()}
  }

  @Post('logout')
  @HttpCode(200)
  logout(@Headers('authorization') header:string) {
    return this.auth.logout(header)
  }
}
