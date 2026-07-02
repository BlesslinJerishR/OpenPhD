import styles from './Badge.module.css';
import { statusLabel } from '@/lib/format';

type Tone = 'neutral' | 'ink' | 'outline' | 'solid';

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: React.ReactNode;
  tone?: Tone;
}) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{children}</span>;
}

export function StatusBadge({ status }: { status: string }) {
  const tone: Tone =
    status === 'published'
      ? 'solid'
      : status === 'selfApproved'
        ? 'ink'
        : status === 'archived'
          ? 'neutral'
          : 'outline';
  return <Badge tone={tone}>{statusLabel(status)}</Badge>;
}
