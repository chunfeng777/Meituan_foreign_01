import 'dotenv/config'
import {Database,hashSecret} from './database'
async function create(){
  const [account,name]=process.argv.slice(2)
  const password=process.env.MERCHANT_INITIAL_PASSWORD
  if(!/^[-a-zA-Z0-9_]{3,48}$/.test(account||'')||!name?.trim()||!password||password.length<12||password.length>128)throw Error()
  const db=new Database()
  try{await db.merchant.create({data:{account,name,passwordHash:await hashSecret(password)}})}
  finally{await db.$disconnect()}
}
create().catch(()=>{console.error('开户失败，请检查账号、店名、初始密码和数据库配置');process.exitCode=1})
