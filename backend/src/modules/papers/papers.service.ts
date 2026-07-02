import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, Like, Brackets } from 'typeorm';
import * as crypto from 'crypto';
import {
  Paper,
  PaperStatus,
  PaperVersion,
  PaperAttestation,
  User,
} from '../../entities';
import { CacheService } from '../../common/cache/cache.service';
import { RedisService } from '../../common/redis/redis.service';
import { CreatePaperDto } from './dto/create-paper.dto';
import { UpdatePaperDto } from './dto/update-paper.dto';
import { AttestDto } from './dto/attest.dto';
import { NewVersionDto } from './dto/new-version.dto';
import { QueryPapersDto } from './dto/query-papers.dto';

@Injectable()
export class PapersService {
  constructor(
    @InjectRepository(Paper) private papers: Repository<Paper>,
    @InjectRepository(PaperVersion) private versions: Repository<PaperVersion>,
    @InjectRepository(PaperAttestation) private attestations: Repository<PaperAttestation>,
    private cache: CacheService,
    private redis: RedisService,
  ) {}

  private fieldsOfStudy = [
    'Computer Science',
    'Physics',
    'Mathematics',
    'Biology',
    'Chemistry',
    'Medicine',
    'Economics',
    'Psychology',
    'Sociology',
    'Philosophy',
    'Engineering',
    'Environmental Science',
    'History',
    'Linguistics',
    'Education',
    'Law',
    'Political Science',
    'Art',
  ];

  listFields(): string[] {
    return this.fieldsOfStudy;
  }

  async listPublished(query: QueryPapersDto) {
    const { page = 1, limit = 12, q, field, author, sort = 'newest' } = query;
    const cacheKey = `papers:list:p${page}:l${limit}:${q || ''}:${field || ''}:${author || ''}:${sort}`;
    return this.cache.wrap(cacheKey, 60, async () => {
      const qb = this.papers
        .createQueryBuilder('p')
        .leftJoinAndSelect('p.author', 'author')
        .where('p.status = :status', { status: PaperStatus.PUBLISHED });

      if (q) {
        qb.andWhere(
          new Brackets((b) => {
            b.where('p.title LIKE :q', { q: `%${q}%` })
              .orWhere('p.abstract LIKE :q', { q: `%${q}%` })
              .orWhere('JSON_SEARCH(p.keywords, :op, :term) IS NOT NULL', {
                op: 'one',
                term: `%${q}%`,
              });
          }),
        );
      }
      if (field) qb.andWhere('p.field_of_study = :field', { field });
      if (author) {
        qb.andWhere(
          new Brackets((b) => {
            b.where('author.full_name LIKE :a', { a: `%${author}%` }).orWhere(
              'JSON_SEARCH(p.authors, :op, :term) IS NOT NULL',
              { op: 'one', term: `%${author}%` },
            );
          }),
        );
      }

      switch (sort) {
        case 'oldest':
          qb.orderBy('p.published_at', 'ASC');
          break;
        case 'featured':
          qb.orderBy('p.is_featured', 'DESC').addOrderBy('p.published_at', 'DESC');
          break;
        case 'cited':
          qb.orderBy('p.citations_count', 'DESC').addOrderBy('p.published_at', 'DESC');
          break;
        case 'downloaded':
          qb.orderBy('p.downloads_count', 'DESC').addOrderBy('p.published_at', 'DESC');
          break;
        default:
          qb.orderBy('p.published_at', 'DESC');
      }

      qb.skip((page - 1) * limit).take(limit);
      const [items, total] = await qb.getManyAndCount();
      return {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
        items: items.map((p) => this.toPublic(p)),
      };
    });
  }

  async getPublished(id: string) {
    const cacheKey = `papers:detail:${id}`;
    return this.cache.wrap(cacheKey, 60, async () => {
      const paper = await this.papers.findOne({
        where: { id, status: PaperStatus.PUBLISHED },
        relations: { author: true, versions: true, attestations: { user: true } },
      });
      if (!paper) throw new NotFoundException('Paper not found or not published');
      this.scheduleViewIncrement(id);
      return this.toDetail(paper);
    });
  }

  async getVersions(id: string) {
    const paper = await this.papers.findOne({ where: { id } });
    if (!paper) throw new NotFoundException('Paper not found');
    return this.versions.find({
      where: { paperId: id },
      order: { version: 'DESC' },
    });
  }

