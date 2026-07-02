'use client';

import { useState, FormEvent, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  FileText,
  Loader2,
  Plus,
  Save,
  Upload,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/components/ToastProvider';
import { PageShell } from '@/components/PageShell';
import { Spinner } from '@/components/Spinner';
import { assetUrl } from '@/lib/config';
import styles from './page.module.css';

const FIELDS = [
  'Computer Science',
  'Physics',
  'Mathematics',
  'Biology',
  'Chemistry',
  'Medicine',
  'Economics',
  'Psychology',
  'Sociology',
  'Philosophy',
  'Engineering',
  'Environmental Science',
  'History',
  'Linguistics',
  'Education',
  'Law',
  'Political Science',
  'Art',
];

export default function NewPaperPage() {
  const { user, loading: authLoading } = useAuth();
  const { notify } = useToast();
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [abstract, setAbstract] = useState('');
  const [doi, setDoi] = useState('');
  const [authors, setAuthors] = useState<string[]>(['']);
  const [keywordInput, setKeywordInput] = useState('');
  const [keywords, setKeywords] = useState<string[]>([]);
  const [field, setField] = useState('');
  const [language, setLanguage] = useState('English');
  const [pdfUrl, setPdfUrl] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [uploadingSource, setUploadingSource] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login');
  }, [authLoading, user, router]);

  const addAuthor = () => setAuthors((a) => [...a, '']);
  const setAuthor = (i: number, v: string) =>
    setAuthors((a) => a.map((x, idx) => (idx === i ? v : x)));
  const removeAuthor = (i: number) =>
    setAuthors((a) => a.filter((_, idx) => idx !== i));

  const addKeyword = () => {
    const v = keywordInput.trim();
    if (v && !keywords.includes(v)) setKeywords((k) => [...k, v]);
    setKeywordInput('');
  };
  const removeKeyword = (k: string) => setKeywords((arr) => arr.filter((x) => x !== k));

  const uploadPdf = async (file: File) => {
    setUploadingPdf(true);
    try {
      const res = await api.upload<{ url: string }>('/uploads/pdf', file);
      setPdfUrl(res.url);
      notify('PDF uploaded', 'success');
    } catch (e: any) {
      notify(e.message || 'Upload failed', 'error');
    } finally {
      setUploadingPdf(false);
    }
  };

  const uploadSource = async (file: File) => {
    setUploadingSource(true);
    try {
      const res = await api.upload<{ url: string }>('/uploads/source', file);
      setSourceUrl(res.url);
      notify('Source uploaded', 'success');
    } catch (e: any) {
      notify(e.message || 'Upload failed', 'error');
    } finally {
      setUploadingSource(false);
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanAuthors = authors.map((a) => a.trim()).filter(Boolean);
    if (cleanAuthors.length === 0) {
      notify('Add at least one author', 'error');
      return;
    }
    if (keywords.length === 0) {
      notify('Add at least one keyword', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const created = await api.post<{ id: string }>('/papers', {
        title,
        abstract,
        doi: doi || undefined,
        keywords,
        authors: cleanAuthors,
        fieldOfStudy: field || undefined,
        language,
        pdfUrl: pdfUrl || undefined,
        sourceUrl: sourceUrl || undefined,
      }, { auth: true });
      notify('Draft created', 'success');
      router.push(`/workspace/${created.id}`);
    } catch (err: any) {
      notify(err.message || 'Could not create paper', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading)
    return (
      <PageShell>
        <Spinner />
      </PageShell>
    );
  if (!user) return null;

  return (
    <PageShell maxWidth="read">
      <Link href="/workspace" className={styles.back}>
        <ArrowLeft size={16} /> <span>Back to workspace</span>
      </Link>

      <h1 className={styles.title}>New paper</h1>
      <p className={styles.subtitle}>
        Fill in the details and upload your manuscript. You can save a draft and return later.
      </p>

      <form className={styles.form} onSubmit={onSubmit}>
        <label className={styles.field}>
          <span className={styles.label}>Title</span>
          <input
            required
            minLength={8}
            maxLength={320}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="A concise, descriptive title"
            className={styles.input}
          />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Abstract</span>
          <textarea
            required
            minLength={50}
            value={abstract}
            onChange={(e) => setAbstract(e.target.value)}
            placeholder="Summarize the research question, method, and contribution"
            className={styles.textarea}
            rows={8}
          />
          <span className={styles.hint}>{abstract.length} characters</span>
        </label>

        <div className={styles.field}>
          <span className={styles.label}>Authors</span>
          <div className={styles.authors}>
            {authors.map((a, i) => (
              <div key={i} className={styles.authorRow}>
                <input
                  value={a}
                  onChange={(e) => setAuthor(i, e.target.value)}
                  placeholder={`Author ${i + 1}`}
                  className={styles.input}
                />
                {authors.length > 1 && (
                  <button type="button" className={styles.removeBtn} onClick={() => removeAuthor(i)}>
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
            <button type="button" className={styles.addBtn} onClick={addAuthor}>
              <Plus size={15} /> Add author
            </button>
          </div>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Keywords</span>
          {keywords.length > 0 && (
            <div className={styles.keywords}>
              {keywords.map((k) => (
                <span key={k} className={styles.keyword}>
                  {k}
                  <button type="button" onClick={() => removeKeyword(k)} className={styles.keywordRemove}>
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className={styles.keywordInput}>
            <input
              value={keywordInput}
              onChange={(e) => setKeywordInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addKeyword();
                }
              }}
              placeholder="Type a keyword and press Enter"
              className={styles.input}
            />
            <button type="button" className={styles.addBtn} onClick={addKeyword}>
              Add
            </button>
          </div>
        </div>

        <div className={styles.grid2}>
          <label className={styles.field}>
            <span className={styles.label}>Field of study</span>
            <select value={field} onChange={(e) => setField(e.target.value)} className={styles.select}>
              <option value="">Select a field</option>
              {FIELDS.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Language</span>
            <input value={language} onChange={(e) => setLanguage(e.target.value)} className={styles.input} />
          </label>
        </div>

        <label className={styles.field}>
          <span className={styles.label}>DOI (optional)</span>
          <input
            value={doi}
            onChange={(e) => setDoi(e.target.value)}
            placeholder="Leave blank to auto generate on publish"
            className={styles.input}
          />
        </label>

        <div className={styles.field}>
          <span className={styles.label}>Manuscript PDF</span>
          <UploadBox
            accept="application/pdf"
            onFile={uploadPdf}
            uploading={uploadingPdf}
            url={pdfUrl}
            label="Upload PDF"
            hint="PDF up to 100MB"
          />
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Source files (optional)</span>
          <UploadBox
            accept=".zip,.tar,.gz,.tex,.txt"
            onFile={uploadSource}
            uploading={uploadingSource}
            url={sourceUrl}
            label="Upload source"
            hint="Archive or TeX sources"
          />
        </div>

        <div className={styles.actions}>
          <button type="submit" className={styles.submit} disabled={submitting}>
            {submitting ? <Loader2 size={18} className={styles.spin} /> : <Save size={16} />}
            <span>{submitting ? 'Saving' : 'Save draft'}</span>
          </button>
          <Link href="/workspace" className={styles.cancel}>
            Cancel
          </Link>
        </div>
      </form>
    </PageShell>
  );
}

function UploadBox({
  accept,
  onFile,
  uploading,
  url,
  label,
  hint,
}: {
  accept: string;
  onFile: (f: File) => void;
  uploading: boolean;
  url: string;
  label: string;
  hint: string;
}) {
  return (
    <div className={styles.uploadBox}>
      <label className={styles.uploadLabel}>
        <input
          type="file"
          accept={accept}
          className={styles.fileInput}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
          }}
        />
        <span className={styles.uploadIcon}>
          {uploading ? <Loader2 size={18} className={styles.spin} /> : <Upload size={18} />}
        </span>
        <span className={styles.uploadText}>{uploading ? 'Uploading' : label}</span>
        <span className={styles.uploadHint}>{hint}</span>
      </label>
      {url && (
        <div className={styles.uploadDone}>
          <FileText size={15} />
          <a href={assetUrl(url)} target="_blank" rel="noreferrer" className={styles.uploadLink}>
            {url.split('/').pop()}
          </a>
        </div>
      )}
    </div>
  );
}
