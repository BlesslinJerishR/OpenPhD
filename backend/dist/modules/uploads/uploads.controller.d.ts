import { FastifyRequest } from 'fastify';
import { UploadsService } from './uploads.service';
export declare class UploadsController {
    private uploads;
    constructor(uploads: UploadsService);
    uploadPdf(req: FastifyRequest): Promise<{
        url: string;
        size: number;
        mime: string;
    }>;
    uploadSource(req: FastifyRequest): Promise<{
        url: string;
        size: number;
        mime: string;
    }>;
    uploadAvatar(req: FastifyRequest): Promise<{
        url: string;
        size: number;
    }>;
}
