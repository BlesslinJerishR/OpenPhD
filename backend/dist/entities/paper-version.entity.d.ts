import { Paper } from './paper.entity';
export declare class PaperVersion {
    id: string;
    paperId: string;
    paper: Paper;
    version: number;
    pdfUrl: string | null;
    changelog: string | null;
    createdAt: Date;
}
