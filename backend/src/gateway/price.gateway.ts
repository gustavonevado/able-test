import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    MessageBody,
    OnGatewayConnection,
    OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { OnEvent } from '@nestjs/event-emitter';
import { Injectable, Logger } from '@nestjs/common';
import { FinnhubService } from '../finnhub/finnhub.service';

@WebSocketGateway({
    cors: {
        origin: '*', // Allow all for dev
    },
})
@Injectable()
export class PriceGateway implements OnGatewayConnection, OnGatewayDisconnect {
    constructor(private readonly finnhubService: FinnhubService) { }
    @WebSocketServer()
    server: Server;

    private readonly logger = new Logger(PriceGateway.name);
    private lastBroadcast = new Map<string, number>();
    private readonly THROTTLE_MS = 1000;

    handleConnection(client: Socket) {
        this.logger.log(`Client connected: ${client.id}`);
    }

    handleDisconnect(client: Socket) {
        this.logger.log(`Client disconnected: ${client.id}`);
    }

    @OnEvent('price.update')
    handlePriceUpdate(payload: any) {
        const { symbol } = payload;
        const now = Date.now();
        const lastTime = this.lastBroadcast.get(symbol) || 0;

        if (now - lastTime >= this.THROTTLE_MS) {
            this.server.emit('price-update', payload);
            this.lastBroadcast.set(symbol, now);
        }
    }

    @SubscribeMessage('request-update')
    async handleRequestUpdate(@MessageBody() data: any) {
        this.logger.log(`Received RAW update request: ${JSON.stringify(data)} (Type: ${typeof data})`);

        // If data is an object with a symbol property, use that. Otherwise, assume it's the string itself.
        const symbol = typeof data === 'object' && data !== null && 'symbol' in data ? data.symbol : data;

        this.logger.log(`Parsed symbol: ${symbol}`);

        if (!symbol || typeof symbol !== 'string') {
            this.logger.warn(`Invalid symbol received: ${symbol}`);
            return;
        }

        const lastPrice = await this.finnhubService.getLastPrice(symbol);
        if (lastPrice) {
            this.server.emit('price-update', lastPrice);
            this.logger.log(`Sent forced update for ${symbol}`);
            // Reset throttle so next natural update goes through
            this.lastBroadcast.delete(symbol);
        } else {
            this.logger.warn(`No data found for ${symbol} on refresh`);
        }
    }
}
