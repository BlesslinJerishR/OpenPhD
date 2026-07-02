import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { User, UserRole } from '../../entities';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RedisService } from '../../common/redis/redis.service';
export interface AuthResult {
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
        fullName: string;
        role: UserRole;
        avatarUrl: string | null;
    };
}
export declare class AuthService {
    private users;
    private jwt;
    private config;
    private redis;
    constructor(users: Repository<User>, jwt: JwtService, config: ConfigService, redis: RedisService);
    register(dto: RegisterDto): Promise<AuthResult>;
    login(dto: LoginDto): Promise<AuthResult>;
    refresh(refreshToken: string): Promise<AuthResult>;
    logout(userId: string): Promise<void>;
    private issueTokens;
}
