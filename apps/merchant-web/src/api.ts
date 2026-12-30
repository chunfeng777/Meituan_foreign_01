import type {components} from '@repo/shared'
type DTO=components['schemas']
export type Product=DTO['Product']
export type Draft=DTO['ProductInput']
export type Catalog=DTO['Catalog']
export type Batch=DTO['BatchEdit']
export type Order=DTO['Order']
export type Dashboard=DTO['Dashboard']
export type Action=DTO['Action']
let token=''
export class SessionExpired extends Error {}
async function request<T>(path:string,method='GET',data?:unknown):Promise<T>{
  const res=await fetch('/merchant/'+path,{method,cache:'no-store',signal:AbortSignal.timeout(12000),
    headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
    body:data?JSON.stringify(data):undefined})
  if(res.status===204)return undefined as T
  const result=await res.json()
  if(res.status===401){token='';throw new SessionExpired(result.message)}
  if(!res.ok)throw Error(result.message||'请求失败')
  return result
}
export type Voucher=DTO['Voucher']
export type FinanceDesk=DTO['FinanceDesk']
export type FinanceAction=DTO['FinanceAction']
export const api={
  finance:()=>request<FinanceDesk>('finance'),
  financeAction:(input:FinanceAction)=>request<FinanceDesk>('finance','POST',input),
  orders:()=>request<Order[]>('orders'),
  vouchers:()=>request<Voucher[]>('vouchers'),
  voucher:(code:string,confirm=false)=>request<Voucher>(confirm?'vouchers/redeem':'vouchers/lookup','POST',{code}),
  catalog:()=>request<Catalog>('catalog'),
  saveProduct:(input:Draft)=>request<Catalog>('products','PUT',input),
  editCategories:(input:DTO['CategoryEdit'])=>request<Catalog>('categories','PUT',input),
  batch:(input:Batch)=>request<Catalog>('products/batch','POST',input),
  async login(data:DTO['Credentials']){token=(await request<DTO['Session']>('session','POST',data)).token},
  async logout(){await request<void>('session','DELETE');token=''},
  dashboard:()=>request<Dashboard>('dashboard'),
  opening:(open:boolean)=>request<DTO['Opening']>('opening','PUT',{open}),
  act:(id:string,data:Action)=>request<Order>('orders/'+id+'/actions','POST',data)
}
