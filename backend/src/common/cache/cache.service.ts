import { Injectable, OnModuleInit } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class CacheService implements OnModuleInit {
  constructor(private readonly redis: RedisService) {}

  onModuleInit() {
    // ensure redis is initialized
    this.redis.instance;
  }

  async wrap<T>(key: string, ttlSeconds: number, loader: () => Promise<T>): Promise<T> {
    const cached = await this.redis.get<T>(key);
    if (cached) return cached;
    const fresh = await loader();
    await this.redis.set(key, fresh, ttlSeconds);
    return fresh;
  }

  async invalidate(pattern: string): Promise<void> {
    await this.redis.delByPattern(pattern);
  }

  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    await this.redis.set(key, value, ttlSeconds);
  }

  async get<T = string>(key: string): Promise<T | null> {
    return this.redis.get<T>(key);
  }
}
