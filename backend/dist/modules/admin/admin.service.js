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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const entities_1 = require("../../entities");
const redis_service_1 = require("../../common/redis/redis.service");
let AdminService = class AdminService {
    users;
    papers;
    attestations;
    redis;
    constructor(users, papers, attestations, redis) {
        this.users = users;
        this.papers = papers;
        this.attestations = attestations;
        this.redis = redis;
    }
    async stats() {
        const totalUsers = await this.users.count();
        const totalPapers = await this.papers.count();
        const published = await this.papers.count({ where: { status: entities_1.PaperStatus.PUBLISHED } });
        const drafts = await this.papers.count({ where: { status: entities_1.PaperStatus.DRAFT } });
        const submitted = await this.papers.count({ where: { status: entities_1.PaperStatus.SUBMITTED } });
        const selfApproved = await this.papers.count({
            where: { status: entities_1.PaperStatus.SELF_APPROVED },
        });
        const archived = await this.papers.count({ where: { status: entities_1.PaperStatus.ARCHIVED } });
        const totalAttestations = await this.attestations.count();
        const totalViews = await this.papers
            .createQueryBuilder('p')
            .select('SUM(p.viewsCount)', 'sum')
            .getRawOne();
        const totalDownloads = await this.papers
            .createQueryBuilder('p')
            .select('SUM(p.downloadsCount)', 'sum')
            .getRawOne();
        const topFields = await this.papers
            .createQueryBuilder('p')
            .select('p.fieldOfStudy', 'field')
            .addSelect('COUNT(*)', 'count')
            .where('p.status = :s', { s: entities_1.PaperStatus.PUBLISHED })
            .andWhere('p.fieldOfStudy IS NOT NULL')
            .groupBy('p.fieldOfStudy')
            .orderBy('count', 'DESC')
            .limit(6)
            .getRawMany();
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
    async listUsers(page = 1, limit = 20, q) {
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
    async listPapers(page = 1, limit = 20, status, q) {
        const qb = this.papers
            .createQueryBuilder('p')
            .leftJoinAndSelect('p.author', 'author');
        if (status)
            qb.andWhere('p.status = :status', { status });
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
    async setUserRole(id, role) {
        await this.users.update(id, { role });
        return this.users.findOne({ where: { id } });
    }
    async setUserActive(id, active) {
        await this.users.update(id, { isActive: active });
        return this.users.findOne({ where: { id } });
    }
    async featurePaper(id, featured) {
        await this.papers.update(id, { isFeatured: featured });
        await this.redis.delByPattern('papers:*');
        return this.papers.findOne({ where: { id } });
    }
    async adminArchive(id) {
        await this.papers.update(id, { status: entities_1.PaperStatus.ARCHIVED });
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
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(entities_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(entities_1.Paper)),
    __param(2, (0, typeorm_1.InjectRepository)(entities_1.PaperAttestation)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        redis_service_1.RedisService])
], AdminService);
//# sourceMappingURL=admin.service.js.map