import { OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
export declare class RedisService implements OnModuleInit {
    private config;
    private client;
    private readonly logger;
    constructor(config: ConfigService);
    onModuleInit(): Promise<void>;
    get instance(): Redis;
    get<T = string>(key: string): Promise<T | null>;
    set(key: string, value: unknown, ttlSeconds?: number): Promise<void>;
    del(key: string): Promise<void>;
    delByPattern(pattern: string): Promise<void>;
    incr(key: string): Promise<number>;
}
