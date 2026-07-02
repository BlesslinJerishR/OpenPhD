import { Paper } from './paper.entity';
import { User } from './user.entity';
export declare class PaperAttestation {
    id: string;
    paperId: string;
    paper: Paper;
    userId: string;
    user: User;
    statement: string;
    signatureHash: string | null;
    signedAt: Date;
    createdAt: Date;
}
