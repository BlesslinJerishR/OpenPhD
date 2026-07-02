'use client';

import { useEffect, useState, FormEvent, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Archive,
  CheckCircle2,
  ExternalLink,
  FileText,
  Layers,
  Loader2,
  Lock,
  Plus,
  Save,
  Send,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/components/ToastProvider';
import type { PaperDetail } from '@/lib/types';
import { PageShell } from '@/components/PageShell';
import { Spinner } from '@/components/Spinner';
import { EmptyState } from '@/components/EmptyState';
import { StatusBadge } from '@/components/Badge';
import { assetUrl } from '@/lib/config';
import { formatDate } from '@/lib/format';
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

const defaultAttestation =
  'I attest that this work represents my original research, that I have disclosed all contributions and sources, and that I publish this record on my own authority as the author of record.';

export default function EditPaperPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { user, loading: authLoading } = useAuth();
  const { notify } = useToast();
  const router = useRouter();

  const [paper, setPaper] = useState<PaperDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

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
  const [attestation, setAttestation] = useState(defaultAttestation);
  const [changelog, setChangelog] = useState('');
  const [newVersionPdf, setNewVersionPdf] = useState('');

  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [attesting, setAttesting] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [versioning, setVersioning] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [uploadingSource, setUploadingSource] = useState(false);
  const [uploadingNewPdf, setUploadingNewPdf] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const detail = await api.get<PaperDetail>(`/papers/${id}/detail`, { auth: true });
      setPaper(detail);
      setTitle(detail.title);
      setAbstract(detail.abstract);
      setDoi(detail.doi || '');
      setAuthors(detail.authors.length ? detail.authors : ['']);
      setKeywords(detail.keywords);
      setField(detail.fieldOfStudy || '');
      setLanguage(detail.language);
      setPdfUrl(detail.pdfUrl || '');
      setSourceUrl(detail.sourceUrl || '');
    } catch (e: any) {
      if (e.status === 404 || e.status === 403) setNotFound(true);
      else notify(e.message || 'Could not load paper', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user) load();
  }, [user, id]);

  const isPublished = paper?.status === 'published';
  const isArchived = paper?.status === 'archived';
  const readOnly = isPublished || isArchived;

  const setAuthor = (i: number, v: string) =>
    setAuthors((a) => a.map((x, idx) => (idx === i ? v : x)));
  const removeAuthor = (i: number) =>
    setAuthors((a) => a.filter((_, idx) => idx !== i));
  const addAuthor = () => setAuthors((a) => [...a, '']);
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
  const uploadNewPdf = async (file: File) => {
    setUploadingNewPdf(true);
    try {
      const res = await api.upload<{ url: string }>('/uploads/pdf', file);
      setNewVersionPdf(res.url);
      notify('New PDF uploaded', 'success');
    } catch (e: any) {
      notify(e.message || 'Upload failed', 'error');
    } finally {
      setUploadingNewPdf(false);
    }
  };

  const onSave = async (e: FormEvent) => {
    e.preventDefault();
    const cleanAuthors = authors.map((a) => a.trim()).filter(Boolean);
    if (cleanAuthors.length === 0) return notify('Add at least one author', 'error');
    if (keywords.length === 0) return notify('Add at least one keyword', 'error');
    setSaving(true);
    try {
      await api.patch(`/papers/${id}`, {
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
      notify('Changes saved', 'success');
      load();
    } catch (err: any) {
      notify(err.message || 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const onSubmit = async () => {
    if (!pdfUrl) return notify('Upload a PDF before submitting', 'error');
    setSubmitting(true);
    try {
      await api.post(`/papers/${id}/submit`, undefined, { auth: true });
      notify('Submitted for self review', 'success');
      load();
    } catch (e: any) {
      notify(e.message || 'Submit failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const onAttest = async () => {
    if (attestation.trim().length < 20) return notify('Attestation statement too short', 'error');
    setAttesting(true);
    try {
      await api.post(`/papers/${id}/attest`, { statement: attestation }, { auth: true });
      notify('Self approval recorded', 'success');
      load();
    } catch (e: any) {
      notify(e.message || 'Attestation failed', 'error');
    } finally {
      setAttesting(false);
    }
  };

  const onPublish = async () => {
    setPublishing(true);
    try {
      await api.post(`/papers/${id}/publish`, undefined, { auth: true });
      notify('Paper published', 'success');
      load();
    } catch (e: any) {
      notify(e.message || 'Publish failed', 'error');
    } finally {
      setPublishing(false);
    }
  };

  const onNewVersion = async () => {
    setVersioning(true);
    try {
      await api.post(`/papers/${id}/versions`, {
        pdfUrl: newVersionPdf || undefined,
        changelog: changelog || undefined,
      }, { auth: true });
      notify('New version created', 'success');
      setChangelog('');
      setNewVersionPdf('');
      load();
    } catch (e: any) {
      notify(e.message || 'Version creation failed', 'error');
    } finally {
      setVersioning(false);
    }
  };

  const onArchive = async () => {
    if (!confirm('Archive this paper? It will be removed from public listings.')) return;
    setArchiving(true);
    try {
      await api.post(`/papers/${id}/archive`, undefined, { auth: true });
      notify('Paper archived', 'success');
      load();
    } catch (e: any) {
      notify(e.message || 'Archive failed', 'error');
    } finally {
      setArchiving(false);
    }
  };

  if (authLoading || loading)
    return (
      <PageShell>
        <Spinner />
      </PageShell>
    );
  if (notFound || !paper)
    return (
      <PageShell>
        <EmptyState
          title="Paper not found"
          description="You may not have access to this paper, or it does not exist."
          action={
            <Link href="/workspace" className={styles.backLink}>
              <ArrowLeft size={16} /> Back to workspace
            </Link>
          }
        />
      </PageShell>
    );

  return (
    <PageShell maxWidth="wide">
      <Link href="/workspace" className={styles.back}>
        <ArrowLeft size={16} /> <span>Back to workspace</span>
      </Link>

      <div className={styles.layout}>
        <form className={styles.main} onSubmit={onSave}>
          <div className={styles.head}>
            <div className={styles.headStatus}>
              <StatusBadge status={paper.status} />
              {paper.isFeatured && <span className={styles.featured}>Featured</span>}
              <span className={styles.version}>Version {paper.version}</span>
            </div>
            <h1 className={styles.title}>{paper.title}</h1>
          </div>

          {readOnly && (
            <div className={styles.readOnlyBanner}>
              <Lock size={15} />
              <span>
                {isPublished
                  ? 'Published paper. Edit fields by creating a new version.'
                  : 'Archived paper is read only.'}
              </span>
            </div>
          )}

          <label className={styles.field}>
            <span className={styles.label}>Title</span>
            <input
              required
              minLength={8}
              value={title}
              disabled={readOnly}
              onChange={(e) => setTitle(e.target.value)}
              className={styles.input}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Abstract</span>
            <textarea
              required
              value={abstract}
              disabled={readOnly}
              onChange={(e) => setAbstract(e.target.value)}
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
                    disabled={readOnly}
                    onChange={(e) => setAuthor(i, e.target.value)}
                    placeholder={`Author ${i + 1}`}
                    className={styles.input}
                  />
                  {!readOnly && authors.length > 1 && (
                    <button type="button" className={styles.removeBtn} onClick={() => removeAuthor(i)}>
                      <X size={16} />
                    </button>
                  )}
                </div>
              ))}
              {!readOnly && (
                <button type="button" className={styles.addBtn} onClick={addAuthor}>
                  <Plus size={15} /> Add author
                </button>
              )}
            </div>
          </div>

          <div className={styles.field}>
            <span className={styles.label}>Keywords</span>
            {keywords.length > 0 && (
              <div className={styles.keywords}>
                {keywords.map((k) => (
                  <span key={k} className={styles.keyword}>
                    {k}
                    {!readOnly && (
                      <button type="button" onClick={() => removeKeyword(k)} className={styles.keywordRemove}>
                        <X size={12} />
                      </button>
                    )}
                  </span>
                ))}
              </div>
            )}
            {!readOnly && (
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
            )}
          </div>

          <div className={styles.grid2}>
            <label className={styles.field}>
              <span className={styles.label}>Field of study</span>
              <select value={field} disabled={readOnly} onChange={(e) => setField(e.target.value)} className={styles.select}>
                <option value="">Select a field</option>
                {FIELDS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Language</span>
              <input value={language} disabled={readOnly} onChange={(e) => setLanguage(e.target.value)} className={styles.input} />
            </label>
          </div>

          <label className={styles.field}>
            <span className={styles.label}>DOI</span>
            <input
              value={doi}
              disabled={readOnly}
              onChange={(e) => setDoi(e.target.value)}
              placeholder="Auto generated on publish if left blank"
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
              readOnly={readOnly}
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
              readOnly={readOnly}
            />
          </div>

          {!readOnly && (
            <div className={styles.actions}>
              <button type="submit" className={styles.primaryBtn} disabled={saving}>
                {saving ? <Loader2 size={18} className={styles.spin} /> : <Save size={16} />}
                <span>{saving ? 'Saving' : 'Save changes'}</span>
              </button>
            </div>
          )}
        </form>

        <aside className={styles.aside}>
          <div className={`${styles.card} ${styles.workflowCard}`}>
            <h2 className={styles.cardTitle}>Publishing workflow</h2>
            <div className={styles.steps}>
              <Step n={1} label="Create draft" active={paper.status === 'draft'} done={paper.status !== 'draft'} />
              <Step n={2} label="Submit for self review" active={paper.status === 'submitted'} done={['selfApproved', 'published'].includes(paper.status)} />
              <Step n={3} label="Self approve" active={paper.status === 'selfApproved'} done={paper.status === 'published'} />
              <Step n={4} label="Publish" active={paper.status === 'published'} done={paper.status === 'published'} last />
            </div>

            <div className={styles.workflowActions}>
              {paper.status === 'draft' && (
                <button className={styles.primaryBtn} onClick={onSubmit} disabled={submitting}>
                  {submitting ? <Loader2 size={16} className={styles.spin} /> : <Send size={16} />}
                  <span>Submit for self review</span>
                </button>
              )}

              {paper.status === 'submitted' && (
                <>
                  <label className={styles.field}>
                    <span className={styles.label}>Self approval statement</span>
                    <textarea
                      value={attestation}
                      onChange={(e) => setAttestation(e.target.value)}
                      className={styles.textarea}
                      rows={5}
                    />
                  </label>
                  <button className={styles.primaryBtn} onClick={onAttest} disabled={attesting}>
                    {attesting ? <Loader2 size={16} className={styles.spin} /> : <ShieldCheck size={16} />}
                    <span>Self approve and sign</span>
                  </button>
                </>
              )}

              {paper.status === 'selfApproved' && (
                <>
                  <div className={styles.note}>
                    <CheckCircle2 size={16} />
                    <span>Self approved. Ready to publish on your authority.</span>
                  </div>
                  <button className={styles.primaryBtn} onClick={onPublish} disabled={publishing}>
                    {publishing ? <Loader2 size={16} className={styles.spin} /> : <Send size={16} />}
                    <span>Publish now</span>
                  </button>
                </>
              )}

              {paper.status === 'published' && (
                <Link href={`/papers/${paper.id}`} className={styles.secondaryBtn} target="_blank">
                  <ExternalLink size={16} /> <span>View public page</span>
                </Link>
              )}

              {paper.status === 'published' && (
                <button className={styles.ghostBtn} onClick={onArchive} disabled={archiving}>
                  {archiving ? <Loader2 size={16} className={styles.spin} /> : <Archive size={16} />}
                  <span>Archive</span>
                </button>
              )}
            </div>
          </div>

          {paper.status === 'published' && (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>
                <Layers size={16} /> New version
              </h2>
              <p className={styles.cardHint}>
                Publish a revised version. The paper returns to self approved for a fresh attestation.
              </p>
              <UploadBox
                accept="application/pdf"
                onFile={uploadNewPdf}
                uploading={uploadingNewPdf}
                url={newVersionPdf}
                label="Upload revised PDF"
                hint="Optional new PDF"
                readOnly={false}
              />
              <label className={styles.field}>
                <span className={styles.label}>Changelog</span>
                <textarea
                  value={changelog}
                  onChange={(e) => setChangelog(e.target.value)}
                  className={styles.textarea}
                  rows={3}
                  placeholder="What changed in this version"
                />
              </label>
              <button className={styles.primaryBtn} onClick={onNewVersion} disabled={versioning}>
                {versioning ? <Loader2 size={16} className={styles.spin} /> : <Plus size={16} />}
                <span>Create version {paper.version + 1}</span>
              </button>
            </div>
          )}

          {paper.attestations.length > 0 && (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>
                <ShieldCheck size={16} /> Attestations
              </h2>
              <div className={styles.attestList}>
                {paper.attestations.map((a) => (
                  <div key={a.id} className={styles.attestItem}>
                    <p className={styles.attestText}>{a.statement}</p>
                    <div className={styles.attestMeta}>
                      <span>{a.user?.fullName || 'Author'}</span>
                      <span>{formatDate(a.signedAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {paper.versions.length > 0 && (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>
                <Layers size={16} /> Versions
              </h2>
              <div className={styles.versionList}>
                {paper.versions.map((v) => (
                  <div key={v.id} className={styles.versionItem}>
                    <span className={styles.versionTag}>v{v.version}</span>
                    <div>
                      <div className={styles.versionDate}>{formatDate(v.createdAt)}</div>
                      {v.changelog && <div className={styles.versionChangelog}>{v.changelog}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </PageShell>
  );
}

function Step({
  n,
  label,
  active,
  done,
  last,
}: {
  n: number;
  label: string;
  active: boolean;
  done: boolean;
  last?: boolean;
}) {
  return (
    <div className={styles.step}>
      <div className={styles.stepLeft}>
        <div className={`${styles.stepDot} ${done ? styles.stepDone : ''} ${active ? styles.stepActive : ''}`}>
          {done ? <CheckCircle2 size={14} /> : n}
        </div>
        {!last && <div className={`${styles.stepLine} ${done ? styles.stepLineDone : ''}`} />}
      </div>
      <div className={`${styles.stepLabel} ${active ? styles.stepLabelActive : ''}`}>{label}</div>
    </div>
  );
}

function UploadBox({
  accept,
  onFile,
  uploading,
  url,
  label,
  hint,
  readOnly,
}: {
  accept: string;
  onFile: (f: File) => void;
  uploading: boolean;
  url: string;
  label: string;
  hint: string;
  readOnly: boolean;
}) {
  if (readOnly && !url) return <p className={styles.muted}>No file.</p>;
  if (readOnly && url) {
    return (
      <div className={styles.uploadDone}>
        <FileText size={15} />
        <a href={assetUrl(url)} target="_blank" rel="noreferrer" className={styles.uploadLink}>
          {url.split('/').pop()}
        </a>
      </div>
    );
  }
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
