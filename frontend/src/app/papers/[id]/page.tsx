'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Download,
  Eye,
  FileText,
  Globe,
  Hash,
  Layers,
  Quote,
  ShieldCheck,
  User,
} from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { assetUrl, apiBaseUrl } from '@/lib/config';
import type { PaperDetail } from '@/lib/types';
import { PageShell } from '@/components/PageShell';
import { Spinner } from '@/components/Spinner';
import { EmptyState } from '@/components/EmptyState';
import { Badge } from '@/components/Badge';
import { formatDate, formatNumber, compactNumber } from '@/lib/format';
import styles from './page.module.css';

export default function PaperDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [paper, setPaper] = useState<PaperDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get<PaperDetail>(`/papers/${id}`)
      .then((p) => {
        if (active) setPaper(p);
      })
      .catch((e: ApiError) => {
        if (active) setError(e.message || 'Paper not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading)
    return (
      <PageShell>
        <Spinner />
      </PageShell>
    );

  if (error || !paper)
    return (
      <PageShell>
        <EmptyState
          title="Paper unavailable"
          description={error || 'This paper may not be published yet.'}
          action={
            <Link href="/papers" className={styles.backLink}>
              <ArrowLeft size={16} /> Back to papers
            </Link>
          }
        />
      </PageShell>
    );

  return (
    <PageShell maxWidth="wide">
      <button className={styles.back} onClick={() => router.back()}>
        <ArrowLeft size={16} /> <span>Back</span>
      </button>

      <div className={styles.layout}>
        <article className={styles.main}>
          <header className={styles.header}>
            <div className={styles.fieldRow}>
              <Badge tone="outline">{paper.fieldOfStudy || 'General'}</Badge>
              {paper.isFeatured && <Badge tone="solid">Featured</Badge>}
              <span className={styles.version}>Version {paper.version}</span>
            </div>
            <h1 className={styles.title}>{paper.title}</h1>
            <div className={styles.authors}>
              <User size={16} />
              <span>{paper.authors.join(', ')}</span>
            </div>
            <div className={styles.metaRow}>
              <span className={styles.metaItem}>
                <Calendar size={15} /> {formatDate(paper.publishedAt)}
              </span>
              {paper.doi && (
                <span className={styles.metaItem}>
                  <Hash size={15} /> {paper.doi}
                </span>
              )}
              <span className={styles.metaItem}>
                <Globe size={15} /> {paper.language}
              </span>
            </div>
          </header>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Abstract</h2>
            <p className={styles.abstract}>{paper.abstract}</p>
          </section>

          {paper.keywords.length > 0 && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Keywords</h2>
              <div className={styles.keywords}>
                {paper.keywords.map((k) => (
                  <span key={k} className={styles.keyword}>{k}</span>
                ))}
              </div>
            </section>
          )}

          {paper.pdfUrl && (
            <section className={styles.section}>
              <div className={styles.sectionHead}>
                <h2 className={styles.sectionTitle}>Document</h2>
                <a
                  href={assetUrl(paper.pdfUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.openPdf}
                >
                  <FileText size={15} /> Open in new tab
                </a>
              </div>
              <div className={styles.pdfFrame}>
                <iframe
                  src={assetUrl(paper.pdfUrl)}
                  title={paper.title}
                  className={styles.iframe}
                />
              </div>
            </section>
          )}

          {paper.versions.length > 0 && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Version history</h2>
              <div className={styles.versions}>
                {paper.versions.map((v) => (
                  <div key={v.id} className={styles.versionRow}>
                    <div className={styles.versionDot}>
                      <Layers size={14} />
                    </div>
                    <div className={styles.versionBody}>
                      <div className={styles.versionHead}>
                        <span className={styles.versionLabel}>v{v.version}</span>
                        <span className={styles.versionDate}>{formatDate(v.createdAt)}</span>
                      </div>
                      {v.changelog && <p className={styles.versionChangelog}>{v.changelog}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </article>

        <aside className={styles.aside}>
          <div className={styles.card}>
            <a
              className={styles.downloadBtn}
              href={`${apiBaseUrl}/papers/${paper.id}/download`}
              target="_blank"
              rel="noreferrer"
            >
              <Download size={18} /> <span>Download PDF</span>
            </a>
            <div className={styles.stats}>
              <div className={styles.stat}>
                <Eye size={16} />
                <div>
                  <div className={styles.statValue}>{compactNumber(paper.viewsCount)}</div>
                  <div className={styles.statLabel}>Views</div>
                </div>
              </div>
              <div className={styles.stat}>
                <Download size={16} />
                <div>
                  <div className={styles.statValue}>{compactNumber(paper.downloadsCount)}</div>
                  <div className={styles.statLabel}>Downloads</div>
                </div>
              </div>
              <div className={styles.stat}>
                <Quote size={16} />
                <div>
                  <div className={styles.statValue}>{compactNumber(paper.citationsCount)}</div>
                  <div className={styles.statLabel}>Citations</div>
                </div>
              </div>
            </div>
          </div>

          {paper.author && (
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Author</h3>
              <div className={styles.authorBlock}>
                <div className={styles.authorAvatar}>
                  {(paper.author.displayName || paper.author.fullName).slice(0, 1)}
                </div>
                <div>
                  <div className={styles.authorName}>{paper.author.displayName || paper.author.fullName}</div>
                  {paper.author.institution && (
                    <div className={styles.authorMeta}>
                      <Building2 size={13} /> {paper.author.institution}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className={styles.card}>
            <h3 className={styles.cardTitle}>
              <ShieldCheck size={16} /> Self approval
            </h3>
            {paper.attestations.length > 0 ? (
              <div className={styles.attestations}>
                {paper.attestations.map((a) => (
                  <div key={a.id} className={styles.attestation}>
                    <p className={styles.attestText}>{a.statement}</p>
                    <div className={styles.attestMeta}>
                      <span>Signed by {a.user?.fullName || 'Author'}</span>
                      <span>{formatDate(a.signedAt)}</span>
                    </div>
                    {a.signatureHash && (
                      <div className={styles.signature}>
                        Signature {a.signatureHash.slice(0, 16)}...
                      </div>
                    )}
                  </div>
                ))}
                <p className={styles.attestNote}>
                  Published on the author's own authority. No external body approved this record.
                </p>
              </div>
            ) : (
              <p className={styles.muted}>No attestation on record.</p>
            )}
          </div>

          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Details</h3>
            <dl className={styles.detailList}>
              <div className={styles.detailRow}>
                <dt>Status</dt>
                <dd>Published</dd>
              </div>
              <div className={styles.detailRow}>
                <dt>Created</dt>
                <dd>{formatDate(paper.createdAt)}</dd>
              </div>
              <div className={styles.detailRow}>
                <dt>Updated</dt>
                <dd>{formatDate(paper.updatedAt)}</dd>
              </div>
              {paper.doi && (
                <div className={styles.detailRow}>
                  <dt>DOI</dt>
                  <dd className={styles.mono}>{paper.doi}</dd>
                </div>
              )}
            </dl>
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
