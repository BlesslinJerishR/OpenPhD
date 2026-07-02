import { OnModuleInit } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';
export declare class CacheService implements OnModuleInit {
    private readonly redis;
    constructor(redis: RedisService);
    onModuleInit(): void;
    wrap<T>(key: string, ttlSeconds: number, loader: () => Promise<T>): Promise<T>;
    invalidate(pattern: string): Promise<void>;
    set(key: string, value: unknown, ttlSeconds: number): Promise<void>;
    get<T = string>(key: string): Promise<T | null>;
}
