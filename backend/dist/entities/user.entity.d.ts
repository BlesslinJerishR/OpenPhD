import { Paper } from './paper.entity';
import { PaperAttestation } from './paper-attestation.entity';
export declare enum UserRole {
    USER = "user",
    ADMIN = "admin"
}
export declare class User {
    id: string;
    email: string;
    passwordHash: string;
    fullName: string;
    displayName: string | null;
    orcid: string | null;
    institution: string | null;
    bio: string | null;
    avatarUrl: string | null;
    role: UserRole;
    isActive: boolean;
    refreshTokenHash: string | null;
    lastLoginAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    papers: Paper[];
    attestations: PaperAttestation[];
}
