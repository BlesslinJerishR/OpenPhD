'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  Search,
  Star,
  Archive,
  ExternalLink,
  Eye,
  Download,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/components/ToastProvider';
import type { AdminPaper, Paginated } from '@/lib/types';
import { Spinner } from '@/components/Spinner';
import { StatusBadge } from '@/components/Badge';
import { Pagination } from '@/components/Pagination';
import { EmptyState } from '@/components/EmptyState';
import { compactNumber, formatDate, statusLabel } from '@/lib/format';
import styles from './page.module.css';

const STATUSES = ['', 'draft', 'submitted', 'selfApproved', 'published', 'archived'];

export default function AdminPapersPage() {
  const { notify } = useToast();
  const [data, setData] = useState<Paginated<AdminPaper> | null>(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.get<Paginated<AdminPaper>>('/admin/papers', {
        auth: true,
        query: { page, limit: 15, status: status || undefined, q: q || undefined },
      });
      setData(result);
    } catch (e: any) {
      notify(e.message || 'Load failed', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, status, q, notify]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleFeature = async (p: AdminPaper) => {
    setBusyId(p.id);
    try {
      await api.post(`/admin/papers/${p.id}/feature`, { featured: !p.isFeatured }, { auth: true });
      notify(p.isFeatured ? 'Removed from featured' : 'Marked as featured', 'success');
      load();
    } catch (e: any) {
      notify(e.message || 'Action failed', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const archive = async (p: AdminPaper) => {
    if (!confirm(`Archive "${p.title}"?`)) return;
    setBusyId(p.id);
    try {
      await api.post(`/admin/papers/${p.id}/archive`, undefined, { auth: true });
      notify('Paper archived', 'success');
      load();
    } catch (e: any) {
      notify(e.message || 'Action failed', 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Admin</span>
          <h1 className={styles.title}>Papers</h1>
        </div>
        <span className={styles.count}>{data?.total ?? 0} total</span>
      </header>

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search size={18} className={styles.searchIcon} />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search title or author"
            className={styles.searchInput}
          />
          {q && (
            <button className={styles.clear} onClick={() => setQ('')}>
              <X size={16} />
            </button>
          )}
        </div>
        <div className={styles.filters}>
          {STATUSES.map((s) => (
            <button
              key={s || 'all'}
              className={`${styles.filterChip} ${status === s ? styles.filterChipActive : ''}`}
              onClick={() => {
                setStatus(s);
                setPage(1);
              }}
            >
              {s ? statusLabel(s) : 'All'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : data && data.items.length > 0 ? (
        <div className={styles.table}>
          <div className={styles.thead}>
            <div className={styles.thTitle}>Paper</div>
            <div className={styles.thStatus}>Status</div>
            <div className={styles.thStats}>Activity</div>
            <div className={styles.thDate}>Created</div>
            <div className={styles.thActions}>Actions</div>
          </div>
          {data.items.map((p) => (
            <div key={p.id} className={styles.trow}>
              <div className={styles.tdTitle}>
                <div className={styles.paperTitle}>{p.title}</div>
                <div className={styles.paperAuthor}>{p.author.fullName} · {p.author.email}</div>
                <div className={styles.paperField}>{p.fieldOfStudy || 'General'} · v{p.version}</div>
              </div>
              <div className={styles.tdStatus}>
                <StatusBadge status={p.status} />
                {p.isFeatured && <span className={styles.featured}>Featured</span>}
              </div>
              <div className={styles.tdStats}>
                <span className={styles.stat}><Eye size={13} /> {compactNumber(p.viewsCount)}</span>
                <span className={styles.stat}><Download size={13} /> {compactNumber(p.downloadsCount)}</span>
              </div>
              <div className={styles.tdDate}>{formatDate(p.createdAt)}</div>
              <div className={styles.tdActions}>
                <a
                  href={`/papers/${p.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.actionBtn}
                  title="View"
                >
                  <ExternalLink size={15} />
                </a>
                <button
                  className={`${styles.actionBtn} ${p.isFeatured ? styles.actionBtnActive : ''}`}
                  onClick={() => toggleFeature(p)}
                  disabled={busyId === p.id}
                  title={p.isFeatured ? 'Unfeature' : 'Feature'}
                >
                  <Star size={15} />
                </button>
                {p.status !== 'archived' && (
                  <button
                    className={styles.actionBtn}
                    onClick={() => archive(p)}
                    disabled={busyId === p.id}
                    title="Archive"
                  >
                    <Archive size={15} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="No papers" description="No papers match the current filters." />
      )}

      {data && !loading && (
        <Pagination page={data.page} pages={data.pages} onChange={setPage} />
      )}
    </div>
  );
}
