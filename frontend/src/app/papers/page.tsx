'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, X, FileText } from 'lucide-react';
import { api } from '@/lib/api';
import type { Paginated, PaperSummary, QueryPapers } from '@/lib/types';
import { PageShell } from '@/components/PageShell';
import { PaperCard, PaperCardSkeleton } from '@/components/PaperCard';
import { Pagination } from '@/components/Pagination';
import { EmptyState } from '@/components/EmptyState';
import { Spinner } from '@/components/Spinner';
import styles from './page.module.css';

type SortValue = 'newest' | 'oldest' | 'featured' | 'cited' | 'downloaded';

const SORTS: { value: SortValue; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'featured', label: 'Featured' },
  { value: 'cited', label: 'Most cited' },
  { value: 'downloaded', label: 'Most downloaded' },
];

const FIELDS = [
  'Computer Science',
  'Physics',
  'Mathematics',
  'Biology',
  'Chemistry',
  'Medicine',
  'Economics',
  'Psychology',
  'Sociology',
  'Philosophy',
  'Engineering',
  'Environmental Science',
  'History',
  'Linguistics',
  'Education',
  'Law',
  'Political Science',
  'Art',
];

function PapersList() {
  const router = useRouter();
  const params = useSearchParams();
  const [data, setData] = useState<Paginated<PaperSummary> | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(params.get('q') || '');
  const [debounced, setDebounced] = useState(params.get('q') || '');
  const [field, setField] = useState(params.get('field') || '');
  const [sort, setSort] = useState<SortValue>(
    (params.get('sort') as SortValue) || 'newest',
  );
  const [page, setPage] = useState(Number(params.get('page')) || 1);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 350);
    return () => clearTimeout(t);
  }, [query]);

  const fetchPapers = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.get<Paginated<PaperSummary>>('/papers', {
        query: {
          page,
          limit: 12,
          q: debounced || undefined,
          field: field || undefined,
          sort,
        },
      });
      setData(result);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, debounced, field, sort]);

  useEffect(() => {
    fetchPapers();
  }, [fetchPapers]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (debounced) next.set('q', debounced);
    if (field) next.set('field', field);
    if (sort !== 'newest') next.set('sort', sort);
    if (page > 1) next.set('page', String(page));
    router.replace(`/papers${next.toString() ? '?' + next.toString() : ''}`);
  }, [debounced, field, sort, page, router]);

  const resetFilters = () => {
    setQuery('');
    setField('');
    setSort('newest');
    setPage(1);
  };

  const hasFilters = debounced || field || sort !== 'newest';

  return (
    <PageShell>
      <div className={styles.header}>
        <div className={styles.headerText}>
          <span className={styles.eyebrow}>Research Library</span>
          <h1 className={styles.title}>Published papers</h1>
          <p className={styles.subtitle}>
            Browse research published on its own authority. No gatekeepers between author and record.
          </p>
        </div>
        <div className={styles.headerStat}>
          <FileText size={16} />
          <span>{data ? data.total : 0} papers</span>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.search}>
          <Search size={18} className={styles.searchIcon} />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search title, abstract, keywords"
            className={styles.searchInput}
          />
          {query && (
            <button className={styles.clearBtn} onClick={() => setQuery('')} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </div>
        <button
          className={`${styles.filterBtn} ${showFilters ? styles.filterBtnActive : ''}`}
          onClick={() => setShowFilters((v) => !v)}
        >
          <SlidersHorizontal size={16} />
          <span>Filters</span>
        </button>
      </div>

      {showFilters && (
        <div className={styles.filterPanel}>
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Field of study</label>
            <select
              value={field}
              onChange={(e) => {
                setField(e.target.value);
                setPage(1);
              }}
              className={styles.select}
            >
              <option value="">All fields</option>
              {FIELDS.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Sort by</label>
            <div className={styles.sortRow}>
              {SORTS.map((s) => (
                <button
                  key={s.value}
                  className={`${styles.sortChip} ${sort === s.value ? styles.sortChipActive : ''}`}
                  onClick={() => {
                    setSort(s.value);
                    setPage(1);
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          {hasFilters && (
            <button className={styles.resetBtn} onClick={resetFilters}>
              <X size={14} /> Reset
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className={styles.grid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <PaperCardSkeleton key={i} />
          ))}
        </div>
      ) : data && data.items.length > 0 ? (
        <div className={styles.grid}>
          {data.items.map((p) => (
            <PaperCard key={p.id} paper={p} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No papers found"
          description="Try adjusting your search or filters. New research is published as authors complete their self approval."
          icon={<FileText size={26} />}
        />
      )}

      {data && !loading && (
        <Pagination
          page={data.page}
          pages={data.pages}
          onChange={(p) => {
            setPage(p);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}
    </PageShell>
  );
}

export default function PapersPage() {
  return (
    <Suspense fallback={<PageShell><Spinner /></PageShell>}>
      <PapersList />
    </Suspense>
  );
}
