"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const jwt_1 = require("@nestjs/jwt");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bcrypt = __importStar(require("bcrypt"));
const crypto = __importStar(require("crypto"));
const entities_1 = require("../../entities");
const redis_service_1 = require("../../common/redis/redis.service");
let AuthService = class AuthService {
    users;
    jwt;
    config;
    redis;
    constructor(users, jwt, config, redis) {
        this.users = users;
        this.jwt = jwt;
        this.config = config;
        this.redis = redis;
    }
    async register(dto) {
        const exists = await this.users.findOne({ where: { email: dto.email.toLowerCase() } });
        if (exists)
            throw new common_1.UnauthorizedException('Email already registered');
        const hash = await bcrypt.hash(dto.password, 12);
        const user = this.users.create({
            email: dto.email.toLowerCase(),
            passwordHash: hash,
            fullName: dto.fullName,
            displayName: dto.displayName || dto.fullName,
            orcid: dto.orcid || null,
            institution: dto.institution || null,
            role: entities_1.UserRole.USER,
        });
        await this.users.save(user);
        return this.issueTokens(user);
    }
    async login(dto) {
        const user = await this.users
            .createQueryBuilder('u')
            .addSelect('u.passwordHash')
            .where('u.email = :email', { email: dto.email.toLowerCase() })
            .getOne();
        if (!user)
            throw new common_1.UnauthorizedException('Invalid credentials');
        if (!user.isActive)
            throw new common_1.UnauthorizedException('Account disabled');
        const ok = await bcrypt.compare(dto.password, user.passwordHash);
        if (!ok)
            throw new common_1.UnauthorizedException('Invalid credentials');
        user.lastLoginAt = new Date();
        await this.users.save(user);
        return this.issueTokens(user);
    }
    async refresh(refreshToken) {
        let payload;
        try {
            payload = this.jwt.verify(refreshToken, {
                secret: this.config.get('JWT_SECRET') + '::refresh',
            });
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
        const user = await this.users.findOne({ where: { id: payload.sub } });
        if (!user || !user.refreshTokenHash)
            throw new common_1.UnauthorizedException('Session expired');
        const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
        if (!bcrypt.compareSync(tokenHash, user.refreshTokenHash)) {
            throw new common_1.UnauthorizedException('Token mismatch');
        }
        return this.issueTokens(user);
    }
    async logout(userId) {
        await this.users.update(userId, { refreshTokenHash: null });
        await this.redis.del(`auth:rt:${userId}`);
    }
    async issueTokens(user) {
        const payload = { sub: user.id, email: user.email, role: user.role };
        const accessToken = await this.jwt.signAsync(payload, {
            expiresIn: this.config.get('JWT_EXPIRES', '15m'),
        });
        const refreshToken = await this.jwt.signAsync(payload, {
            secret: this.config.get('JWT_SECRET') + '::refresh',
            expiresIn: this.config.get('JWT_REFRESH_EXPIRES', '7d'),
        });
        const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
        const hashed = await bcrypt.hash(tokenHash, 10);
        await this.users.update(user.id, { refreshTokenHash: hashed });
        await this.redis.set(`auth:rt:${user.id}`, tokenHash, 60 * 60 * 24 * 7);
        return {
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                avatarUrl: user.avatarUrl,
            },
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        jwt_1.JwtService,
        config_1.ConfigService,
        redis_service_1.RedisService])
], AuthService);
//# sourceMappingURL=auth.service.js.map