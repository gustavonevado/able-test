import { Module } from '@nestjs/common';
import { PriceGateway } from './price.gateway';
import { FinnhubModule } from '../finnhub/finnhub.module';

@Module({
    imports: [FinnhubModule],
    providers: [PriceGateway],
})
export class GatewayModule { }
