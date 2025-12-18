import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { FinnhubModule } from './finnhub/finnhub.module';
import { GatewayModule } from './gateway/gateway.module';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    EventEmitterModule.forRoot(),
    PrismaModule,
    FinnhubModule,
    GatewayModule,
  ],

  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
