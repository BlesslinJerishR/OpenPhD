import { User } from './user.entity';
import { PaperVersion } from './paper-version.entity';
import { PaperAttestation } from './paper-attestation.entity';
export declare enum PaperStatus {
    DRAFT = "draft",
    SUBMITTED = "submitted",
    SELF_APPROVED = "selfApproved",
    PUBLISHED = "published",
    ARCHIVED = "archived"
}
export declare class Paper {
    id: string;
    userId: string;
    author: User;
    title: string;
    abstract: string;
    doi: string | null;
    keywords: string[];
    authors: string[];
    fieldOfStudy: string | null;
    language: string;
    status: PaperStatus;
    pdfUrl: string | null;
    sourceUrl: string | null;
    version: number;
    isFeatured: boolean;
    viewsCount: number;
    downloadsCount: number;
    citationsCount: number;
    publishedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    versions: PaperVersion[];
    attestations: PaperAttestation[];
}
