"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const crypto_1 = require("crypto");
const promises_1 = require("fs/promises");
const path_1 = require("path");
const redis_service_1 = require("../../common/redis/redis.service");
let UploadsService = class UploadsService {
    config;
    redis;
    constructor(config, redis) {
        this.config = config;
        this.redis = redis;
    }
    get uploadDir() {
        const dir = this.config.get('UPLOAD_DIR', './uploads');
        return (0, path_1.join)(process.cwd(), dir);
    }
    get uploadUrl() {
        return this.config.get('UPLOAD_URL', '/uploads');
    }
    async saveBuffer(buffer, ext, prefix) {
        await (0, promises_1.mkdir)(this.uploadDir, { recursive: true });
        const hash = (0, crypto_1.createHash)('sha256').update(buffer).digest('hex').slice(0, 16);
        const ts = Date.now().toString(36);
        const filename = `${prefix}_${ts}_${hash}.${ext}`;
        const filepath = (0, path_1.join)(this.uploadDir, filename);
        await (0, promises_1.writeFile)(filepath, buffer);
        return `${this.uploadUrl}/${filename}`;
    }
    async getLocalPath(url) {
        const filename = url.replace(this.uploadUrl + '/', '');
        const filepath = (0, path_1.join)(this.uploadDir, filename);
        try {
            await (0, promises_1.stat)(filepath);
        }
        catch {
            throw new common_1.NotFoundException('File not found');
        }
        return filepath;
    }
    validateMime(mime, allowed) {
        if (!allowed.includes(mime)) {
            throw new common_1.BadRequestException(`Unsupported file type: ${mime}`);
        }
    }
    async recordDownload(paperId) {
        await this.redis.incr(`stats:downloads:${paperId}`);
    }
};
exports.UploadsService = UploadsService;
exports.UploadsService = UploadsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        redis_service_1.RedisService])
], UploadsService);
//# sourceMappingURL=uploads.service.js.map