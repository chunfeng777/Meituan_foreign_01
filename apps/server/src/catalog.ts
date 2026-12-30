import { Body, Controller, Get, Headers, HttpCode, Inject, Injectable, Post, Put } from '@nestjs/common'
import { check } from './validate-input'
import type { components } from '@repo/shared'
import type { MerchantProduct, Prisma } from './generated/prisma/client'
import { Database } from './database'
import { fail, MerchantService } from './merchant-service'

type Types = components['schemas']
type Tx = Prisma.TransactionClient
type Category = Types['Category']
type Product = Types['Product']
type Input = Types['ProductInput']
const infoKinds = ['二手车买卖', '二手易货', '招工找工', '华人租房']
function uniqueNames(rows: { name: string }[]) {
  if (
    rows.some((x) => !x.name.trim() || x.name.trim() !== x.name) ||
    new Set(rows.map((x) => x.name.toLowerCase())).size !== rows.length
  )
    fail(409, '名称不能为空、重复或带首尾空格')
}
function exhausted(p: { stock: number; groups: Types['SpecGroup'][] }) {
  return p.stock === 0 || p.groups.some((g) => g.mandatory && g.choices.every((c) => c.stock === 0))
}
function validate(p: Input) {
  uniqueNames([p])
  if (!p.category.trim() || p.category !== p.category.trim()) fail(409, '请填写分类')
  if (
    p.image &&
    (!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(p.image) ||
      Buffer.from(p.image.slice(23), 'base64').readUInt16BE(
        Buffer.from(p.image.slice(23), 'base64').length - 2,
      ) !== 65497)
  )
    fail(409, '请重新选择商品图片')
  if (p.kind === 'INFO') {
    if (!infoKinds.includes(p.category) || p.listed || p.groups.length || p.stock !== -1 || p.original)
      fail(409, '展示信息不支持交易属性')
    if (!p.image || !p.description.trim()) fail(409, '提交审核前请补全图片和说明')
  } else if (!p.price || (p.original && p.original < p.price)) fail(409, '售价须大于零，原价不可低于售价')
  uniqueNames(p.groups)
  for (const g of p.groups) {
    uniqueNames(g.choices)
    if (!g.choices.length || g.max > g.choices.length || g.choices.filter((c) => c.selected).length > g.max)
      fail(409, '请检查规格选项、最多可选数和默认项')
  }
}
export function present(p: MerchantProduct, categories: Category[]): Product {
  const groups = p.groups as Types['SpecGroup'][]
  const hidden = p.kind !== 'INFO' && !categories.some((c) => c.name === p.category && c.visible)
  const sold = p.soldUntil && p.soldUntil > new Date()
  const status =
    p.kind === 'INFO' && p.review !== 'APPROVED'
      ? 'REVIEW'
      : !p.listed
        ? 'OFF'
        : hidden
          ? 'HIDDEN'
          : sold || exhausted({ stock: p.stock, groups })
            ? 'SOLD'
            : 'LIVE'
  return {
    id: p.id,
    name: p.name,
    kind: p.kind as Product['kind'],
    category: p.category,
    description: p.description,
    price: p.price,
    original: p.original,
    image: p.image,
    stock: p.stock,
    listed: p.listed,
    review: p.review as Product['review'],
    until: sold ? p.soldUntil!.toISOString() : '',
    updated: p.updatedAt.toISOString(),
    groups,
    status,
  }
}

