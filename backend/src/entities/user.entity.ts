import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { Paper } from './paper.entity';
import { PaperAttestation } from './paper-attestation.entity';

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 191 })
  @Index()
  email: string;

  @Column({ name: 'password_hash', select: false })
  passwordHash: string;

  @Column({ name: 'full_name', length: 191 })
  fullName: string;

  @Column({ name: 'display_name', length: 191, nullable: true })
  displayName: string | null;

  @Column({ length: 32, nullable: true })
  orcid: string | null;

  @Column({ length: 191, nullable: true })
  institution: string | null;

  @Column({ type: 'text', nullable: true })
  bio: string | null;

  @Column({ name: 'avatar_url', length: 255, nullable: true })
  avatarUrl: string | null;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ name: 'refresh_token_hash', length: 255, nullable: true, select: false })
  refreshTokenHash: string | null;

  @Column({ name: 'last_login_at', type: 'datetime', nullable: true })
  lastLoginAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => Paper, (paper) => paper.author)
  papers: Paper[];

  @OneToMany(() => PaperAttestation, (att) => att.user)
  attestations: PaperAttestation[];
}
