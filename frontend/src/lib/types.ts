export type PaperStatus =
  | 'draft'
  | 'submitted'
  | 'selfApproved'
  | 'published'
  | 'archived';

export type UserRole = 'user' | 'admin';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarUrl: string | null;
}

export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface AuthorSummary {
  id: string;
  fullName: string;
  displayName: string | null;
  institution: string | null;
  avatarUrl: string | null;
}

export interface PaperSummary {
  id: string;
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
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  author: AuthorSummary | null;
}

export interface PaperVersion {
  id: string;
  version: number;
  pdfUrl: string | null;
  changelog: string | null;
  createdAt: string;
}

export interface Attestation {
  id: string;
  statement: string;
  signatureHash: string | null;
  signedAt: string;
  user: { id: string; fullName: string; displayName: string | null } | null;
}

export interface PaperDetail extends PaperSummary {
  versions: PaperVersion[];
  attestations: Attestation[];
}

export interface Paginated<T> {
  total: number;
  page: number;
  limit: number;
  pages: number;
  items: T[];
}

export interface QueryPapers {
  page?: number;
  limit?: number;
  q?: string;
  field?: string;
  author?: string;
  sort?: 'newest' | 'oldest' | 'featured' | 'cited' | 'downloaded';
}

export interface AdminStats {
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
  topFields: { field: string; count: number }[];
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  orcid: string | null;
  institution: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

export interface AdminPaper {
  id: string;
  title: string;
  status: PaperStatus;
  version: number;
  isFeatured: boolean;
  viewsCount: number;
  downloadsCount: number;
  citationsCount: number;
  fieldOfStudy: string | null;
  createdAt: string;
  publishedAt: string | null;
  author: { id: string; fullName: string; email: string };
}

export interface AdminAttestation {
  id: string;
  statement: string;
  signatureHash: string | null;
  signedAt: string;
  paper: { id: string; title: string } | null;
  user: { id: string; fullName: string; email: string } | null;
}
