import { NotFoundException, Param, BadRequestException, Controller, Get, Inject, Injectable, Query } from '@nestjs/common'
import type { components } from '@repo/shared'
import type { Prisma } from './generated/prisma/client'
import { Database } from './database'
import { present } from './catalog'

type Types = components['schemas']
const categories = ['二手车买卖','二手易货','招工找工','华人租房','酒店预订','接送机','翻译陪同','装修对接']
const zones = ['全部区域','海滨区','中心区','城南区']

@Injectable()
export class AppCatalogService {
  constructor(@Inject(Database) private db: Database) {}

  async home(): Promise<Types['AppHome']> {
    const rows = await this.db.homeTile.findMany({
      where: { enabled: true }, orderBy: [{position:'asc'}, {id:'asc'}]
    })
    const result: Types['AppHome'] = {
      regionName:'索马里南部', zones, serviceCategories:categories,
      tilePage1:[], tilePage2:[], localCategoryTiles:[], directoryGroups:[]
    }
    for (const {page,section,id,name,icon,color,action,categoryId} of rows) {
      const tile = {id,name,icon,color,action,...(categoryId === null ? {} : {categoryId})}
      if (page === 1) result.tilePage1.push(tile)
      if (page === 2) result.tilePage2.push(tile)
      if (action === 'local') result.localCategoryTiles.push(tile)
      if (section) {
        let group = result.directoryGroups.find(g=>g.title===section)
        if (!group) {
          group = {title:section,items:[]}
          result.directoryGroups.push(group)
        }
        group.items.push(tile)
      }
    }
    result.localCategoryTiles.sort((a,b)=>a.id-b.id)
    return result
  }

  async catalog(filter: Prisma.MerchantProductWhereInput = {}, detail?: Types['LocalDetail']['contacts']): Promise<Types['AppCatalog']> {
    const result: Types['AppCatalog'] = {
      items:[], merchants:[], marketCategories:[], pharmacyStores:[], pharmacyMeds:[]
    }
    const [tiles, stores] = await this.db.$transaction([
      this.db.homeTile.findMany({where:{enabled:true}, select:{action:true,categoryId:true}}),
      this.db.merchant.findMany({
        where:{enabled:true,open:true}, orderBy:{publicId:'asc'},
        select:{publicId:true,name:true,categories:true,products:{
          omit:{contacts:!detail},where:{AND:[filter],listed:true, OR:[{kind:'INFO',review:'APPROVED'},{kind:{in:['FOOD','DEAL']}}]},
          orderBy:[{position:'desc'},{publicId:'asc'}]
        }}
      })
    ],{isolationLevel:'RepeatableRead'})
    for (const store of stores) {
      const foodItemIds:number[] = [], dealItemIds:number[] = []
      let coverImage = '', cuisineTag = ''
      for (const row of store.products) {
        const p = present(row,store.categories as Types['Category'][])
        if (p.status !== 'LIVE') continue
        const isLocalService = p.kind === 'INFO', isDeal = p.kind === 'DEAL', isFood = p.kind === 'FOOD'
        const categoryId = isLocalService ? categories.indexOf(p.category) : isDeal ? -2 : -1
        if (!tiles.some(t=>isLocalService ? t.action==='local' && t.categoryId===categoryId :
          t.action===(isDeal?'deals':'food'))) continue
        if (detail && isLocalService) detail.push(...publicContacts(row.contacts))
        if (isFood) foodItemIds.push(row.publicId)
        if (isDeal) dealItemIds.push(row.publicId)
        if (!isLocalService && !coverImage) {
          coverImage=p.image
          cuisineTag=p.category
        }
        result.items.push({
          id:row.publicId, title:p.name, subtitle:p.category,
          price:isLocalService ? (p.price ? '$'+p.price/100 : '面议') : p.price/100,
          ...(p.original ? {originalPrice:p.original/100} : {}),
          categoryId,zoneId:row.zoneId,merchantName:store.name,merchantId:store.publicId,
          description:p.description,image:p.image,isDeal,isFood,isMarket:false,isLocalService
        })
      }
      if (foodItemIds.length || dealItemIds.length) result.merchants.push({
        id:store.publicId,name:store.name,foodItemIds,dealItemIds,coverImage,cuisineTag,
        rating:0,distanceKm:0,arrivalMinutes:0,monthlySales:0,deliveryFee:0,zoneId:0,zoneName:'',openHours:''
      })
    }
    return result
  }
}

