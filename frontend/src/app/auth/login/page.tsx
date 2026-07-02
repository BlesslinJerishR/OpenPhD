'use client';

import { useState, FormEvent, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookOpenText, Loader2, Lock, Mail } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/components/ToastProvider';
import { api } from '@/lib/api';
import { appName } from '@/lib/config';
import styles from './page.module.css';

export default function LoginPage() {
  const { login, user } = useAuth();
  const { notify } = useToast();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) router.replace(user.role === 'admin' ? '/admin' : '/workspace');
  }, [user, router]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      notify('Signed in', 'success');
      const me = await api.get<{ role: string }>('/users/me', { auth: true });
      router.replace(me.role === 'admin' ? '/admin' : '/workspace');
    } catch (err: any) {
      notify(err.message || 'Sign in failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <Link href="/papers" className={styles.brand}>
          <span className={styles.brandMark}>
            <BookOpenText size={22} />
          </span>
          <span>{appName}</span>
        </Link>

        <h1 className={styles.title}>Welcome back</h1>
        <p className={styles.subtitle}>Sign in to publish and manage your research.</p>

        <form className={styles.form} onSubmit={onSubmit}>
          <label className={styles.field}>
            <span className={styles.label}>Email</span>
            <div className={styles.inputWrap}>
              <Mail size={18} className={styles.inputIcon} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className={styles.input}
                autoComplete="email"
              />
            </div>
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Password</span>
            <div className={styles.inputWrap}>
              <Lock size={18} className={styles.inputIcon} />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className={styles.input}
                autoComplete="current-password"
              />
            </div>
          </label>

          <button type="submit" className={styles.submit} disabled={submitting}>
            {submitting ? <Loader2 size={18} className={styles.spin} /> : 'Sign in'}
          </button>
        </form>

        <p className={styles.foot}>
          New to {appName}?{' '}
          <Link href="/auth/register" className={styles.link}>Create an account</Link>
        </p>
      </div>
    </div>
  );
}
