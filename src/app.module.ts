import { ClassSerializerInterceptor, MiddlewareConsumer, Module , NestModule, RequestMethod  } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { ProductModule } from './products/product.Module';
import { ReviewModule } from './reviews/review.module';
import { UserModule } from './users/user.module';
import {TypeOrmModule} from '@nestjs/typeorm';
import { Product } from './products/product.entity';
import {ConfigModule, ConfigService} from '@nestjs/config'
import { Review } from './reviews/reviews.entity';
import { User } from './users/user.entity';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { UploadsModule } from './uploads/uploads.module';
import { MailModule } from './mail/mail.module';
import { LoggerMiddelware } from './utils/middlewares/logger.middleware';
import {ThrottlerGuard, ThrottlerModule} from "@nestjs/throttler"
export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ThrottlerModule.forRootAsync({
        imports:[ConfigModule],
        inject :[ConfigService],
        useFactory: (config : ConfigService)=>[
          {
            ttl :config.getOrThrow<number>("THROTTLE_TTL"),
            limit :config.getOrThrow<number>("THROTTLE_LIMIT"),
          },
        ],
    }),
    ProductModule ,
    ReviewModule,
    UserModule,
    UploadsModule,
    MailModule,
  
    TypeOrmModule.forRootAsync({
     inject:[ConfigService],
     useFactory:(config:ConfigService)=>{
      return{
        type: 'postgres',
        host: 'localhost',
        port: config.get<number>("DB_PORT"),
        username: config.get<string>("DB_USERNAME"),
        password: config.get<string>("DB_PASSWORD"),
       database: config.get<string>("DB_NAME"),
        synchronize: process.env.NODE_ENV!=='production',
       entities: [Product,Review,User],
      }
     }
    }),
    ConfigModule.forRoot({
      isGlobal:true,
      envFilePath:`.env.${process.env.NODE_ENV}`
    })

  ],
  providers:[{
    provide:APP_INTERCEPTOR,
    useClass:ClassSerializerInterceptor
  },
  {
    provide:APP_GUARD,
    useClass:ThrottlerGuard
  }]

})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
            .apply(LoggerMiddelware)
            .forRoutes({
              path: "*",
              method:RequestMethod.ALL
            })
  }
}


