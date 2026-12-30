import {
  BadRequestException, Body, ConflictException, Controller, Delete, Get, Header,
  Headers, HttpCode, Inject, Injectable, NotFoundException, Param, ParseUUIDPipe,
  Post, Put, UnauthorizedException
} from '@nestjs/common'
import type { components } from '@repo/shared'
import type { Prisma } from './generated/prisma/client'
import { Database, digest } from './database'
import { check } from './validate-input'
import { UserAuth } from './user-auth'

type Api = components['schemas']
type Tx = Prisma.TransactionClient
const select = {id:true,recipient:true,phone:true,zoneId:true,detail:true,isDefault:true}

function fields(input:Api['AddressFields']) {
  const recipient=input.recipient.trim()
  const detail=input.detail.trim()
  if (!recipient || !detail || Array.from(recipient+detail).some(c=>c.charCodeAt(0)<32)) throw new BadRequestException()
  return {recipient,phone:input.phone,zoneId:input.zoneId,detail}
}

@Injectable()
export class AddressService {
  constructor(@Inject(Database) private db:Database) {}

  list(userId:string):Promise<Api['AddressView'][]> {
    return this.db.deliveryAddress.findMany({
      where:{userId,deleted:false},select,orderBy:[{isDefault:'desc'},{createdAt:'asc'},{id:'asc'}]
    })
  }

  async get(userId:string,id:string,tx:Tx=this.db):Promise<Api['AddressView']> {
    const row=await tx.deliveryAddress.findFirst({where:{userId,id,deleted:false},select})
    if (!row) throw new NotFoundException('地址不存在')
    return row
  }

  // Serialize all mutations of one address book, including the first insert.
  private write<T>(userId:string,fn:(tx:Tx)=>Promise<T>) {
    return this.db.$transaction(async tx=>{
      const rows=await tx.$queryRaw<{id:string}[]>`SELECT id FROM "AppUser" WHERE id=${userId} AND enabled FOR UPDATE`
      if (!rows.length) throw new UnauthorizedException('账号不可用')
      return fn(tx)
    })
  }

  create(userId:string,body:unknown) {
    const input=check('AddressCreate',body)
    const {requestId}=input
    const data=fields(input)
    const fingerprint=digest(JSON.stringify(data))
    return this.write(userId,async tx=>{
      const old=await tx.deliveryAddress.findUnique({
        where:{userId_requestId:{userId,requestId}},select:{id:true,deleted:true,fingerprint:true}
      })
      if (old) {
        if (old.deleted || old.fingerprint!==fingerprint) throw new ConflictException('请更换请求编号')
        return this.get(userId,old.id,tx)
      }
      const active=await tx.deliveryAddress.findFirst({where:{userId,deleted:false},select:{id:true}})
      return tx.deliveryAddress.create({
        data:{...data,userId,requestId,fingerprint,isDefault:!active},select
      })
    })
  }

  edit(userId:string,id:string,body:unknown) {
    const data=fields(check('AddressFields',body))
    return this.write(userId,async tx=>{
      await this.get(userId,id,tx)
      return tx.deliveryAddress.update({where:{id,userId},data,select})
    })
  }

  setDefault(userId:string,id:string) {
    return this.write(userId,async tx=>{
      const current=await this.get(userId,id,tx)
      if (current.isDefault) return current
      await tx.deliveryAddress.updateMany({where:{userId,isDefault:true},data:{isDefault:false}})
      return tx.deliveryAddress.update({where:{id,userId},data:{isDefault:true},select})
    })
  }

  remove(userId:string,id:string) {
    return this.write(userId,async tx=>{
      const current=await this.get(userId,id,tx)
      await tx.deliveryAddress.update({where:{id,userId},data:{
        deleted:true,isDefault:false,recipient:'',phone:'',detail:'',zoneId:0,fingerprint:''
      }})
      if (current.isDefault) {
        const next=await tx.deliveryAddress.findFirst({
          where:{userId,deleted:false},orderBy:[{createdAt:'asc'},{id:'asc'}],select:{id:true}
        })
        if (next) await tx.deliveryAddress.update({where:{id:next.id,userId},data:{isDefault:true}})
      }
      return {ok:true}
    })
  }
}

@Controller('addresses')
export class AddressController {
  constructor(@Inject(UserAuth) private auth:UserAuth,@Inject(AddressService) private service:AddressService) {}

  @Get()
  @Header('Cache-Control','no-store')
  async list(@Headers('authorization') h:string) {
    return this.service.list((await this.auth.session(h)).userId)
  }

  @Get(':id')
  @Header('Cache-Control','no-store')
  async get(@Headers('authorization') h:string,@Param('id',ParseUUIDPipe) id:string) {
    return this.service.get((await this.auth.session(h)).userId,id)
  }

  @Post()
  @HttpCode(200)
  async create(@Headers('authorization') h:string,@Body() body:unknown) {
    return this.service.create((await this.auth.session(h)).userId,body)
  }

  @Put(':id')
  async edit(@Headers('authorization') h:string,@Param('id',ParseUUIDPipe) id:string,@Body() body:unknown) {
    return this.service.edit((await this.auth.session(h)).userId,id,body)
  }

  @Put(':id/default')
  async setDefault(@Headers('authorization') h:string,@Param('id',ParseUUIDPipe) id:string) {
    return this.service.setDefault((await this.auth.session(h)).userId,id)
  }

  @Delete(':id')
  async remove(@Headers('authorization') h:string,@Param('id',ParseUUIDPipe) id:string) {
    return this.service.remove((await this.auth.session(h)).userId,id)
  }
}
