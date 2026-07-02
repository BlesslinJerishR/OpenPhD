'use client';

import { useEffect, useState, useCallback } from 'react';
import { Search, ShieldCheck, UserRound, X } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/components/ToastProvider';
import type { AdminUser, Paginated, UserRole } from '@/lib/types';
import { Spinner } from '@/components/Spinner';
import { Badge } from '@/components/Badge';
import { Pagination } from '@/components/Pagination';
import { EmptyState } from '@/components/EmptyState';
import { formatDateTime, initials } from '@/lib/format';
import styles from './page.module.css';

export default function AdminUsersPage() {
  const { notify } = useToast();
  const [data, setData] = useState<Paginated<AdminUser> | null>(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api.get<Paginated<AdminUser>>('/admin/users', {
        auth: true,
        query: { page, limit: 15, q: q || undefined },
      });
      setData(result);
    } catch (e: any) {
      notify(e.message || 'Load failed', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, q, notify]);

  useEffect(() => {
    load();
  }, [load]);

  const setRole = async (u: AdminUser, role: UserRole) => {
    if (u.role === role) return;
    setBusyId(u.id);
    try {
      await api.patch(`/admin/users/${u.id}/role`, { role }, { auth: true });
      notify('Role updated', 'success');
      load();
    } catch (e: any) {
      notify(e.message || 'Action failed', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const toggleActive = async (u: AdminUser) => {
    setBusyId(u.id);
    try {
      await api.patch(`/admin/users/${u.id}/active`, { active: !u.isActive }, { auth: true });
      notify(u.isActive ? 'User disabled' : 'User enabled', 'success');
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
          <h1 className={styles.title}>Users</h1>
        </div>
        <span className={styles.count}>{data?.total ?? 0} total</span>
      </header>

      <div className={styles.search}>
        <Search size={18} className={styles.searchIcon} />
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search name or email"
          className={styles.searchInput}
        />
        {q && (
          <button className={styles.clear} onClick={() => setQ('')}>
            <X size={16} />
          </button>
        )}
      </div>

      {loading ? (
        <Spinner />
      ) : data && data.items.length > 0 ? (
        <div className={styles.table}>
          {data.items.map((u) => (
            <div key={u.id} className={styles.row}>
              <div className={styles.userBlock}>
                <div className={styles.avatar}>{initials(u.fullName)}</div>
                <div className={styles.userMeta}>
                  <div className={styles.userName}>{u.fullName}</div>
                  <div className={styles.userEmail}>{u.email}</div>
                  <div className={styles.userSub}>
                    {u.institution || 'No institution'}
                    {u.lastLoginAt && ` · Last seen ${formatDateTime(u.lastLoginAt)}`}
                  </div>
                </div>
              </div>

              <div className={styles.userStatus}>
                {u.role === 'admin' ? (
                  <Badge tone="solid">
                    <ShieldCheck size={12} /> Admin
                  </Badge>
                ) : (
                  <Badge tone="outline">
                    <UserRound size={12} /> User
                  </Badge>
                )}
                {!u.isActive && <Badge tone="neutral">Disabled</Badge>}
              </div>

              <div className={styles.userActions}>
                <div className={styles.roleToggle}>
                  <button
                    className={`${styles.roleBtn} ${u.role === 'user' ? styles.roleBtnActive : ''}`}
                    onClick={() => setRole(u, 'user')}
                    disabled={busyId === u.id}
                  >
                    User
                  </button>
                  <button
                    className={`${styles.roleBtn} ${u.role === 'admin' ? styles.roleBtnActive : ''}`}
                    onClick={() => setRole(u, 'admin')}
                    disabled={busyId === u.id}
                  >
                    Admin
                  </button>
                </div>
                <button
                  className={`${styles.activeBtn} ${u.isActive ? styles.activeBtnOn : styles.activeBtnOff}`}
                  onClick={() => toggleActive(u)}
                  disabled={busyId === u.id}
                >
                  {u.isActive ? 'Disable' : 'Enable'}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="No users" description="No users match the current search." />
      )}

      {data && !loading && (
        <Pagination page={data.page} pages={data.pages} onChange={setPage} />
      )}
    </div>
  );
}