  async getOwnedDetail(id: string, userId: string) {
    const paper = await this.papers.findOne({
      where: { id },
      relations: { author: true, versions: true, attestations: { user: true } },
    });
    if (!paper) throw new NotFoundException('Paper not found');
    if (paper.userId !== userId) throw new ForbiddenException('Not the paper owner');
    return this.toDetail(paper);
  }

  async listMine(userId: string) {
    const items = await this.papers.find({
      where: { userId },
      relations: { author: true },
      order: { updatedAt: 'DESC' },
    });
    return items.map((p) => this.toPublic(p));
  }

  async create(userId: string, dto: CreatePaperDto): Promise<any> {
    const paper = this.papers.create({
      userId,
      title: dto.title,
      abstract: dto.abstract,
      doi: dto.doi || null,
      keywords: dto.keywords,
      authors: dto.authors,
      fieldOfStudy: dto.fieldOfStudy || null,
      language: dto.language || 'English',
      status: dto.status || PaperStatus.DRAFT,
      pdfUrl: dto.pdfUrl || null,
      sourceUrl: dto.sourceUrl || null,
      version: 1,
    });
    const saved = await this.papers.save(paper);
    if (saved.pdfUrl) {
      await this.versions.save({
        paperId: saved.id,
        version: 1,
        pdfUrl: saved.pdfUrl,
        changelog: 'Initial submission',
      });
    }
    await this.cache.invalidate('papers:list:*');
    return this.toPublic(saved);
  }

  async update(id: string, userId: string, dto: UpdatePaperDto): Promise<any> {
    const paper = await this.getOwned(id, userId);
    if (paper.status === PaperStatus.PUBLISHED) {
      throw new BadRequestException('Cannot edit a published paper directly. Create a new version.');
    }
    Object.assign(paper, {
      title: dto.title ?? paper.title,
      abstract: dto.abstract ?? paper.abstract,
      doi: dto.doi ?? paper.doi,
      keywords: dto.keywords ?? paper.keywords,
      authors: dto.authors ?? paper.authors,
      fieldOfStudy: dto.fieldOfStudy ?? paper.fieldOfStudy,
      language: dto.language ?? paper.language,
      pdfUrl: dto.pdfUrl ?? paper.pdfUrl,
      sourceUrl: dto.sourceUrl ?? paper.sourceUrl,
    });
    const saved = await this.papers.save(paper);
    await this.cache.invalidate('papers:*');
    return this.toPublic(saved);
  }

  async submit(id: string, userId: string): Promise<any> {
    const paper = await this.getOwned(id, userId);
    if (paper.status !== PaperStatus.DRAFT) {
      throw new BadRequestException('Only draft papers can be submitted');
    }
    if (!paper.pdfUrl) throw new BadRequestException('A PDF is required before submission');
    paper.status = PaperStatus.SUBMITTED;
    const saved = await this.papers.save(paper);
    await this.cache.invalidate('papers:*');
    return this.toPublic(saved);
  }

  async attest(id: string, userId: string, dto: AttestDto): Promise<PaperAttestation> {
    const paper = await this.getOwned(id, userId);
    if (paper.status !== PaperStatus.SUBMITTED) {
      throw new BadRequestException('Paper must be submitted before self approval');
    }
    const sig = crypto
      .createHash('sha256')
      .update(`${userId}|${id}|${dto.statement}|${Date.now()}`)
      .digest('hex');
    const att = this.attestations.create({
      paperId: id,
      userId,
      statement: dto.statement,
      signatureHash: sig,
      signedAt: new Date(),
    });
    await this.attestations.save(att);
    paper.status = PaperStatus.SELF_APPROVED;
    await this.papers.save(paper);
    await this.cache.invalidate('papers:*');
    return att;
  }

  async publish(id: string, userId: string): Promise<any> {
    const paper = await this.getOwned(id, userId);
    if (paper.status !== PaperStatus.SELF_APPROVED) {
      throw new BadRequestException(
        'Paper must be self approved (attested) before publishing',
      );
    }
    const hasAttestation = await this.attestations.count({
      where: { paperId: id, userId },
    });
    if (!hasAttestation) {
      throw new BadRequestException('No self approval attestation found');
    }
    paper.status = PaperStatus.PUBLISHED;
    paper.publishedAt = new Date();
    if (!paper.doi) {
      paper.doi = this.generateDoi(paper.id);
    }
    const saved = await this.papers.save(paper);
    const hasVersion = await this.versions.count({ where: { paperId: id } });
    if (!hasVersion) {
      await this.versions.save({
        paperId: id,
        version: paper.version,
        pdfUrl: paper.pdfUrl,
        changelog: 'Published version',
      });
    }
    await this.cache.invalidate('papers:*');
    return this.toPublic(saved);
  }

