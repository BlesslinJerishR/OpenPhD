import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'crypto';
import { mkdir, writeFile, readdir, stat } from 'fs/promises';
import { join } from 'path';
import { RedisService } from '../../common/redis/redis.service';

@Injectable()
export class UploadsService {
  constructor(
    private config: ConfigService,
    private redis: RedisService,
  ) {}

  private get uploadDir() {
    const dir = this.config.get<string>('UPLOAD_DIR', './uploads');
    return join(process.cwd(), dir);
  }

  private get uploadUrl() {
    return this.config.get<string>('UPLOAD_URL', '/uploads');
  }

  async saveBuffer(buffer: Buffer, ext: string, prefix: string): Promise<string> {
    await mkdir(this.uploadDir, { recursive: true });
    const hash = createHash('sha256').update(buffer).digest('hex').slice(0, 16);
    const ts = Date.now().toString(36);
    const filename = `${prefix}_${ts}_${hash}.${ext}`;
    const filepath = join(this.uploadDir, filename);
    await writeFile(filepath, buffer);
    return `${this.uploadUrl}/${filename}`;
  }

  async getLocalPath(url: string): Promise<string> {
    const filename = url.replace(this.uploadUrl + '/', '');
    const filepath = join(this.uploadDir, filename);
    try {
      await stat(filepath);
    } catch {
      throw new NotFoundException('File not found');
    }
    return filepath;
  }

  validateMime(mime: string, allowed: string[]): void {
    if (!allowed.includes(mime)) {
      throw new BadRequestException(`Unsupported file type: ${mime}`);
    }
  }

  async recordDownload(paperId: string): Promise<void> {
    await this.redis.incr(`stats:downloads:${paperId}`);
  }
}
