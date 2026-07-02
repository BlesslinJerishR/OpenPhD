'use client';

import { useState, FormEvent, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookOpenText, Loader2, Lock, Mail, Building2, UserRound, Hash } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/components/ToastProvider';
import { appName } from '@/lib/config';
import styles from './page.module.css';

export default function RegisterPage() {
  const { register, user } = useAuth();
  const { notify } = useToast();
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    institution: '',
    orcid: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) router.replace('/workspace');
  }, [user, router]);

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register({
        email: form.email,
        password: form.password,
        fullName: form.fullName,
        institution: form.institution || undefined,
        orcid: form.orcid || undefined,
      });
      notify('Account created', 'success');
      router.replace('/workspace');
    } catch (err: any) {
      notify(err.message || 'Registration failed', 'error');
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

        <h1 className={styles.title}>Create your account</h1>
        <p className={styles.subtitle}>
          Join a self hosted research community. Publish on your own authority.
        </p>

        <form className={styles.form} onSubmit={onSubmit}>
          <label className={styles.field}>
            <span className={styles.label}>Full name</span>
            <div className={styles.inputWrap}>
              <UserRound size={18} className={styles.inputIcon} />
              <input
                required
                minLength={2}
                value={form.fullName}
                onChange={(e) => set('fullName', e.target.value)}
                placeholder="Jane Researcher"
                className={styles.input}
              />
            </div>
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Email</span>
            <div className={styles.inputWrap}>
              <Mail size={18} className={styles.inputIcon} />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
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
                value={form.password}
                onChange={(e) => set('password', e.target.value)}
                placeholder="At least 8 characters"
                className={styles.input}
                autoComplete="new-password"
              />
            </div>
          </label>

          <div className={styles.row}>
            <label className={styles.field}>
              <span className={styles.label}>Institution (optional)</span>
              <div className={styles.inputWrap}>
                <Building2 size={18} className={styles.inputIcon} />
                <input
                  value={form.institution}
                  onChange={(e) => set('institution', e.target.value)}
                  placeholder="University"
                  className={styles.input}
                />
              </div>
            </label>

            <label className={styles.field}>
              <span className={styles.label}>ORCID (optional)</span>
              <div className={styles.inputWrap}>
                <Hash size={18} className={styles.inputIcon} />
                <input
                  value={form.orcid}
                  onChange={(e) => set('orcid', e.target.value)}
                  placeholder="0000-0000-0000-0000"
                  className={styles.input}
                />
              </div>
            </label>
          </div>

          <button type="submit" className={styles.submit} disabled={submitting}>
            {submitting ? <Loader2 size={18} className={styles.spin} /> : 'Create account'}
          </button>
        </form>

        <p className={styles.foot}>
          Already have an account?{' '}
          <Link href="/auth/login" className={styles.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
