'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  BookOpenText,
  LayoutDashboard,
  LogIn,
  LogOut,
  PencilLine,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { appName } from '@/lib/config';
import { initials } from '@/lib/format';
import styles from './Navbar.module.css';

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const navItem = (href: string, label: string, icon: React.ReactNode) => {
    const active = pathname === href || pathname.startsWith(href + '/');
    return (
      <Link
        href={href}
        className={`${styles.link} ${active ? styles.active : ''}`}
      >
        <span className={styles.linkIcon}>{icon}</span>
        <span>{label}</span>
      </Link>
    );
  };

  const handleLogout = async () => {
    await logout();
    router.push('/papers');
  };

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/papers" className={styles.brand}>
          <span className={styles.brandMark}>
            <BookOpenText size={20} />
          </span>
          <span className={styles.brandName}>{appName}</span>
        </Link>

        <nav className={styles.nav}>
          {navItem('/papers', 'Papers', <BookOpenText size={16} />)}
          {user && navItem('/workspace', 'Workspace', <PencilLine size={16} />)}
          {user?.role === 'admin' &&
            navItem('/admin', 'Admin', <LayoutDashboard size={16} />)}
        </nav>

        <div className={styles.actions}>
          {loading ? (
            <span className={styles.dot} />
          ) : user ? (
            <div className={styles.userMenu}>
              <Link href="/workspace" className={styles.userChip} aria-label="Account">
                <span className={styles.avatar}>{initials(user.fullName)}</span>
                <span className={styles.userName}>{user.fullName.split(' ')[0]}</span>
              </Link>
              <button className={styles.iconBtn} onClick={handleLogout} aria-label="Sign out">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className={styles.authActions}>
              <Link href="/auth/login" className={styles.loginLink}>
                <LogIn size={16} />
                <span>Sign in</span>
              </Link>
              <Link href="/auth/register" className={styles.registerLink}>
                <UserRound size={16} />
                <span>Join</span>
              </Link>
            </div>
          )}
        </div>

        <button
          className={styles.menuBtn}
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          <span className={`${styles.bar} ${open ? styles.barOpen : ''}`} />
        </button>
      </div>

      {open && (
        <div className={styles.mobileNav}>
          <Link href="/papers" className={styles.mobileLink}>
            <BookOpenText size={18} /> Papers
          </Link>
          {user && (
            <Link href="/workspace" className={styles.mobileLink}>
              <PencilLine size={18} /> Workspace
            </Link>
          )}
          {user?.role === 'admin' && (
            <Link href="/admin" className={styles.mobileLink}>
              <LayoutDashboard size={18} /> Admin
            </Link>
          )}
          {user ? (
            <button className={styles.mobileLink} onClick={handleLogout}>
              <LogOut size={18} /> Sign out
            </button>
          ) : (
            <>
              <Link href="/auth/login" className={styles.mobileLink}>
                <LogIn size={18} /> Sign in
              </Link>
              <Link href="/auth/register" className={styles.mobileLink}>
                <ShieldCheck size={18} /> Join
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
