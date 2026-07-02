'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FileText,
  Users,
  ShieldCheck,
  Eye,
  Download,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import { api } from '@/lib/api';
import type { AdminStats, AdminPaper } from '@/lib/types';
import { Spinner } from '@/components/Spinner';
import { StatusBadge } from '@/components/Badge';
import { compactNumber, formatDate } from '@/lib/format';
import styles from './page.module.css';

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recent, setRecent] = useState<AdminPaper[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<AdminStats>('/admin/stats', { auth: true }),
      api.get<{ items: AdminPaper[] }>('/admin/papers', {
        auth: true,
        query: { page: 1, limit: 6 },
      }),
    ])
      .then(([s, p]) => {
        setStats(s);
        setRecent(p.items);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className={styles.loading}>
        <Spinner />
      </div>
    );
  if (!stats) return <div className={styles.loading}>Could not load stats.</div>;

  const statusCards = [
    { label: 'Drafts', value: stats.byStatus.drafts },
    { label: 'Submitted', value: stats.byStatus.submitted },
    { label: 'Self approved', value: stats.byStatus.selfApproved },
    { label: 'Published', value: stats.byStatus.published },
    { label: 'Archived', value: stats.byStatus.archived },
  ];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Admin</span>
          <h1 className={styles.title}>Overview</h1>
        </div>
        <p className={styles.updated}>Live platform metrics</p>
      </header>

      <div className={styles.kpis}>
        <Kpi icon={<Users size={20} />} label="Total users" value={compactNumber(stats.users)} />
        <Kpi icon={<FileText size={20} />} label="Total papers" value={compactNumber(stats.papers)} />
        <Kpi icon={<ShieldCheck size={20} />} label="Attestations" value={compactNumber(stats.attestations)} />
        <Kpi icon={<Eye size={20} />} label="Total views" value={compactNumber(stats.totalViews)} />
        <Kpi icon={<Download size={20} />} label="Downloads" value={compactNumber(stats.totalDownloads)} />
      </div>

      <div className={styles.grid}>
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Papers by status</h2>
          <div className={styles.statusGrid}>
            {statusCards.map((s) => (
              <div key={s.label} className={styles.statusCell}>
                <div className={styles.statusValue}>{compactNumber(s.value)}</div>
                <div className={styles.statusLabel}>{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>
            <TrendingUp size={16} /> Top fields
          </h2>
          {stats.topFields.length === 0 ? (
            <p className={styles.muted}>No data yet.</p>
          ) : (
            <div className={styles.fieldBars}>
              {stats.topFields.map((f) => {
                const max = stats.topFields[0].count || 1;
                const pct = Math.round((f.count / max) * 100);
                return (
                  <div key={f.field} className={styles.fieldRow}>
                    <div className={styles.fieldName}>{f.field}</div>
                    <div className={styles.fieldTrack}>
                      <div className={styles.fieldFill} style={{ width: `${pct}%` }} />
                    </div>
                    <div className={styles.fieldCount}>{f.count}</div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className={styles.card}>
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>Recent papers</h2>
          <Link href="/admin/papers" className={styles.viewAll}>
            View all <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className={styles.table}>
          {recent.map((p) => (
            <Link href={`/workspace/${p.id}`} key={p.id} className={styles.tableRow}>
              <div className={styles.tableTitle}>{p.title}</div>
              <div className={styles.tableMeta}>
                <StatusBadge status={p.status} />
                <span className={styles.tableAuthor}>{p.author.fullName}</span>
                <span className={styles.tableDate}>{formatDate(p.createdAt)}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function Kpi({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className={styles.kpi}>
      <div className={styles.kpiIcon}>{icon}</div>
      <div>
        <div className={styles.kpiValue}>{value}</div>
        <div className={styles.kpiLabel}>{label}</div>
      </div>
    </div>
  );
}
