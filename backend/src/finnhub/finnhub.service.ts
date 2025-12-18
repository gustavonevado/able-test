import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PrismaService } from '../prisma/prisma.service';
import WebSocket from 'ws';

import { CRYPTO_SYMBOLS } from '../../../shared/constants';

@Injectable()
export class FinnhubService implements OnModuleInit, OnModuleDestroy {
    private ws: WebSocket;
    private readonly logger = new Logger(FinnhubService.name);
    private reconnectAttempts = 0;
    private maxReconnectDelay = 30000;
    private isConnected = false;
    private readonly symbols = CRYPTO_SYMBOLS;

    constructor(
        private configService: ConfigService,
        private eventEmitter: EventEmitter2,
        private prisma: PrismaService,
    ) { }

    onModuleInit() {
        this.connect();
    }

    onModuleDestroy() {
        this.disconnect();
    }

    private connect() {
        const apiKey = this.configService.get<string>('FINNHUB_API_KEY');
        if (!apiKey) {
            this.logger.error('FINNHUB_API_KEY is not defined');
            return;
        }

        const url = `wss://ws.finnhub.io?token=${apiKey}`;
        this.ws = new WebSocket(url);

        this.ws.on('open', () => {
            this.logger.log(`Connected to Finnhub WS (API Key ends with: ...${apiKey.slice(-4)})`);
            this.isConnected = true;
            this.reconnectAttempts = 0;
            this.subscribeToSymbols();
        });

        this.ws.on('message', async (data: any) => {
            await this.handleMessage(data);
        });

        this.ws.on('error', (error) => {
            this.logger.error('WebSocket error:', error);
        });

        this.ws.on('close', () => {
            this.logger.warn('WebSocket connection closed');
            this.isConnected = false;
            this.retryConnection();
        });
    }

    private disconnect() {
        if (this.ws) {
            this.ws.removeAllListeners();
            this.ws.close();
        }
    }

    private retryConnection() {
        const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), this.maxReconnectDelay);
        this.logger.log(`Retrying connection in ${delay}ms...`);

        setTimeout(() => {
            this.reconnectAttempts++;
            this.connect();
        }, delay);
    }

    private subscribeToSymbols() {
        this.symbols.forEach((symbol) => {
            this.ws.send(JSON.stringify({ type: 'subscribe', symbol }));
            this.logger.log(`Subscribed to ${symbol}`);
        });
    }

    private async handleMessage(data: any) {
        // Logging one message to confirm flow
        // this.logger.debug(`Raw msg type: ${typeof data}, length: ${data.length}`);
        try {
            let message: any;

            // this.logger.debug(`Data type: ${typeof data}`);

            if (typeof data === 'string') {
                message = JSON.parse(data);
            } else if (Buffer.isBuffer(data)) {
                message = JSON.parse(data.toString('utf-8'));
            } else if (Array.isArray(data) || data instanceof ArrayBuffer) {
                // simplify buffer handling
                message = JSON.parse(Buffer.from(data as any).toString('utf-8'));
            } else if (typeof data === 'object') {
                // Already parsed?
                message = data;
            } else {
                return;
            }

            if (message.type === 'trade' && message.data) {
                for (const trade of message.data) {
                    await this.processTrade(trade);
                }
            }
        } catch (e) {
            this.logger.error('Error processing message', e);
        }
    }

    private lastSaveTime = new Map<string, number>();
    private cachedHourlyAvg = new Map<string, number>();

    private async processTrade(trade: any) {
        // Finnhub trade object: { p: price, s: symbol, t: timestamp (ms), v: volume }
        const { p: price, s: symbol, t: timestamp } = trade;

        if (!price || !symbol) return;

        // Note: 't' is usually unix millis. Prisma DateTime expects Date object.
        const date = new Date(timestamp);
        const now = Date.now();
        const lastSave = this.lastSaveTime.get(symbol) || 0;

        let hourlyAvg = this.cachedHourlyAvg.get(symbol) || price;

        // Throttle DB writes to once per second
        if (now - lastSave >= 1000) {
            try {
                // 1. Save to DB
                await this.prisma.priceTick.create({
                    data: {
                        symbol,
                        price: Number(price),
                        timestamp: date,
                    },
                });

                // 2. Calculate Hourly Average
                const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

                const aggregates = await this.prisma.priceTick.aggregate({
                    _avg: {
                        price: true,
                    },
                    where: {
                        symbol: symbol,
                        timestamp: {
                            gte: oneHourAgo,
                        },
                    },
                });

                hourlyAvg = aggregates._avg.price || price;
                this.cachedHourlyAvg.set(symbol, hourlyAvg);
                this.lastSaveTime.set(symbol, now);
            } catch (err) {
                this.logger.error(`Error saving trade for ${symbol}: ${err.message}`);
            }
        }

        // 3. Emit internal event (Emit EVERY tick for fluid UI, using cached avg if write skipped)
        const payload = {
            symbol,
            price,
            hourlyAvg,
            timestamp: date,
        };

        this.eventEmitter.emit('price.update', payload);

        // Debug log only on save or less frequently
        if (now - lastSave >= 1000) {
            this.logger.debug(`Processed ${symbol}: $${price} (Avg: $${hourlyAvg.toFixed(2)})`);
        }

        if (symbol.includes('BTC')) {
            this.logger.log(`!!! SPECIAL LOG: Received update for ${symbol} with price ${price}`);
        }
    }
    async getLastPrice(symbol: string) {
        const lastTick = await this.prisma.priceTick.findFirst({
            where: { symbol },
            orderBy: { timestamp: 'desc' },
        });

        if (!lastTick) return null;

        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
        const aggregates = await this.prisma.priceTick.aggregate({
            _avg: { price: true },
            where: {
                symbol,
                timestamp: { gte: oneHourAgo },
            },
        });

        return {
            symbol,
            price: lastTick.price,
            hourlyAvg: aggregates._avg.price || lastTick.price,
            timestamp: lastTick.timestamp,
        };
    }
}
