import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../common/redis/redis.service';
export declare class UploadsService {
    private config;
    private redis;
    constructor(config: ConfigService, redis: RedisService);
    private get uploadDir();
    private get uploadUrl();
    saveBuffer(buffer: Buffer, ext: string, prefix: string): Promise<string>;
    getLocalPath(url: string): Promise<string>;
    validateMime(mime: string, allowed: string[]): void;
    recordDownload(paperId: string): Promise<void>;
}
