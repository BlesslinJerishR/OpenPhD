import { Controller, Get } from '@nestjs/common';
import { RedisService } from '../../common/redis/redis.service';
import { Public } from '../auth/decorators/public.decorator';

@Controller('health')
export class HealthController {
  constructor(private redis: RedisService) {}

  @Public()
  @Get()
  async status() {
    let redis: string;
    try {
      const pong = await this.redis.instance.ping();
      redis = pong === 'PONG' ? 'up' : 'degraded';
    } catch {
      redis = 'down';
    }
    return {
      status: 'ok',
      service: 'openphd-backend',
      time: new Date().toISOString(),
      dependencies: { redis },
    };
  }
}