@Controller()
export class AppCatalogController {
  constructor(@Inject(AppCatalogService) private service: AppCatalogService) {}

  @Get('app/home-config')
  home(@Query() params: Record<string,unknown>) {
    if (Object.keys(params).length) throw new BadRequestException()
    return this.service.home()
  }

  @Get('app/catalog')
  catalog(@Query() params: Record<string,unknown>) {
    if (Object.keys(params).length) throw new BadRequestException()
    return this.service.catalog()
  }
  @Get('app/search')
  search(@Query() params: Record<string, unknown>) {
    return this.list(params,false)
  }

  @Get('local-services')
  local(@Query() params: Record<string, unknown>) {
    return this.list(params,true)
  }

  private async list(params: Record<string,unknown>, local: boolean): Promise<Types['AppPage']> {
    const allowed = local ? ['categoryId','zoneId','pricing','page','q'] : ['page','q']
    if (Object.keys(params).some(k=>!allowed.includes(k))) throw new BadRequestException()
    const page = params.page===undefined ? 1 : integer(params.page,1,10000)
    const where: Prisma.MerchantProductWhereInput = local ? {kind:'INFO'} : {}
    if (!local || params.q!==undefined) {
      const q=params.q
      if (typeof q!=='string' || !q.trim() || q.length>60) throw new BadRequestException()
      const match={contains:q.trim().replace(/[\\%_]/g,'\\$&'),mode:'insensitive' as const}
      where.OR=[{name:match},{category:match},{merchant:{name:match}}]
    }
    if (params.categoryId!==undefined) where.category=categories[integer(params.categoryId,0,3)]
    if (params.zoneId!==undefined) where.zoneId=integer(params.zoneId,1,3)
    if (params.pricing!==undefined) {
      if (params.pricing==='quoted') where.price={gt:0}
      else if (params.pricing==='negotiable') where.price=0
      else throw new BadRequestException()
    }
    const {items}=await this.service.catalog(where)
    const end=page*20
    return {items:items.slice(end-20,end),page,more:items.length>end}
  }

  @Get('local-services/:id')
  async detail(@Param('id') id:string,@Query() params:Record<string,unknown>):Promise<Types['LocalDetail']>{
    if (Object.keys(params).length) throw new BadRequestException()
    const contacts:Types['LocalDetail']['contacts']=[]
    const {items}=await this.service.catalog({kind:'INFO',publicId:integer(id,1,2147483647)},contacts)
    if (!items.length) throw new NotFoundException('商品不存在或已下架')
    return {item:items[0],contacts}
  }
}

function integer(value:unknown,min:number,max:number){
  if(typeof value!=='string'||!/^(0|[1-9]\d*)$/.test(value)||Number(value)<min||Number(value)>max)
    throw new BadRequestException()
  return Number(value)
}

function publicContacts(raw:Prisma.JsonValue):Types['LocalDetail']['contacts']{
  const contacts:Types['LocalDetail']['contacts']=[]
  if (!Array.isArray(raw)) return contacts
  for (const field of raw) {
    if (!field || typeof field!=='object' || Array.isArray(field) || field.enabled!==true) continue
    const {channel,value}=field
    if (typeof value!=='string'||!value.trim()||value.length>512) continue
    if ((channel==='phone'||channel==='whatsapp') && /^\+?[0-9]{6,15}$/.test(value))
      contacts.push({channel,value})
    if (channel==='wechat' && /^[a-zA-Z0-9_-]{5,32}$/.test(value)) contacts.push({channel,value})
    if (channel==='qr' && /^https:\/\/[^\s/]+\/.+/.test(value)) contacts.push({channel,value})
    if (channel==='support' && value==='platform') contacts.push({channel,value})
  }
  return contacts
}
