import Link from 'next/link';
import { Eye, Download, Quote, FileText } from 'lucide-react';
import type { PaperSummary } from '@/lib/types';
import { compactNumber, formatDate, truncate } from '@/lib/format';
import { StatusBadge } from './Badge';
import styles from './PaperCard.module.css';

export function PaperCard({ paper }: { paper: PaperSummary }) {
  return (
    <Link href={`/papers/${paper.id}`} className={styles.card}>
      <div className={styles.top}>
        <div className={styles.field}>
          {paper.fieldOfStudy || 'General'}
        </div>
        {paper.isFeatured && <span className={styles.featured}>Featured</span>}
      </div>

      <h3 className={styles.title}>{paper.title}</h3>
      <p className={styles.abstract}>{truncate(paper.abstract, 180)}</p>

      <div className={styles.authors}>
        {paper.authors.slice(0, 3).join(', ')}
        {paper.authors.length > 3 && <span className={styles.more}>+{paper.authors.length - 3}</span>}
      </div>

      <div className={styles.keywords}>
        {paper.keywords.slice(0, 4).map((k) => (
          <span key={k} className={styles.keyword}>{k}</span>
        ))}
      </div>

      <div className={styles.footer}>
        <div className={styles.meta}>
          <span className={styles.metaItem}>
            <Eye size={14} /> {compactNumber(paper.viewsCount)}
          </span>
          <span className={styles.metaItem}>
            <Download size={14} /> {compactNumber(paper.downloadsCount)}
          </span>
          <span className={styles.metaItem}>
            <Quote size={14} /> {compactNumber(paper.citationsCount)}
          </span>
        </div>
        <div className={styles.date}>{paper.publishedAt ? formatDate(paper.publishedAt) : formatDate(paper.createdAt)}</div>
      </div>

      {paper.doi && (
        <div className={styles.doi}>
          <FileText size={13} /> {paper.doi}
        </div>
      )}
    </Link>
  );
}

export function PaperCardSkeleton() {
  return (
    <div className={`${styles.card} ${styles.skeleton}`}>
      <div className={styles.top}>
        <div className={styles.skField} />
      </div>
      <div className={styles.skTitle} />
      <div className={styles.skAbstract} />
      <div className={styles.skAbstract} />
      <div className={styles.skAuthors} />
    </div>
  );
}
