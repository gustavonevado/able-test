import { Test, TestingModule } from '@nestjs/testing';
import { FinnhubService } from '../../../src/finnhub/finnhub.service';
import { PrismaService } from '../../../src/prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';

// Mock WebSocket
jest.mock('ws', () => {
    return {
        __esModule: true,
        default: class MockWebSocket {
            on = jest.fn();
            send = jest.fn();
            close = jest.fn();
            removeAllListeners = jest.fn();
            static constants: any = {};
        },
    };
});

describe('FinnhubService', () => {
    let service: FinnhubService;
    let prisma: PrismaService;
    let eventEmitter: EventEmitter2;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                FinnhubService,
                {
                    provide: PrismaService,
                    useValue: {
                        priceTick: {
                            create: jest.fn(),
                            aggregate: jest.fn().mockResolvedValue({ _avg: { price: 1500 } }),
                            findFirst: jest.fn(),
                        },
                    },
                },
                {
                    provide: ConfigService,
                    useValue: {
                        get: jest.fn().mockReturnValue('fake-key'),
                    },
                },
                {
                    provide: EventEmitter2,
                    useValue: {
                        emit: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<FinnhubService>(FinnhubService);
        prisma = module.get<PrismaService>(PrismaService);
        eventEmitter = module.get<EventEmitter2>(EventEmitter2);

        // Reset mocks
        jest.clearAllMocks();
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should connect to WebSocket on init', () => {
        service.onModuleInit();
        const ws = (service as any).ws;
        expect(ws).toBeDefined();
        expect(ws.on).toHaveBeenCalledWith('open', expect.any(Function));
        expect(ws.on).toHaveBeenCalledWith('message', expect.any(Function));
    });

    it('should handle trade messages and throttle database writes', async () => {
        service.onModuleInit();
        const ws = (service as any).ws;

        // Spy on logger
        const loggerSpy = jest.spyOn((service as any).logger, 'error');

        // Get the message handler
        const messageHandler = ws.on.mock.calls.find((call: any[]) => call[0] === 'message')[1];

        const timestamp = Date.now();
        const tradeData = {
            data: [
                { p: 2000, s: 'BINANCE:ETHUSDT', t: timestamp, v: 1 }
            ],
            type: 'trade'
        };

        // First Call: Should Emit AND Save to DB
        await messageHandler(JSON.stringify(tradeData));

        expect(eventEmitter.emit).toHaveBeenCalledWith('price.update', expect.objectContaining({
            symbol: 'BINANCE:ETHUSDT',
            price: 2000
        }));
        expect(prisma.priceTick.create).toHaveBeenCalledTimes(1);

        // Second Call: Immediately after -> Should Emit but NOT Save
        await messageHandler(JSON.stringify(tradeData));

        expect(eventEmitter.emit).toHaveBeenCalledTimes(2);
        expect(prisma.priceTick.create).toHaveBeenCalledTimes(1);
    });

    it('should retry connection on close', () => {
        jest.useFakeTimers();
        jest.spyOn(global, 'setTimeout');

        service.onModuleInit();
        const ws = (service as any).ws;

        const closeHandler = ws.on.mock.calls.find((call: any[]) => call[0] === 'close')[1];

        closeHandler();

        expect(setTimeout).toHaveBeenCalled();

        jest.useRealTimers();
    });

    it('should getLastPrice from DB', async () => {
        const mockLastTick = { price: 3000, timestamp: new Date() };
        (prisma.priceTick.findFirst as jest.Mock).mockResolvedValue(mockLastTick);

        const result = await service.getLastPrice('BINANCE:ETHUSDT');

        expect(result).toBeDefined();
        if (result) {
            expect(result.price).toBe(3000);
        }
        expect(prisma.priceTick.findFirst).toHaveBeenCalledWith(expect.objectContaining({
            where: { symbol: 'BINANCE:ETHUSDT' }
        }));
    });
});
