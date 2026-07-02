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
import { User } from './user.entity';

@Entity('paper_attestations')
export class PaperAttestation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'paper_id' })
  @Index()
  paperId: string;

  @ManyToOne(() => Paper, (paper) => paper.attestations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'paper_id' })
  paper: Paper;

  @Column({ name: 'user_id' })
  @Index()
  userId: string;

  @ManyToOne(() => User, (user) => user.attestations, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'text' })
  statement: string;

  @Column({ name: 'signature_hash', length: 128, nullable: true })
  signatureHash: string | null;

  @Column({ name: 'signed_at', type: 'datetime' })
  signedAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
