import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../entities';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private users: Repository<User>) {}

  async findById(id: string): Promise<User> {
    const user = await this.users.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.users.findOne({ where: { email: email.toLowerCase() } });
  }

  async updateProfile(id: string, dto: UpdateProfileDto): Promise<User> {
    await this.users.update(id, dto);
    return this.findById(id);
  }

  async publicProfile(id: string) {
    const user = await this.findById(id);
    return {
      id: user.id,
      fullName: user.fullName,
      displayName: user.displayName,
      orcid: user.orcid,
      institution: user.institution,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt,
    };
  }

  async listPublic() {
    const [users, total] = await this.users.findAndCount({
      where: { isActive: true },
      order: { createdAt: 'DESC' },
      take: 50,
    });
    return {
      total,
      items: users.map((u) => ({
        id: u.id,
        fullName: u.fullName,
        displayName: u.displayName,
        institution: u.institution,
        avatarUrl: u.avatarUrl,
      })),
    };
  }
}
