import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    async onModuleInit() {
        await this.$connect();
        // Enable WAL mode for better concurrency with SQLite
        await this.$queryRawUnsafe('PRAGMA journal_mode = WAL;');
        // Set higher busy timeout
        await this.$queryRawUnsafe('PRAGMA busy_timeout = 5000;');
    }

    async onModuleDestroy() {
        await this.$disconnect();
    }
}
