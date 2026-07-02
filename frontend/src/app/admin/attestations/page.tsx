'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ShieldCheck, FileText } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/components/ToastProvider';
import type { AdminAttestation, Paginated } from '@/lib/types';
import { Spinner } from '@/components/Spinner';
import { Pagination } from '@/components/Pagination';
import { EmptyState } from '@/components/EmptyState';
import { formatDateTime } from '@/lib/format';
import styles from './page.module.css';

export default function AdminAttestationsPage() {
  const { notify } = useToast();
  const [data, setData] = useState<Paginated<AdminAttestation> | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.get<Paginated<AdminAttestation>>('/admin/attestations', {
        auth: true,
        query: { page, limit: 15 },
      });
      setData(result);
    } catch (e: any) {
      notify(e.message || 'Load failed', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, notify]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <span className={styles.eyebrow}>Admin</span>
          <h1 className={styles.title}>Attestations</h1>
        </div>
        <span className={styles.count}>{data?.total ?? 0} total</span>
      </header>

      <div className={styles.intro}>
        <ShieldCheck size={18} />
        <p>
          Every self approval statement signed by authors. These attestations are the basis of
          publication on the author's own authority. No external body approved these records.
        </p>
      </div>

      {loading ? (
        <Spinner />
      ) : data && data.items.length > 0 ? (
        <div className={styles.list}>
          {data.items.map((a) => (
            <div key={a.id} className={styles.card}>
              <div className={styles.cardHead}>
                <div className={styles.signer}>
                  <div className={styles.avatar}>
                    {(a.user?.fullName || 'A').slice(0, 1)}
                  </div>
                  <div>
                    <div className={styles.signerName}>{a.user?.fullName || 'Unknown'}</div>
                    <div className={styles.signerEmail}>{a.user?.email}</div>
                  </div>
                </div>
                <div className={styles.signedAt}>{formatDateTime(a.signedAt)}</div>
              </div>

              <p className={styles.statement}>{a.statement}</p>

              {a.paper && (
                <Link href={`/workspace/${a.paper.id}`} className={styles.paperLink}>
                  <FileText size={14} /> <span>{a.paper.title}</span>
                </Link>
              )}

              {a.signatureHash && (
                <div className={styles.signature}>
                  <span className={styles.sigLabel}>Signature</span>
                  <code className={styles.sigValue}>{a.signatureHash}</code>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No attestations"
          description="Self approval statements will appear here once authors attest their papers."
          icon={<ShieldCheck size={26} />}
        />
      )}

      {data && !loading && (
        <Pagination page={data.page} pages={data.pages} onChange={setPage} />
      )}
    </div>
  );
}
