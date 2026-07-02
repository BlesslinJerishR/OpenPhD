import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  Index,
  JoinColumn,
} from 'typeorm';
import { Paper } from './paper.entity';

@Entity('paper_versions')
export class PaperVersion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'paper_id' })
  @Index()
  paperId: string;

  @ManyToOne(() => Paper, (paper) => paper.versions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'paper_id' })
  paper: Paper;

  @Column({ type: 'int' })
  version: number;

  @Column({ name: 'pdf_url', length: 255, nullable: true })
  pdfUrl: string | null;

  @Column({ type: 'text', nullable: true })
  changelog: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
