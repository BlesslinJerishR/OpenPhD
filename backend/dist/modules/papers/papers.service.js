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
exports.PapersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const crypto = __importStar(require("crypto"));
const entities_1 = require("../../entities");
const cache_service_1 = require("../../common/cache/cache.service");
const redis_service_1 = require("../../common/redis/redis.service");
let PapersService = class PapersService {
    papers;
    versions;
    attestations;
    cache;
    redis;
    constructor(papers, versions, attestations, cache, redis) {
        this.papers = papers;
        this.versions = versions;
        this.attestations = attestations;
        this.cache = cache;
        this.redis = redis;
    }
    fieldsOfStudy = [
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
    listFields() {
        return this.fieldsOfStudy;
    }
    async listPublished(query) {
        const { page = 1, limit = 12, q, field, author, sort = 'newest' } = query;
        const cacheKey = `papers:list:p${page}:l${limit}:${q || ''}:${field || ''}:${author || ''}:${sort}`;
        return this.cache.wrap(cacheKey, 60, async () => {
            const qb = this.papers
                .createQueryBuilder('p')
                .leftJoinAndSelect('p.author', 'author')
                .where('p.status = :status', { status: entities_1.PaperStatus.PUBLISHED });
            if (q) {
                qb.andWhere(new typeorm_2.Brackets((b) => {
                    b.where('p.title LIKE :q', { q: `%${q}%` })
                        .orWhere('p.abstract LIKE :q', { q: `%${q}%` })
                        .orWhere('JSON_SEARCH(p.keywords, :op, :term) IS NOT NULL', {
                        op: 'one',
                        term: `%${q}%`,
                    });
                }));
            }
            if (field)
                qb.andWhere('p.field_of_study = :field', { field });
            if (author) {
                qb.andWhere(new typeorm_2.Brackets((b) => {
                    b.where('author.full_name LIKE :a', { a: `%${author}%` }).orWhere('JSON_SEARCH(p.authors, :op, :term) IS NOT NULL', { op: 'one', term: `%${author}%` });
                }));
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
    async getPublished(id) {
        const cacheKey = `papers:detail:${id}`;
        return this.cache.wrap(cacheKey, 60, async () => {
            const paper = await this.papers.findOne({
                where: { id, status: entities_1.PaperStatus.PUBLISHED },
                relations: { author: true, versions: true, attestations: { user: true } },
            });
            if (!paper)
                throw new common_1.NotFoundException('Paper not found or not published');
            this.scheduleViewIncrement(id);
            return this.toDetail(paper);
        });
    }
    async getVersions(id) {
        const paper = await this.papers.findOne({ where: { id } });
        if (!paper)
            throw new common_1.NotFoundException('Paper not found');
        return this.versions.find({
            where: { paperId: id },
            order: { version: 'DESC' },
        });
    }
    async getOwnedDetail(id, userId) {
        const paper = await this.papers.findOne({
            where: { id },
            relations: { author: true, versions: true, attestations: { user: true } },
        });
        if (!paper)
            throw new common_1.NotFoundException('Paper not found');
        if (paper.userId !== userId)
            throw new common_1.ForbiddenException('Not the paper owner');
        return this.toDetail(paper);
    }
    async listMine(userId) {
        const items = await this.papers.find({
            where: { userId },
            relations: { author: true },
            order: { updatedAt: 'DESC' },
        });
        return items.map((p) => this.toPublic(p));
    }
    async create(userId, dto) {
        const paper = this.papers.create({
            userId,
            title: dto.title,
            abstract: dto.abstract,
            doi: dto.doi || null,
            keywords: dto.keywords,
            authors: dto.authors,
            fieldOfStudy: dto.fieldOfStudy || null,
            language: dto.language || 'English',
            status: dto.status || entities_1.PaperStatus.DRAFT,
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
    async update(id, userId, dto) {
        const paper = await this.getOwned(id, userId);
        if (paper.status === entities_1.PaperStatus.PUBLISHED) {
            throw new common_1.BadRequestException('Cannot edit a published paper directly. Create a new version.');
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
    async submit(id, userId) {
        const paper = await this.getOwned(id, userId);
        if (paper.status !== entities_1.PaperStatus.DRAFT) {
            throw new common_1.BadRequestException('Only draft papers can be submitted');
        }
        if (!paper.pdfUrl)
            throw new common_1.BadRequestException('A PDF is required before submission');
        paper.status = entities_1.PaperStatus.SUBMITTED;
        const saved = await this.papers.save(paper);
        await this.cache.invalidate('papers:*');
        return this.toPublic(saved);
    }
    async attest(id, userId, dto) {
        const paper = await this.getOwned(id, userId);
        if (paper.status !== entities_1.PaperStatus.SUBMITTED) {
            throw new common_1.BadRequestException('Paper must be submitted before self approval');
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
        paper.status = entities_1.PaperStatus.SELF_APPROVED;
        await this.papers.save(paper);
        await this.cache.invalidate('papers:*');
        return att;
    }
    async publish(id, userId) {
        const paper = await this.getOwned(id, userId);
        if (paper.status !== entities_1.PaperStatus.SELF_APPROVED) {
            throw new common_1.BadRequestException('Paper must be self approved (attested) before publishing');
        }
        const hasAttestation = await this.attestations.count({
            where: { paperId: id, userId },
        });
        if (!hasAttestation) {
            throw new common_1.BadRequestException('No self approval attestation found');
        }
        paper.status = entities_1.PaperStatus.PUBLISHED;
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
    async newVersion(id, userId, dto) {
        const paper = await this.getOwned(id, userId);
        if (paper.status !== entities_1.PaperStatus.PUBLISHED) {
            throw new common_1.BadRequestException('New versions can only be created for published papers');
        }
        const next = paper.version + 1;
        paper.version = next;
        paper.status = entities_1.PaperStatus.SELF_APPROVED;
        if (dto.abstract)
            paper.abstract = dto.abstract;
        if (dto.pdfUrl)
            paper.pdfUrl = dto.pdfUrl;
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
    async archive(id, userId) {
        const paper = await this.getOwned(id, userId);
        paper.status = entities_1.PaperStatus.ARCHIVED;
        const saved = await this.papers.save(paper);
        await this.cache.invalidate('papers:*');
        return this.toPublic(saved);
    }
    async remove(id, userId) {
        const paper = await this.getOwned(id, userId);
        if (paper.status === entities_1.PaperStatus.PUBLISHED) {
            throw new common_1.BadRequestException('Cannot delete a published paper. Archive it instead.');
        }
        await this.papers.remove(paper);
        await this.cache.invalidate('papers:*');
    }
    async trackDownload(id) {
        await this.papers.increment({ id }, 'downloadsCount', 1);
        await this.cache.invalidate(`papers:detail:${id}`);
        await this.cache.invalidate('papers:list:*');
    }
    scheduleViewIncrement(id) {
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
            }
            catch {
            }
        });
    }
    async getOwned(id, userId) {
        const paper = await this.papers.findOne({ where: { id } });
        if (!paper)
            throw new common_1.NotFoundException('Paper not found');
        if (paper.userId !== userId)
            throw new common_1.ForbiddenException('Not the paper owner');
        return paper;
    }
    generateDoi(id) {
        const year = new Date().getFullYear();
        const suffix = id.replace(/-/g, '').slice(0, 10).toUpperCase();
        return `10.55217/openphd.${year}.${suffix}`;
    }
    toPublic(p) {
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
    toDetail(p) {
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
};
exports.PapersService = PapersService;
exports.PapersService = PapersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.Paper)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.PaperVersion)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.PaperAttestation)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        cache_service_1.CacheService,
        redis_service_1.RedisService])
], PapersService);
//# sourceMappingURL=papers.service.js.map