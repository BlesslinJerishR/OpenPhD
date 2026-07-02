import { AdminService } from './admin.service';
import { UserRole } from '../../entities';
export declare class AdminController {
    private admin;
    constructor(admin: AdminService);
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
    users(page?: string, limit?: string, q?: string): Promise<{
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
    papers(page?: string, limit?: string, status?: string, q?: string): Promise<{
        total: number;
        page: number;
        limit: number;
        items: {
            id: string;
            title: string;
            status: import("../../entities").PaperStatus;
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
    attestations(page?: string, limit?: string): Promise<{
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
    setRole(id: string, role: UserRole): Promise<import("../../entities").User>;
    setActive(id: string, active: boolean): Promise<import("../../entities").User>;
    feature(id: string, featured: boolean): Promise<import("../../entities").Paper>;
    archive(id: string): Promise<import("../../entities").Paper>;
}
