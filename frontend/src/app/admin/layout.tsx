'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Users,
  ShieldCheck,
  BookOpenText,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { appName } from '@/lib/config';
import { Spinner } from '@/components/Spinner';
import styles from './layout.module.css';

const NAV = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/papers', label: 'Papers', icon: FileText },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/attestations', label: 'Attestations', icon: ShieldCheck },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/auth/login');
      return;
    }
    if (user.role !== 'admin') {
      router.replace('/workspace');
    }
  }, [user, loading, router]);

  if (loading || !user || user.role !== 'admin') {
    return (
      <div className={styles.center}>
        <Spinner />
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <Link href="/admin" className={styles.brand}>
          <span className={styles.brandMark}>
            <BookOpenText size={18} />
          </span>
          <span className={styles.brandText}>{appName}</span>
        </Link>
        <span className={styles.brandTag}>Admin</span>

        <nav className={styles.nav}>
          {NAV.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navItem} ${active ? styles.navItemActive : ''}`}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <Link href="/papers" className={styles.exitLink}>
          <LayoutDashboard size={16} />
          <span>Exit to site</span>
        </Link>
      </aside>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
