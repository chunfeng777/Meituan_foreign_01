import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import Ajv from 'ajv'
import YAML from 'yaml'

const require=createRequire(import.meta.url)
process.env.TSX_TSCONFIG_PATH=import.meta.dirname+'/tsconfig.json'
require('tsx/cjs')
const {createApp}=require('./src/main.ts')
const {Database,digest}=require('./src/database.ts')
const spec=YAML.parse(readFileSync(new URL('../../docs/openapi.yaml',import.meta.url),'utf8'))
const ajv=new Ajv().addKeyword('example')
for (const [name,schema] of Object.entries(spec.components.schemas))
  ajv.addSchema(schema,'#/components/schemas/'+name)

test('user HTTP contract and isolation',{skip:!process.env.TEST_DATABASE_URL},async t=>{
  process.env.DATABASE_URL=process.env.TEST_DATABASE_URL
  const appId=randomUUID()
  process.env.WX_APP_ID=appId
  process.env.WX_APP_SECRET=randomUUID()
  const app=await createApp()
  const db=app.get(Database)
  t.after(async()=>{
    try {await db.appUser.deleteMany({where:{appId}})}
    finally {await app.close()}
  })
  await app.listen(0,'127.0.0.1')
  const base=await app.getUrl()
  const http=globalThis.fetch
  t.mock.method(globalThis,'fetch',async url=>{
    assert.equal(url.origin,'https://api.weixin.qq.com')
    assert.equal(url.pathname,'/sns/jscode2session')
    assert.equal(url.searchParams.get('appid'),appId)
    assert.equal(url.searchParams.get('secret'),process.env.WX_APP_SECRET)
    const code=url.searchParams.get('js_code')
    if (code==='bad') return Response.json({errcode:40029})
    if (code==='limit') return Response.json({errcode:45011})
    if (code==='broken') throw new Error('upstream private error')
    return Response.json({openid:'open_'+code[0],session_key:'never-expose'})
  })
  async function call(method,path,token,body,status=200){
    const response=await http(base+path,{method,headers:{
      'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})
    },body:JSON.stringify(body)})
    const data=await response.json()
    assert.equal(response.status,status,method+' '+path)
    const route=path.replace(/^\/addresses\/[^/]+/,'/addresses/{id}')
    const schema=spec.paths[route][method.toLowerCase()].responses[status].content['application/json'].schema
    assert.ok(ajv.validate(schema,data),ajv.errorsText())
    assert.doesNotMatch(JSON.stringify(data),/open_[ab]|never-expose|upstream private/)
    return data
  }
  const login=(code,status)=>call('POST','/auth/wx-login',null,{code},status)
  await t.test('upstream failures and untrusted identities',async()=>{
    await login('bad',401)
    await login('limit',429)
    await login('broken',503)
    await call('POST','/auth/wx-login',null,{code:'a',openid:'tamper'},400)
    await call('GET','/auth/me','a'.repeat(64),undefined,401)
  })
  const a=await login('a1'),b=await login('b1'),again=await login('a2')
  assert.equal(a.userId,again.userId)
  assert.notEqual(a.token,again.token)
  assert.equal((await call('GET','/auth/me',a.token)).userId,a.userId)
  const fields={recipient:'测试',phone:'+252610000000',zoneId:1,detail:'测试地址'}
  const input={...fields,requestId:randomUUID()}
  const add=(body,status)=>call('POST','/addresses',a.token,body,status)
  const list=()=>call('GET','/addresses',a.token)
  await t.test('concurrent address writes, defaults, ownership and retries',async()=>{
    await add({...input,userId:b.userId},400)
    await add({...input,phone:'invalid'},400)
    const [x,y,z]=await Promise.all([add(input),add(input),add({...input,requestId:randomUUID()})])
    assert.equal(x.id,y.id)
    assert.equal((await list()).filter(row=>row.isDefault).length,1)
    assert.deepEqual(await call('GET','/addresses',b.token),[])
    const path='/addresses/'+x.id
    for(const method of ['GET','PUT','DELETE'])
      await call(method,path,b.token,method==='PUT'?fields:undefined,404)
    await call('PUT',path+'/default',b.token,undefined,404)
    await add({...input,zoneId:2},409)
    await call('PUT',path,a.token,{...fields,zoneId:2})
    assert.equal((await call('GET',path,a.token)).zoneId,2)
    await call('PUT',path+'/default',a.token)
    assert.equal((await list())[0].id,x.id)
    await call('DELETE',path,a.token)
    assert.equal((await list())[0].id,z.id)
    assert.equal((await list())[0].isDefault,true)
    await call('GET',path,a.token,undefined,404)
    await add(input,409)
    assert.equal((await db.deliveryAddress.findUniqueOrThrow({where:{id:x.id}})).phone,'')
  })
  await t.test('logout, expiry and disabled account',async()=>{
    await call('POST','/auth/logout',a.token)
    await call('GET','/addresses',a.token,undefined,401)
    await call('GET','/auth/me',again.token)
    await db.appSession.update({where:{hash:digest(again.token)},data:{expiresAt:new Date(0)}})
    await call('GET','/auth/me',again.token,undefined,401)
    await db.appUser.update({where:{id:b.userId},data:{enabled:false}})
    await call('GET','/addresses',b.token,undefined,401)
    await login('b2',401)
  })
})
