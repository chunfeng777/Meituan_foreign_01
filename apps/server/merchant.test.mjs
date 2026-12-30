import test from 'node:test'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {readFileSync} from 'node:fs'
import Ajv from 'ajv'
import YAML from 'yaml'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
process.env.TSX_TSCONFIG_PATH=import.meta.dirname+'/tsconfig.json'
require('tsx/cjs')
const {hashSecret,matches,Database}=require('./src/database.ts')
const {createApp}=require('./src/main.ts')
const spec=YAML.parse(readFileSync(new URL('../../docs/openapi.yaml',import.meta.url),'utf8'))
const ajv=new Ajv()
for(const [name,schema] of Object.entries(spec.components.schemas))ajv.addSchema(schema,'#/components/schemas/'+name)

test('salted secrets and leading zeroes',async()=>{
  const hashed=await hashSecret('0102')
  assert.equal(await matches('0102',hashed),true)
  assert.equal(await matches('102',hashed),false)
})
test('merchant HTTP contract and isolation',{skip:!process.env.TEST_DATABASE_URL},async t=>{
  process.env.DATABASE_URL=process.env.TEST_DATABASE_URL
  const app=await createApp()
  const db=app.get(Database)
  const owner=randomUUID(),other=randomUUID(),ids=[owner,other]
  t.after(async()=>{
    try{
      await db.$transaction([
        db.statementLine.deleteMany({where:{statement:{merchantId:{in:ids}}}}),
        db.merchantStatement.deleteMany({where:{merchantId:{in:ids}}}),
        db.financeCase.deleteMany({where:{merchantId:{in:ids}}}),
        db.merchantVoucher.deleteMany({where:{merchantId:{in:ids}}}),
        db.merchantProduct.deleteMany({where:{merchantId:{in:ids}}}),
        db.merchantSession.deleteMany({where:{merchantId:{in:ids}}}),
        db.merchantOrder.deleteMany({where:{merchantId:{in:ids}}}),
        db.merchant.deleteMany({where:{id:{in:ids}}})
      ])
    }finally{await app.close()}
  })
  await app.listen(0,'127.0.0.1')
  const base=await app.getUrl()
  let token=''
  async function call(method,path,body){
    const res=await fetch(base+path,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)})
    const doc=spec.paths[path.replace(/orders\/[^/]+/,'orders/{id}')][method.toLowerCase()].responses[res.status]
    assert.ok(doc)
    if(res.status===204)return {status:204}
    const data=await res.json()
    assert.ok(ajv.validate(doc.content['application/json'].schema,data),ajv.errorsText())
    return {status:res.status,data}
  }
  const password=randomUUID(),passwordHash=await hashSecret(password)
  await db.merchant.createMany({data:ids.map(id=>({id,name:id,account:id,passwordHash}))})
  const session='/merchant/session',dashboard='/merchant/dashboard'
  assert.equal((await call('GET',dashboard)).status,401)
  token=(await call('POST',session,{account:owner,password})).data.token
  assert.ok(token)
  await t.test('merchant finance decisions, settlement and reversals',async()=>{
    const {importFinance}=require('./src/finance-import.ts')
    const endpoint='/merchant/finance'
    const order=await db.merchantOrder.create({data:{merchantId:owner,mode:'DELIVERY',summary:'Finance test',amountCents:600,onlinePaidAt:new Date()}})
    const send=(action,target,amountCents=0,requestId=randomUUID())=>call('POST',endpoint,{action,target,amountCents,requestId,reason:'测试说明'})
    const id=randomUUID()
    assert.equal((await send('REFUND',order.id,450,id)).status,200)
    assert.equal((await send('REFUND',order.id,450,id)).data.cases.length,1)
    assert.equal((await send('REFUND',order.id,200)).status,409)
    const sessionToken=token
    token=(await call('POST',session,{account:other,password})).data.token
    assert.equal((await call('GET',endpoint)).data.cases.length,0)
    assert.equal((await send('AGREE',id)).status,409)
    token=sessionToken
    assert.equal((await send('AGREE',id)).data.cases[0].status,'PROCESSING')
    await importFinance(db,owner,{id,type:'REFUNDED',note:'退款回执 A'})
    assert.equal((await call('GET',endpoint)).data.cases[0].status,'SUCCEEDED')
    const parallel=await Promise.all([send('REFUND',order.id,150),send('REFUND',order.id,150)])
    assert.deepEqual(parallel.map(r=>r.status).sort(),[200,409])
    const voucher=await db.merchantVoucher.create({data:{merchantId:owner,title:'测试券',terms:'堂食',codeHash:randomUUID(),quantity:1,amountCents:200,validFrom:new Date(0),validUntil:new Date(),usedAt:new Date(),operator:owner}})
    const reversal=randomUUID()
    assert.equal((await send('REVERSE',voucher.id,0,reversal)).status,200)
    assert.equal((await send('REVERSE',voucher.id)).status,409)
    await importFinance(db,owner,{type:'APPROVE',id:reversal,note:'平台复核通过'})
    assert.equal((await db.merchantVoucher.findUniqueOrThrow({where:{id:voucher.id}})).usedAt,null)
    const voucherCase=randomUUID()
    assert.equal((await send('REFUND',voucher.id,200,voucherCase)).status,200)
    assert.equal((await db.merchantVoucher.findUniqueOrThrow({where:{id:voucher.id}})).refund,'PENDING')
    await send('REJECT',voucherCase)
    assert.equal((await db.merchantVoucher.findUniqueOrThrow({where:{id:voucher.id}})).refund,'NONE')
    await importFinance(db,owner,{type:'STATEMENT',currency:'USD',period:'2026-12',lines:[
      {source:order.id,channel:'OFFLINE',goods:600,delivery:80,commission:20,refund:0,adjustment:5}]})
    const statement=(await call('GET',endpoint)).data.statements[0]
    assert.equal(statement.lines[0].net,65)
    assert.equal((await send('DISPUTE',statement.id)).data.statements[0].status,'DISPUTED')
    await importFinance(db,owner,{type:'RESOLVE',id:statement.id,note:'明细已复核'})
    assert.equal((await send('CONFIRM',statement.id)).data.statements[0].status,'CONFIRMED')
    await importFinance(db,owner,{type:'PAID',id:statement.id,note:'打款凭证 A',paidAt:new Date().toISOString()})
    assert.equal((await call('GET',endpoint)).data.statements[0].status,'PAID')
    await db.merchantVoucher.delete({where:{id:voucher.id}})
    await db.merchantOrder.delete({where:{id:order.id}})
  })
  await t.test('paid order list and atomic coupon redemption',async()=>{
    const code=randomUUID().replaceAll('-','').toUpperCase()
    const {digest}=require('./src/database.ts')
    const where={codeHash:digest(code)}
    await db.merchantVoucher.create({data:{...where,merchantId:owner,title:'双人餐',terms:'堂食',amountCents:999,quantity:2,validFrom:new Date(0),validUntil:new Date(Date.now()+60000)}})
    const post=(action)=>call('POST','/merchant/vouchers/'+action,{code})
    assert.equal((await call('GET','/merchant/orders')).status,200)
    assert.equal((await post('lookup')).data.usedAt,'')
    token=(await call('POST',session,{account:other,password})).data.token
    assert.equal((await post('redeem')).status,404)
    token=(await call('POST',session,{account:owner,password})).data.token
    await db.merchantVoucher.update({where,data:{refund:'PENDING'}})
    assert.equal((await post('redeem')).status,409)
    await db.merchantVoucher.update({where,data:{refund:'NONE'}})
    const results=await Promise.all([post('redeem'),post('redeem')])
    assert.ok(results[0].data.usedAt)
    assert.deepEqual(results[0].data,results[1].data)
    assert.equal((await call('GET','/merchant/vouchers')).data[0].operator,owner)
  })
  await t.test('catalog versions, isolation, stock and review gates',async()=>{
    const get=async()=> (await call('GET','/merchant/catalog')).data
    const save=p=>call('PUT','/merchant/products',p)
    const categories=data=>call('PUT','/merchant/categories',{renameFrom:'',renameTo:'',...data})
    const choice={name:'Regular',extra:0,stock:2,selected:true}
    const group={name:'Size',mandatory:true,max:1,choices:[choice]}
    const product={id:'',version:0,name:'Meal',category:'Lunch',description:'Rice',image:'',kind:'FOOD',
      price:800,original:1000,listed:false,stock:5,groups:[group]}
    assert.deepEqual(await get(),{version:0,categories:[],items:[]})
    assert.equal((await save({...product,merchantId:other})).status,400)
    assert.equal((await save({...product,stock:-2})).status,400)
    assert.equal((await save({...product,listed:true})).status,409)
    assert.equal((await save({...product,groups:[{...group,choices:[choice,choice]}]})).status,409)
    const draft=await save(product)
    assert.equal(draft.status,200)
    const id=draft.data.items[0].id
    assert.equal((await save(product)).status,409)
    const batch=async(action,changes={})=>call('POST','/merchant/products/batch',{
      version:(await get()).version,ids:[id],price:0,category:'',action,...changes})
    const first=token
    token=(await call('POST',session,{account:other,password})).data.token
    assert.equal((await get()).items.length,0)
    assert.equal((await save({...product,id})).status,404)
    assert.equal((await batch('LIST')).status,404)
    token=first
    const image='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2Q=='
    const edit={...product,id,image,version:1,listed:true}
    assert.equal((await save({...edit,stock:0})).status,409)
    assert.equal((await save({...edit,groups:[{...group,choices:[{...choice,stock:0}]}]})).status,409)
    assert.deepEqual((await Promise.all([save(edit),save(edit)])).map(r=>r.status).sort(),[200,409])
    assert.equal((await batch('PRICE',{price:600,ids:[id,randomUUID()]})).status,404)
    assert.equal((await get()).items[0].price,800)
    assert.equal((await batch('PRICE',{price:600})).data.items[0].price,600)
    assert.equal((await batch('TODAY')).data.items[0].status,'SOLD')
    assert.equal((await batch('RESTORE')).data.items[0].status,'LIVE')
    assert.equal((await categories({version:(await get()).version,categories:[]})).status,409)
    const renamed=await categories({version:(await get()).version,renameFrom:'Lunch',renameTo:'Rice',categories:[{name:'Rice',visible:false}]})
    assert.equal(renamed.data.items[0].status,'HIDDEN')
    assert.equal(renamed.data.items[0].category,'Rice')
    assert.equal((await batch('UNLIST')).data.items[0].status,'OFF')
    const info=await save({...product,version:(await get()).version,kind:'INFO',category:'华人租房',groups:[],image,stock:-1,original:0})
    assert.equal(info.data.items[0].review,'PENDING')
    assert.equal((await batch('LIST',{ids:[info.data.items[0].id]})).status,409)
  })
  assert.equal((await call('PUT','/merchant/opening',{open:true,merchantId:other})).status,400)
  assert.equal((await call('PUT','/merchant/opening',{open:true})).data.open,true)
  async function order(merchantId,mode='DELIVERY',onlinePaidAt=new Date()){
    const row=await db.merchantOrder.create({data:{merchantId,mode,summary:'测试',amountCents:800,onlinePaidAt,pickupHash:await hashSecret('0123')}})
    return async(action,code)=>(await call('POST','/merchant/orders/'+row.id+'/actions',{action,code})).status
  }
  assert.equal(await (await order(other))('accept'),404)
  assert.equal(await (await order(owner,'DELIVERY',null))('accept'),404)
  const delivery=await order(owner),pickup=await order(owner,'PICKUP')
  assert.equal((await call('GET',dashboard)).data.orders.length,2)
  for(const act of [delivery,pickup]){
    assert.equal(await act('accept'),200)
    assert.equal(await act('ready'),200)
  }
  assert.equal(await delivery('deliver'),409)
  assert.equal(await delivery('dispatch'),200)
  assert.deepEqual((await Promise.all([delivery('deliver'),delivery('deliver')])).sort(),[200,409])
  assert.equal(await pickup('collect','9999'),400)
  assert.equal(await pickup('collect','0123'),200)
  assert.equal((await call('GET',dashboard)).data.todaySalesCents,1600)
  const locked=await order(owner,'PICKUP')
  await locked('accept');await locked('ready')
  for(let i=1;i<=5;i++)assert.equal(await locked('collect','1234'),i===5?429:400)
  assert.equal(await locked('collect','0123'),429)
  assert.equal((await call('DELETE',session)).status,204)
  assert.equal((await call('GET',dashboard)).status,401)
})

