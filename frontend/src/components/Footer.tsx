import Link from 'next/link';
import { BookOpenText } from 'lucide-react';
import { appName, appTagline } from '@/lib/config';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brandCol}>
          <Link href="/papers" className={styles.brand}>
            <span className={styles.brandMark}>
              <BookOpenText size={18} />
            </span>
            <span>{appName}</span>
          </Link>
          <p className={styles.tagline}>{appTagline}</p>
        </div>
        <div className={styles.cols}>
          <div className={styles.col}>
            <h4 className={styles.colTitle}>Read</h4>
            <Link href="/papers" className={styles.colLink}>Browse papers</Link>
            <Link href="/papers?sort=featured" className={styles.colLink}>Featured</Link>
            <Link href="/papers?sort=cited" className={styles.colLink}>Most cited</Link>
          </div>
          <div className={styles.col}>
            <h4 className={styles.colTitle}>Publish</h4>
            <Link href="/auth/register" className={styles.colLink}>Create account</Link>
            <Link href="/workspace" className={styles.colLink}>Author workspace</Link>
            <Link href="/auth/login" className={styles.colLink}>Sign in</Link>
          </div>
          <div className={styles.col}>
            <h4 className={styles.colTitle}>Platform</h4>
            <span className={styles.colLink}>Self hosted</span>
            <span className={styles.colLink}>Open source</span>
            <span className={styles.colLink}>No external authority</span>
          </div>
        </div>
      </div>
      <div className={styles.bottom}>
        <span>OpenPhD. Research published on its own authority.</span>
      </div>
    </footer>
  );
}
