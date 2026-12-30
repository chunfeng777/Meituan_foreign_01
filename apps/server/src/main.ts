import { UserController, UserAuth, Wechat } from './user-auth'
import { AddressController, AddressService } from './addresses'
import { AppCatalogController, AppCatalogService } from './app-catalog'
import 'reflect-metadata'
import 'dotenv/config'
import { FinanceController, FinanceService } from './finance'
import { Database } from './database'
import { CatalogController, CatalogService } from './catalog'
import { MerchantController } from './merchant-controller'
import { MerchantService } from './merchant-service'
import { Module, Catch, HttpException, type ArgumentsHost } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'

@Catch()
class SafeErrors {
  catch(err:unknown,host:ArgumentsHost){
    const status=err instanceof HttpException?err.getStatus():500
    const message=err instanceof HttpException&&status<500&&status!==400?err.message:
      status===400?'请检查输入参数或验证码':'服务暂不可用'
    host.switchToHttp().getResponse().status(status).json({statusCode:status,message})
  }
}
@Module({controllers:[UserController,AddressController,FinanceController,AppCatalogController,MerchantController,CatalogController],providers:[UserAuth,Wechat,AddressService,FinanceService,AppCatalogService,Database,MerchantService,CatalogService]})
export class AppModule {}

export async function createApp(){
  const app=await NestFactory.create(AppModule,{logger:false,abortOnError:false})
  app.useGlobalFilters(new SafeErrors())
  app.enableShutdownHooks()
  await app.get(Database).$connect()
  return app
}
if(require.main===module)void createApp().then(app=>app.listen(Number(process.env.PORT??3000),'127.0.0.1'))
  .catch(()=>{console.error('启动失败，请检查数据库与端口');process.exit(1)})
