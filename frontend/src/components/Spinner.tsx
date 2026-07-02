import { Loader2 } from 'lucide-react';
import styles from './Spinner.module.css';

export function Spinner({ size = 24 }: { size?: number }) {
  return (
    <div className={styles.wrap} role="status" aria-label="Loading">
      <Loader2 size={size} className={styles.spin} />
    </div>
  );
}
