import { PaperStatus } from '../../../entities';
export declare class UpdatePaperDto {
    title?: string;
    abstract?: string;
    doi?: string;
    keywords?: string[];
    authors?: string[];
    fieldOfStudy?: string;
    language?: string;
    pdfUrl?: string;
    sourceUrl?: string;
    status?: PaperStatus;
    changelog?: string;
}