  async newVersion(id: string, userId: string, dto: NewVersionDto): Promise<any> {
    const paper = await this.getOwned(id, userId);
    if (paper.status !== PaperStatus.PUBLISHED) {
      throw new BadRequestException('New versions can only be created for published papers');
    }
    const next = paper.version + 1;
    paper.version = next;
    paper.status = PaperStatus.SELF_APPROVED;
    if (dto.abstract) paper.abstract = dto.abstract;
    if (dto.pdfUrl) paper.pdfUrl = dto.pdfUrl;
    await this.versions.save({
      paperId: paper.id,
      version: next,
      pdfUrl: paper.pdfUrl,
      changelog: dto.changelog || `Version ${next}`,
    });
    const saved = await this.papers.save(paper);
    await this.cache.invalidate('papers:*');
    return this.toPublic(saved);
  }

  async archive(id: string, userId: string): Promise<any> {
    const paper = await this.getOwned(id, userId);
    paper.status = PaperStatus.ARCHIVED;
    const saved = await this.papers.save(paper);
    await this.cache.invalidate('papers:*');
    return this.toPublic(saved);
  }

  async remove(id: string, userId: string): Promise<void> {
    const paper = await this.getOwned(id, userId);
    if (paper.status === PaperStatus.PUBLISHED) {
      throw new BadRequestException('Cannot delete a published paper. Archive it instead.');
    }
    await this.papers.remove(paper);
    await this.cache.invalidate('papers:*');
  }

  async trackDownload(id: string): Promise<void> {
    await this.papers.increment({ id }, 'downloadsCount', 1);
    await this.cache.invalidate(`papers:detail:${id}`);
    await this.cache.invalidate('papers:list:*');
  }

  private scheduleViewIncrement(id: string): void {
    setImmediate(async () => {
      try {
        const key = `papers:views:batch:${id}`;
        const count = await this.redis.incr(key);
        if (count === 1) {
          await this.redis.set(`${key}:expire`, '1', 30);
        }
        if (count >= 10) {
          await this.papers.increment({ id }, 'viewsCount', count);
          await this.redis.del(key);
          await this.cache.invalidate(`papers:detail:${id}`);
        }
      } catch {
        // view tracking is best effort
      }
    });
  }

  private async getOwned(id: string, userId: string): Promise<Paper> {
    const paper = await this.papers.findOne({ where: { id } });
    if (!paper) throw new NotFoundException('Paper not found');
    if (paper.userId !== userId) throw new ForbiddenException('Not the paper owner');
    return paper;
  }

  private generateDoi(id: string): string {
    const year = new Date().getFullYear();
    const suffix = id.replace(/-/g, '').slice(0, 10).toUpperCase();
    return `10.55217/openphd.${year}.${suffix}`;
  }

  private toPublic(p: Paper) {
    return {
      id: p.id,
      title: p.title,
      abstract: p.abstract,
      doi: p.doi,
      keywords: p.keywords,
      authors: p.authors,
      fieldOfStudy: p.fieldOfStudy,
      language: p.language,
      status: p.status,
      pdfUrl: p.pdfUrl,
      sourceUrl: p.sourceUrl,
      version: p.version,
      isFeatured: p.isFeatured,
      viewsCount: p.viewsCount,
      downloadsCount: p.downloadsCount,
      citationsCount: p.citationsCount,
      publishedAt: p.publishedAt,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
      author: p.author
        ? {
            id: p.author.id,
            fullName: p.author.fullName,
            displayName: p.author.displayName,
            institution: p.author.institution,
            avatarUrl: p.author.avatarUrl,
          }
        : null,
    };
  }

  private toDetail(p: Paper) {
    return {
      ...this.toPublic(p),
      versions: (p.versions || []).map((v) => ({
        id: v.id,
        version: v.version,
        pdfUrl: v.pdfUrl,
        changelog: v.changelog,
        createdAt: v.createdAt,
      })),
      attestations: (p.attestations || []).map((a) => ({
        id: a.id,
        statement: a.statement,
        signatureHash: a.signatureHash,
        signedAt: a.signedAt,
        user: a.user
          ? {
              id: a.user.id,
              fullName: a.user.fullName,
              displayName: a.user.displayName,
            }
          : null,
      })),
    };
  }
}
