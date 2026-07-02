import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  Index,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { PaperVersion } from './paper-version.entity';
import { PaperAttestation } from './paper-attestation.entity';

export enum PaperStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  SELF_APPROVED = 'selfApproved',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

@Entity('papers')
export class Paper {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  @Index()
  userId: string;

  @ManyToOne(() => User, (user) => user.papers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  author: User;

  @Column({ length: 320 })
  title: string;

  @Column({ type: 'text' })
  abstract: string;

  @Column({ length: 128, nullable: true })
  doi: string | null;

  @Column({ type: 'simple-json' })
  keywords: string[];

  @Column({ type: 'simple-json' })
  authors: string[];

  @Column({ name: 'field_of_study', length: 128, nullable: true })
  fieldOfStudy: string | null;

  @Column({ length: 64, default: 'English' })
  language: string;

  @Column({ type: 'enum', enum: PaperStatus, default: PaperStatus.DRAFT })
  @Index()
  status: PaperStatus;

  @Column({ name: 'pdf_url', length: 255, nullable: true })
  pdfUrl: string | null;

  @Column({ name: 'source_url', length: 255, nullable: true })
  sourceUrl: string | null;

  @Column({ type: 'int', default: 1 })
  version: number;

  @Column({ name: 'is_featured', default: false })
  isFeatured: boolean;

  @Column({ name: 'views_count', type: 'int', default: 0 })
  viewsCount: number;

  @Column({ name: 'downloads_count', type: 'int', default: 0 })
  downloadsCount: number;

  @Column({ name: 'citations_count', type: 'int', default: 0 })
  citationsCount: number;

  @Column({ name: 'published_at', type: 'datetime', nullable: true })
  @Index()
  publishedAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => PaperVersion, (v) => v.paper, { cascade: true })
  versions: PaperVersion[];

  @OneToMany(() => PaperAttestation, (a) => a.paper, { cascade: true })
  attestations: PaperAttestation[];
}