@Injectable()
export class CatalogService {
  constructor(@Inject(Database) private db: Database) {}
  async catalog(
    merchantId: string,
    edit?: Types['CategoryEdit'] | Input | Types['BatchEdit'],
  ): Promise<Types['Catalog']> {
    return this.db.$transaction(
      async (tx) => {
        if (edit) {
          const lock = await tx.merchant.updateMany({
            where: { id: merchantId, enabled: true, catalogVersion: edit.version },
            data: { catalogVersion: { increment: 1 } },
          })
          if (!lock.count) fail(409, '目录已变化，请刷新后重试')
        } else await tx.$queryRaw`SELECT id FROM "Merchant" WHERE id=${merchantId} FOR SHARE`
        const store = await tx.merchant.findUniqueOrThrow({
          where: { id: merchantId },
          select: { categories: true, catalogVersion: true },
        })
        let cats = store.categories as Category[]
        if (edit) {
          if ('categories' in edit) {
            uniqueNames(edit.categories)
            const { renameFrom, renameTo } = edit
            if (renameFrom || renameTo) {
              if (
                !cats.some((c) => c.name === renameFrom) ||
                cats.some((c) => c.name === renameTo) ||
                !edit.categories.some((c) => c.name === renameTo)
              )
                fail(409, '分类名称冲突')
              await tx.merchantProduct.updateMany({
                where: { merchantId, category: renameFrom, kind: { not: 'INFO' } },
                data: { category: renameTo },
              })
            }
            cats = edit.categories
            if (
              await tx.merchantProduct.count({
                where: {
                  merchantId,
                  kind: { not: 'INFO' },
                  ...(cats.length ? { category: { notIn: cats.map((c) => c.name) } } : {}),
                },
              })
            )
              fail(409, '请先移走分类下的商品')
          } else if ('ids' in edit) await this.batch(tx, merchantId, cats, edit, store.catalogVersion)
          else await this.save(tx, merchantId, cats, edit, store.catalogVersion)
          await tx.merchant.update({ where: { id: merchantId }, data: { categories: cats } })
        }
        const items = await tx.merchantProduct.findMany({
          where: { merchantId },
          orderBy: { position: 'desc' },
        })
        return { version: store.catalogVersion, categories: cats, items: items.map((p) => present(p, cats)) }
      },
      { timeout: 15000 },
    )
  }
  private async save(tx: Tx, merchantId: string, cats: Category[], p: Input, position: number) {
    validate(p)
    const old = p.id ? await tx.merchantProduct.findFirst({ where: { merchantId, id: p.id } }) : null
    if (p.id && !old) fail(404, '商品不存在')
    if (old && old.kind !== p.kind) fail(409, '不能更换商品业务类型')
    if (p.kind !== 'INFO' && !cats.some((c) => c.name === p.category)) {
      if (cats.length >= 100) fail(409, '分类数量达到上限')
      cats.push({ name: p.category, visible: true })
      uniqueNames(cats)
    }
    if (p.listed && (!p.image || !p.description.trim() || (!old?.listed && exhausted(p))))
      fail(409, '上架前请补全图片、说明与可售库存')
    const data = {
      name: p.name,
      kind: p.kind,
      category: p.category,
      description: p.description,
      image: p.image,
      groups: p.groups,
      stock: p.stock,
      price: p.price,
      original: p.original,
      listed: p.listed,
      review: p.kind === 'INFO' ? 'PENDING' : 'NONE',
    }
    if (old) await tx.merchantProduct.update({ where: { id: p.id, merchantId }, data })
    else await tx.merchantProduct.create({ data: { ...data, merchantId, position } })
  }
  private async batch(tx: Tx, merchantId: string, cats: Category[], e: Types['BatchEdit'], position: number) {
    if (!e.ids.length || new Set(e.ids).size !== e.ids.length) fail(400, '请选择商品')
    const where = { merchantId, id: { in: e.ids } }
    const rows = await tx.merchantProduct.findMany({ where })
    if (rows.length !== e.ids.length) fail(404, '商品不存在')
    if (
      rows.some(
        (p) => p.kind === 'INFO' && (!['LIST', 'UNLIST'].includes(e.action) || p.review !== 'APPROVED'),
      )
    )
      fail(409, '仅已通过审核的展示商品可上下架')
    const data: Prisma.MerchantProductUpdateManyMutationInput = {}
    switch (e.action) {
      case 'TOP':
        if (rows.length !== 1) fail(400, '请选择单个商品')
        data.position = position
        break
      case 'MOVE':
        if (!cats.some((c) => c.name === e.category)) fail(409, '目标分类不存在')
        data.category = e.category
        break
      case 'PRICE':
        if (!e.price || rows.some((p) => p.original > 0 && p.original < e.price))
          fail(409, '售价必须大于零并且不能高于原价')
        data.price = e.price
        break
      case 'LIST':
        if (rows.some((p) => !p.image || !p.description.trim() || exhausted(present(p, cats))))
          fail(409, '请检查图片、商品说明与库存')
        data.listed = true
        break
      case 'UNLIST':
        data.listed = false
        break
      case 'TODAY':
        data.soldUntil = new Date((Math.floor((Date.now() + 10800000) / 86400000) + 1) * 86400000 - 10800000)
        break
      case 'SOLD':
        data.soldUntil = new Date('9999-12-31T00:00:00Z')
        break
      case 'RESTORE':
        data.soldUntil = null
        break
    }
    await tx.merchantProduct.updateMany({ where, data })
  }
}

@Controller('merchant')
export class CatalogController {
  constructor(
    @Inject(MerchantService) private auth: MerchantService,
    @Inject(CatalogService) private service: CatalogService,
  ) {}
  @Get('catalog')
  async get(@Headers('authorization') token: string) {
    return this.service.catalog((await this.auth.auth(token)).id)
  }
  @Put('products')
  async save(@Headers('authorization') token: string, @Body() value: unknown) {
    return this.service.catalog((await this.auth.auth(token)).id, check('ProductInput', value))
  }
  @Post('products/batch')
  @HttpCode(200)
  async batch(@Headers('authorization') token: string, @Body() value: unknown) {
    return this.service.catalog((await this.auth.auth(token)).id, check('BatchEdit', value))
  }
  @Put('categories')
  async categories(@Headers('authorization') token: string, @Body() value: unknown) {
    return this.service.catalog((await this.auth.auth(token)).id, check('CategoryEdit', value))
  }
}
