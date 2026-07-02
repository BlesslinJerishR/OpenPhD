'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Plus,
  FileText,
  PencilLine,
  Eye,
  Download,
  MoreHorizontal,
  Archive,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/components/ToastProvider';
import type { PaperSummary } from '@/lib/types';
import { PageShell } from '@/components/PageShell';
import { Spinner } from '@/components/Spinner';
import { EmptyState } from '@/components/EmptyState';
import { StatusBadge } from '@/components/Badge';
import { formatDate, compactNumber } from '@/lib/format';
import styles from './page.module.css';

export default function WorkspacePage() {
  const { user, loading: authLoading } = useAuth();
  const { notify } = useToast();
  const router = useRouter();
  const [papers, setPapers] = useState<PaperSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuId, setMenuId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get<PaperSummary[]>('/papers/mine', { auth: true });
      setPapers(data);
    } catch (e: any) {
      notify(e.message || 'Could not load papers', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  useEffect(() => {
    const close = () => setMenuId(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, []);

  const archive = async (id: string) => {
    setMenuId(null);
    try {
      await api.post(`/papers/${id}/archive`, undefined, { auth: true });
      notify('Paper archived', 'success');
      load();
    } catch (e: any) {
      notify(e.message || 'Action failed', 'error');
    }
  };

  const remove = async (id: string) => {
    setMenuId(null);
    if (!confirm('Delete this draft permanently?')) return;
    try {
      await api.remove(`/papers/${id}`, { auth: true });
      notify('Paper deleted', 'success');
      load();
    } catch (e: any) {
      notify(e.message || 'Action failed', 'error');
    }
  };

  if (authLoading)
    return (
      <PageShell>
        <Spinner />
      </PageShell>
    );
  if (!user) return null;

  const drafts = papers.filter((p) => p.status === 'draft');
  const inReview = papers.filter(
    (p) => p.status === 'submitted' || p.status === 'selfApproved',
  );
  const published = papers.filter((p) => p.status === 'published');
  const archived = papers.filter((p) => p.status === 'archived');

  const Section = ({
    title,
    items,
    empty,
  }: {
    title: string;
    items: PaperSummary[];
    empty: string;
  }) => (
    <div className={styles.section}>
      <div className={styles.sectionHead}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        <span className={styles.sectionCount}>{items.length}</span>
      </div>
      {items.length === 0 ? (
        <p className={styles.sectionEmpty}>{empty}</p>
      ) : (
        <div className={styles.table}>
          {items.map((p) => (
            <div key={p.id} className={styles.row}>
              <Link href={`/workspace/${p.id}`} className={styles.rowMain}>
                <div className={styles.rowTop}>
                  <StatusBadge status={p.status} />
                  {p.isFeatured && <span className={styles.featured}>Featured</span>}
                  <span className={styles.version}>v{p.version}</span>
                </div>
                <div className={styles.rowTitle}>{p.title}</div>
                <div className={styles.rowMeta}>
                  <span>{p.fieldOfStudy || 'General'}</span>
                  <span className={styles.dot} />
                  <span>{formatDate(p.updatedAt)}</span>
                  {p.status === 'published' && (
                    <>
                      <span className={styles.dot} />
                      <span className={styles.inlineStat}>
                        <Eye size={12} /> {compactNumber(p.viewsCount)}
                      </span>
                      <span className={styles.inlineStat}>
                        <Download size={12} /> {compactNumber(p.downloadsCount)}
                      </span>
                    </>
                  )}
                </div>
              </Link>
              <div className={styles.rowActions}>
                {p.status === 'published' && (
                  <Link
                    href={`/papers/${p.id}`}
                    className={styles.rowBtn}
                    aria-label="View published"
                  >
                    <ExternalLink size={16} />
                  </Link>
                )}
                <Link
                  href={`/workspace/${p.id}`}
                  className={styles.rowBtn}
                  aria-label="Edit"
                >
                  <PencilLine size={16} />
                </Link>
                <div className={styles.menuWrap}>
                  <button
                    className={styles.rowBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuId(menuId === p.id ? null : p.id);
                    }}
                    aria-label="More"
                  >
                    <MoreHorizontal size={16} />
                  </button>
                  {menuId === p.id && (
                    <div className={styles.menu}>
                      {p.status !== 'archived' && p.status !== 'published' && (
                        <button className={styles.menuItem} onClick={() => archive(p.id)}>
                          <Archive size={15} /> Archive
                        </button>
                      )}
                      {p.status === 'draft' && (
                        <button className={styles.menuItem} onClick={() => remove(p.id)}>
                          <Trash2 size={15} /> Delete
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <PageShell>
      <div className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Author Workspace</span>
          <h1 className={styles.title}>Your research</h1>
          <p className={styles.subtitle}>
            Create, self approve, and publish papers. You are the authority of record.
          </p>
        </div>
        <Link href="/workspace/new" className={styles.newBtn}>
          <Plus size={18} /> <span>New paper</span>
        </Link>
      </div>

      {loading ? (
        <Spinner />
      ) : papers.length === 0 ? (
        <EmptyState
          title="No papers yet"
          description="Start by creating your first paper. You can save drafts, upload a PDF, self approve with an attestation, and publish on your own authority."
          icon={<FileText size={26} />}
          action={
            <Link href="/workspace/new" className={styles.newBtn}>
              <Plus size={18} /> <span>New paper</span>
            </Link>
          }
        />
      ) : (
        <div className={styles.sections}>
          <Section title="In progress" items={[...drafts, ...inReview]} empty="No drafts in progress." />
          {published.length > 0 && (
            <Section title="Published" items={published} empty="Nothing published yet." />
          )}
          {archived.length > 0 && (
            <Section title="Archived" items={archived} empty="No archived papers." />
          )}
        </div>
      )}
    </PageShell>
  );
}
