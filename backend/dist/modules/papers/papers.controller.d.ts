import { FastifyReply } from 'fastify';
import { PapersService } from './papers.service';
import { CreatePaperDto } from './dto/create-paper.dto';
import { UpdatePaperDto } from './dto/update-paper.dto';
import { AttestDto } from './dto/attest.dto';
import { NewVersionDto } from './dto/new-version.dto';
import { QueryPapersDto } from './dto/query-papers.dto';
import { UploadsService } from '../uploads/uploads.service';
import { User } from '../../entities';
export declare class PapersController {
    private papers;
    private uploads;
    constructor(papers: PapersService, uploads: UploadsService);
    list(query: QueryPapersDto): Promise<{
        total: number;
        page: number;
        limit: number;
        pages: number;
        items: {
            id: string;
            title: string;
            abstract: string;
            doi: string;
            keywords: string[];
            authors: string[];
            fieldOfStudy: string;
            language: string;
            status: import("../../entities").PaperStatus;
            pdfUrl: string;
            sourceUrl: string;
            version: number;
            isFeatured: boolean;
            viewsCount: number;
            downloadsCount: number;
            citationsCount: number;
            publishedAt: Date;
            createdAt: Date;
            updatedAt: Date;
            author: {
                id: string;
                fullName: string;
                displayName: string;
                institution: string;
                avatarUrl: string;
            };
        }[];
    }>;
    fields(): {
        items: string[];
    };
    mine(user: User): Promise<{
        id: string;
        title: string;
        abstract: string;
        doi: string;
        keywords: string[];
        authors: string[];
        fieldOfStudy: string;
        language: string;
        status: import("../../entities").PaperStatus;
        pdfUrl: string;
        sourceUrl: string;
        version: number;
        isFeatured: boolean;
        viewsCount: number;
        downloadsCount: number;
        citationsCount: number;
        publishedAt: Date;
        createdAt: Date;
        updatedAt: Date;
        author: {
            id: string;
            fullName: string;
            displayName: string;
            institution: string;
            avatarUrl: string;
        };
    }[]>;
    detail(id: string): Promise<{
        versions: {
            id: string;
            version: number;
            pdfUrl: string;
            changelog: string;
            createdAt: Date;
        }[];
        attestations: {
            id: string;
            statement: string;
            signatureHash: string;
            signedAt: Date;
            user: {
                id: string;
                fullName: string;
                displayName: string;
            };
        }[];
        id: string;
        title: string;
        abstract: string;
        doi: string;
        keywords: string[];
        authors: string[];
        fieldOfStudy: string;
        language: string;
        status: import("../../entities").PaperStatus;
        pdfUrl: string;
        sourceUrl: string;
        version: number;
        isFeatured: boolean;
        viewsCount: number;
        downloadsCount: number;
        citationsCount: number;
        publishedAt: Date;
        createdAt: Date;
        updatedAt: Date;
        author: {
            id: string;
            fullName: string;
            displayName: string;
            institution: string;
            avatarUrl: string;
        };
    }>;
    versions(id: string): Promise<import("../../entities").PaperVersion[]>;
    manageDetail(id: string, user: User): Promise<{
        versions: {
            id: string;
            version: number;
            pdfUrl: string;
            changelog: string;
            createdAt: Date;
        }[];
        attestations: {
            id: string;
            statement: string;
            signatureHash: string;
            signedAt: Date;
            user: {
                id: string;
                fullName: string;
                displayName: string;
            };
        }[];
        id: string;
        title: string;
        abstract: string;
        doi: string;
        keywords: string[];
        authors: string[];
        fieldOfStudy: string;
        language: string;
        status: import("../../entities").PaperStatus;
        pdfUrl: string;
        sourceUrl: string;
        version: number;
        isFeatured: boolean;
        viewsCount: number;
        downloadsCount: number;
        citationsCount: number;
        publishedAt: Date;
        createdAt: Date;
        updatedAt: Date;
        author: {
            id: string;
            fullName: string;
            displayName: string;
            institution: string;
            avatarUrl: string;
        };
    }>;
    download(id: string, res: FastifyReply): Promise<never>;
    create(user: User, dto: CreatePaperDto): Promise<any>;
    update(id: string, user: User, dto: UpdatePaperDto): Promise<any>;
    submit(id: string, user: User): Promise<any>;
    attest(id: string, user: User, dto: AttestDto): Promise<import("../../entities").PaperAttestation>;
    publish(id: string, user: User): Promise<any>;
    newVersion(id: string, user: User, dto: NewVersionDto): Promise<any>;
    archive(id: string, user: User): Promise<any>;
    remove(id: string, user: User): Promise<void>;
}
