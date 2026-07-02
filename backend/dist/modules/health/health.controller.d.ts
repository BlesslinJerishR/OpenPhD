import { RedisService } from '../../common/redis/redis.service';
export declare class HealthController {
    private redis;
    constructor(redis: RedisService);
    status(): Promise<{
        status: string;
        service: string;
        time: string;
        dependencies: {
            redis: string;
        };
    }>;
}
