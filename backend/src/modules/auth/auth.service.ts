import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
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

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    private jwt: JwtService,
    private config: ConfigService,
    private redis: RedisService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResult> {
    const exists = await this.users.findOne({ where: { email: dto.email.toLowerCase() } });
    if (exists) throw new UnauthorizedException('Email already registered');
    const hash = await bcrypt.hash(dto.password, 12);
    const user = this.users.create({
      email: dto.email.toLowerCase(),
      passwordHash: hash,
      fullName: dto.fullName,
      displayName: dto.displayName || dto.fullName,
      orcid: dto.orcid || null,
      institution: dto.institution || null,
      role: UserRole.USER,
    });
    await this.users.save(user);
    return this.issueTokens(user);
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const user = await this.users
      .createQueryBuilder('u')
      .addSelect('u.passwordHash')
      .where('u.email = :email', { email: dto.email.toLowerCase() })
      .getOne();
    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (!user.isActive) throw new UnauthorizedException('Account disabled');
    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    user.lastLoginAt = new Date();
    await this.users.save(user);
    return this.issueTokens(user);
  }

  async refresh(refreshToken: string): Promise<AuthResult> {
    let payload: any;
    try {
      payload = this.jwt.verify(refreshToken, {
        secret: this.config.get<string>('JWT_SECRET') + '::refresh',
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
    const user = await this.users.findOne({ where: { id: payload.sub } });
    if (!user || !user.refreshTokenHash) throw new UnauthorizedException('Session expired');
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    if (!bcrypt.compareSync(tokenHash, user.refreshTokenHash)) {
      throw new UnauthorizedException('Token mismatch');
    }
    return this.issueTokens(user);
  }

  async logout(userId: string): Promise<void> {
    await this.users.update(userId, { refreshTokenHash: null });
    await this.redis.del(`auth:rt:${userId}`);
  }

  private async issueTokens(user: User): Promise<AuthResult> {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = await this.jwt.signAsync(payload, {
      expiresIn: this.config.get<string>('JWT_EXPIRES', '15m') as any,
    });
    const refreshToken = await this.jwt.signAsync(payload, {
      secret: this.config.get<string>('JWT_SECRET') + '::refresh',
      expiresIn: this.config.get<string>('JWT_REFRESH_EXPIRES', '7d') as any,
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
}
