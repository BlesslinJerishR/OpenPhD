import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  User,
  UserRole,
  Paper,
  PaperStatus,
  PaperAttestation,
} from '../../entities';
import { RedisService } from '../../common/redis/redis.service';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    @InjectRepository(Paper) private papers: Repository<Paper>,
    @InjectRepository(PaperAttestation) private attestations: Repository<PaperAttestation>,
    private redis: RedisService,
  ) {}

  async stats() {
    const totalUsers = await this.users.count();
    const totalPapers = await this.papers.count();
    const published = await this.papers.count({ where: { status: PaperStatus.PUBLISHED } });
    const drafts = await this.papers.count({ where: { status: PaperStatus.DRAFT } });
    const submitted = await this.papers.count({ where: { status: PaperStatus.SUBMITTED } });
    const selfApproved = await this.papers.count({
      where: { status: PaperStatus.SELF_APPROVED },
    });
    const archived = await this.papers.count({ where: { status: PaperStatus.ARCHIVED } });
    const totalAttestations = await this.attestations.count();
    const totalViews = await this.papers
      .createQueryBuilder('p')
      .select('SUM(p.viewsCount)', 'sum')
      .getRawOne<{ sum: string | null }>();
    const totalDownloads = await this.papers
      .createQueryBuilder('p')
      .select('SUM(p.downloadsCount)', 'sum')
      .getRawOne<{ sum: string | null }>();

    const topFields = await this.papers
      .createQueryBuilder('p')
      .select('p.fieldOfStudy', 'field')
      .addSelect('COUNT(*)', 'count')
      .where('p.status = :s', { s: PaperStatus.PUBLISHED })
      .andWhere('p.fieldOfStudy IS NOT NULL')
      .groupBy('p.fieldOfStudy')
      .orderBy('count', 'DESC')
      .limit(6)
      .getRawMany<{ field: string; count: string }>();

    return {
      users: totalUsers,
      papers: totalPapers,
      byStatus: { drafts, submitted, selfApproved, published, archived },
      attestations: totalAttestations,
      totalViews: Number(totalViews?.sum || 0),
      totalDownloads: Number(totalDownloads?.sum || 0),
      topFields: topFields.map((f) => ({ field: f.field, count: Number(f.count) })),
    };
  }

  async listUsers(page = 1, limit = 20, q?: string) {
    const qb = this.users.createQueryBuilder('u');
    if (q) {
      qb.where('u.full_name LIKE :q OR u.email LIKE :q', { q: `%${q}%` });
    }
    qb.orderBy('u.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);
    const [items, total] = await qb.getManyAndCount();
    return {
      total,
      page,
      limit,
      items: items.map((u) => ({
        id: u.id,
        email: u.email,
        fullName: u.fullName,
        orcid: u.orcid,
        institution: u.institution,
        role: u.role,
        isActive: u.isActive,
        createdAt: u.createdAt,
        lastLoginAt: u.lastLoginAt,
      })),
    };
  }

  async listPapers(page = 1, limit = 20, status?: string, q?: string) {
    const qb = this.papers
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.author', 'author');
    if (status) qb.andWhere('p.status = :status', { status });
    if (q) {
      qb.andWhere('(p.title LIKE :q OR author.full_name LIKE :q)', { q: `%${q}%` });
    }
    qb.orderBy('p.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);
    const [items, total] = await qb.getManyAndCount();
    return {
      total,
      page,
      limit,
      items: items.map((p) => ({
        id: p.id,
        title: p.title,
        status: p.status,
        version: p.version,
        isFeatured: p.isFeatured,
        viewsCount: p.viewsCount,
        downloadsCount: p.downloadsCount,
        citationsCount: p.citationsCount,
        fieldOfStudy: p.fieldOfStudy,
        createdAt: p.createdAt,
        publishedAt: p.publishedAt,
        author: {
          id: p.author.id,
          fullName: p.author.fullName,
          email: p.author.email,
        },
      })),
    };
  }

  async setUserRole(id: string, role: UserRole) {
    await this.users.update(id, { role });
    return this.users.findOne({ where: { id } });
  }

  async setUserActive(id: string, active: boolean) {
    await this.users.update(id, { isActive: active });
    return this.users.findOne({ where: { id } });
  }

  async featurePaper(id: string, featured: boolean) {
    await this.papers.update(id, { isFeatured: featured });
    await this.redis.delByPattern('papers:*');
    return this.papers.findOne({ where: { id } });
  }

  async adminArchive(id: string) {
    await this.papers.update(id, { status: PaperStatus.ARCHIVED });
    await this.redis.delByPattern('papers:*');
    return this.papers.findOne({ where: { id } });
  }

  async listAttestations(page = 1, limit = 20) {
    const [items, total] = await this.attestations.findAndCount({
      relations: { paper: true, user: true },
      order: { signedAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return {
      total,
      page,
      limit,
      items: items.map((a) => ({
        id: a.id,
        statement: a.statement,
        signatureHash: a.signatureHash,
        signedAt: a.signedAt,
        paper: a.paper
          ? { id: a.paper.id, title: a.paper.title }
          : null,
        user: a.user
          ? { id: a.user.id, fullName: a.user.fullName, email: a.user.email }
          : null,
      })),
    };
  }
}
