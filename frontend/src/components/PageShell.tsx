import { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import styles from './PageShell.module.css';

interface PageShellProps {
  children: ReactNode;
  maxWidth?: 'default' | 'read' | 'wide';
  bare?: boolean;
}

export function PageShell({ children, maxWidth = 'default', bare = false }: PageShellProps) {
  return (
    <div className={styles.layout}>
      <Navbar />
      <main className={`${styles.main} ${styles[maxWidth]}`}>{children}</main>
      {!bare && <Footer />}
    </div>
  );
}