test('public app catalog honors merchant and listing visibility', {skip:!process.env.TEST_DATABASE_URL}, async t=>{
  process.env.DATABASE_URL=process.env.TEST_DATABASE_URL
  const app=await createApp()
  const db=app.get(Database)
  const merchantId=randomUUID()
  t.after(async()=>{
    try {
      await db.merchantProduct.deleteMany({where:{merchantId}})
      await db.merchant.deleteMany({where:{id:merchantId}})
    } finally { await app.close() }
  })
  await app.listen(0,'127.0.0.1')
  const base=await app.getUrl()
  async function read(path,status=200){
    const response=await fetch(base+path)
    assert.equal(response.status,status)
    const schema=spec.paths[path.split('?')[0].replace(/^\/local-services\/.+$/, '/local-services/{id}')].get.responses[status].content['application/json'].schema
    const body=await response.json()
    assert.ok(ajv.validate(schema,body),ajv.errorsText())
    return body
  }
  const home=await read('/app/home-config')
  assert.ok(home.tilePage1.some(t=>t.action==='food'))
  await read('/app/catalog?merchantId=123',400)
  const merchant=await db.merchant.create({data:{
    id:merchantId,name:'测试门店',account:merchantId,passwordHash:'unusable',
    categories:[{name:'主食',visible:true},{name:'隐藏',visible:false}]
  }})
  const fields={merchantId,kind:'FOOD',price:850,original:1000,stock:5,listed:true,
    groups:[],category:'主食',description:'说明',image:'test',position:0}
  const cases=[
    {name:'米饭'}, {name:'套餐',kind:'DEAL'}, {name:'隐藏',category:'隐藏'},
    {name:'下架',listed:false},{name:'无库存',stock:0},{name:'暂停',soldUntil:new Date(Date.now()+60000)},
    {name:'未审',kind:'INFO',category:'华人租房',review:'PENDING'},
    {name:'租房',kind:'INFO',category:'华人租房',review:'APPROVED',zoneId:2,contacts:[{enabled:true,channel:'wechat',value:'shop_example'},{enabled:false,channel:'phone',value:'12345678'}]}
  ]
  await db.merchantProduct.createMany({data:cases.map(x=>({...fields,...x}))})
  const items=async()=> (await read('/app/catalog')).items.filter(x=>x.merchantId===merchant.publicId)
  assert.deepEqual(await items(),[])
  await db.merchant.update({where:{id:merchantId},data:{open:true}})
  const visible=await items()
  assert.deepEqual(visible.map(x=>x.title).sort(),['米饭','套餐','租房'].sort())
  assert.equal(visible.find(x=>x.isFood).price,8.5)
  assert.equal(visible.find(x=>x.isLocalService).price,'$8.5')
  const listing=visible.find(x=>x.isLocalService)
  const path='/local-services/'+listing.id
  assert.deepEqual((await read(path)).contacts,[{channel:'wechat',value:'shop_example'}])
  assert.ok((await read('/app/search?q=米饭')).items.some(x=>x.merchantId===merchant.publicId))
  assert.ok((await read('/local-services?categoryId=3&zoneId=2&pricing=quoted')).items.some(x=>x.id===listing.id))
  await read('/app/search',400)
  await read('/local-services?page=0',400)
  await read('/local-services?zoneId=4',400)
  await read('/local-services/'+visible.find(x=>x.isFood).id,404)
  await db.merchantProduct.update({where:{publicId:listing.id},data:{review:'PENDING'}})
  await read(path,404)
  await db.merchant.update({where:{id:merchantId},data:{enabled:false}})
  assert.deepEqual(await items(),[])
})
