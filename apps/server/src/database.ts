import { Injectable } from '@nestjs/common'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from './generated/prisma/client'
import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto'
import { promisify } from 'node:util'

@Injectable()
export class Database extends PrismaClient {
  constructor() {
    if (!process.env.DATABASE_URL) throw Error('请配置 DATABASE_URL')
    super({adapter:new PrismaPg({connectionString:process.env.DATABASE_URL})})
  }
  async onModuleDestroy() { await this.$disconnect() }
}

export const digest=(s:string)=>createHash('sha256').update(s).digest('hex')
export async function hashSecret(secret:string,salt=randomBytes(16).toString('hex')){
  const key=await promisify(scrypt)(secret,salt,64) as Buffer
  return salt+':'+key.toString('hex')
}
export async function matches(secret:string,hash:string){
  const given=await hashSecret(secret,hash.split(':')[0])
  return given.length===hash.length && timingSafeEqual(Buffer.from(given),Buffer.from(hash))
}
