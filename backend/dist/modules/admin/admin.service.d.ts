import { Repository } from 'typeorm';
import { User, UserRole, Paper, PaperStatus, PaperAttestation } from '../../entities';
import { RedisService } from '../../common/redis/redis.service';
export declare class AdminService {
    private users;
    private papers;
    private attestations;
    private redis;
    constructor(users: Repository<User>, papers: Repository<Paper>, attestations: Repository<PaperAttestation>, redis: RedisService);
    stats(): Promise<{
        users: number;
        papers: number;
        byStatus: {
            drafts: number;
            submitted: number;
            selfApproved: number;
            published: number;
            archived: number;
        };
        attestations: number;
        totalViews: number;
        totalDownloads: number;
        topFields: {
            field: string;
            count: number;
        }[];
    }>;
    listUsers(page?: number, limit?: number, q?: string): Promise<{
        total: number;
        page: number;
        limit: number;
        items: {
            id: string;
            email: string;
            fullName: string;
            orcid: string;
            institution: string;
            role: UserRole;
            isActive: boolean;
            createdAt: Date;
            lastLoginAt: Date;
        }[];
    }>;
    listPapers(page?: number, limit?: number, status?: string, q?: string): Promise<{
        total: number;
        page: number;
        limit: number;
        items: {
            id: string;
            title: string;
            status: PaperStatus;
            version: number;
            isFeatured: boolean;
            viewsCount: number;
            downloadsCount: number;
            citationsCount: number;
            fieldOfStudy: string;
            createdAt: Date;
            publishedAt: Date;
            author: {
                id: string;
                fullName: string;
                email: string;
            };
        }[];
    }>;
    setUserRole(id: string, role: UserRole): Promise<User>;
    setUserActive(id: string, active: boolean): Promise<User>;
    featurePaper(id: string, featured: boolean): Promise<Paper>;
    adminArchive(id: string): Promise<Paper>;
    listAttestations(page?: number, limit?: number): Promise<{
        total: number;
        page: number;
        limit: number;
        items: {
            id: string;
            statement: string;
            signatureHash: string;
            signedAt: Date;
            paper: {
                id: string;
                title: string;
            };
            user: {
                id: string;
                fullName: string;
                email: string;
            };
        }[];
    }>;
}
