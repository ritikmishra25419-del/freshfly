import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ClipboardList, Inbox, MessageSquare, Star } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../store/AuthContext';
import PageLayout from '../components/PageLayout';
import { Button, EmptyState, SkeletonList } from '../components/ui';
import '../styles/applications.css';
import '../styles/applicationspage.css';

type Status = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED';

interface MyApplication {
  id: number;
  status: Status;
  coverLetter: string | null;
  createdAt: string;
  clientRating: number | null;
  clientReview: string | null;
  job: { id: number; title: string; budget: number; skills: string; client: { id: number; name: string } };
  review: { id: number; rating: number; review: string; mentor?: { name: string } } | null;
}

interface JobApplication {
  id: number;
  status: Status;
  coverLetter: string | null;
  createdAt: string;
  clientRating: number | null;
  clientReview: string | null;
  fresher: {
    id: number;
    name: string;
    email: string;
    profile: { tier: number | null; bio: string | null; hourlyRate: number | null } | null;
  };
  review: { id: number } | null;
}

interface PendingReview {
  id: number;
  createdAt: string;
  updatedAt?: string;
  fresher: { id: number; name: string; profile: { tier: number | null } | null };
  job: { id: number; title: string; skills: string };
}

interface MentorReview {
  id: number;
  rating: number;
  review: string;
  createdAt: string;
  fresher?: { id: number; name: string; profile?: { tier: number | null } | null };
  application?: { job?: { id: number; title: string } };
}

const STATUS_LABEL: Record<Status, string> = {
  PENDING: 'Pending',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
  COMPLETED: 'Completed',
};

const AVATAR_COLORS = ['#0F172A', '#0D9488', '#4F46E5', '#0EA5E9', '#7C3AED', '#DB2777'];
const avatarColor = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 997;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const stars = (n: number) => '★'.repeat(n) + '☆'.repeat(5 - n);

function StatusPill({ status }: { status: Status }) {
  return <span className={`ap-status ${status.toLowerCase()}`}>{STATUS_LABEL[status]}</span>;
}

function Avatar({ name }: { name: string }) {
  return (
    <div className="ap-avatar" style={{ background: avatarColor(name) }}>
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

function Stepper({ status }: { status: Status }) {
  if (status === 'REJECTED') {
    return <div className="ap-rejected">This application wasn't selected. Keep applying, every one counts.</div>;
  }
  const reached = status === 'PENDING' ? 1 : status === 'ACCEPTED' ? 2 : 3;
  const steps = ['Applied', 'Accepted', 'Completed'];
  return (
    <div className="ap-stepper" aria-label={`Progress: ${STATUS_LABEL[status]}`}>
      {steps.map((label, i) => (
        <div key={label} className={`ap-step${i < reached ? ' on' : ''}`}>
          <span className="ap-dot">{i < reached && <Check size={11} strokeWidth={3} aria-hidden="true" />}</span>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- Fresher */

function FresherView() {
  const navigate = useNavigate();
  const [apps, setApps] = useState<MyApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | Status>('ALL');
  const [openLetter, setOpenLetter] = useState<number | null>(null);

  useEffect(() => {
    api.get('/applications/my')
      .then(res => setApps((res.data as { applications: MyApplication[] }).applications))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const count = (s: Status) => apps.filter(a => a.status === s).length;
  const visible = filter === 'ALL' ? apps : apps.filter(a => a.status === filter);

  const pills: { value: 'ALL' | Status; label: string; n: number }[] = [
    { value: 'ALL', label: 'All', n: apps.length },
    { value: 'PENDING', label: 'Pending', n: count('PENDING') },
    { value: 'ACCEPTED', label: 'Accepted', n: count('ACCEPTED') },
    { value: 'COMPLETED', label: 'Completed', n: count('COMPLETED') },
    { value: 'REJECTED', label: 'Rejected', n: count('REJECTED') },
  ];

  if (loading) return <SkeletonList count={3} />;

  if (apps.length === 0) {
    return (
      <EmptyState
        icon={<ClipboardList size={28} />}
        title="No applications yet"
        description="Browse jobs at your tier and apply to get started."
        action={<Button icon={<ArrowRight size={16} />} onClick={() => navigate('/jobs')}>Browse jobs</Button>}
      />
    );
  }

  return (
    <>
      <div className="ap-pills" role="group" aria-label="Filter by status">
        {pills.map(p => (
          <button
            key={p.value}
            type="button"
            className={`ap-pill${filter === p.value ? ' active' : ''}`}
            aria-pressed={filter === p.value}
            onClick={() => setFilter(p.value)}
          >
            {p.label} <span className="ap-pill-count">{p.n}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<ClipboardList size={28} />}
          title={`No ${STATUS_LABEL[filter as Status].toLowerCase()} applications`}
          description="Applications with this status will show up here."
        />
      ) : (
        <div className="ap-list">
          {visible.map(app => (
            <article key={app.id} className="ap-card">
              <div className="ap-head">
                <Avatar name={app.job.client.name} />
                <div className="ap-head-main">
                  <div className="ap-name">{app.job.title}</div>
                  <div className="ap-sub">by {app.job.client.name}</div>
                </div>
                <StatusPill status={app.status} />
              </div>

              <Stepper status={app.status} />

              <div className="ap-meta">
                <span className="ap-budget">₹{app.job.budget.toLocaleString('en-IN')}</span>
                {app.job.skills.split(',').slice(0, 4).map((s, i) => (
                  <span key={`${s}-${i}`} className="ap-chip">{s.trim()}</span>
                ))}
              </div>

              {app.coverLetter && (
                <>
                  <button
                    type="button"
                    className="ap-letter-toggle"
                    onClick={() => setOpenLetter(openLetter === app.id ? null : app.id)}
                  >
                    {openLetter === app.id ? 'Hide cover letter' : 'Show your cover letter'}
                  </button>
                  {openLetter === app.id && <div className="ap-letter">{app.coverLetter}</div>}
                </>
              )}

              {app.review && (
                <div className="ap-note">
                  <div className="ap-note-top">
                    <span>Mentor review</span>
                    <span className="ap-note-stars">{stars(app.review.rating)}</span>
                  </div>
                  <div className="ap-note-text">{app.review.review}</div>
                  {app.review.mentor && <div className="ap-note-by">by {app.review.mentor.name}</div>}
                </div>
              )}

              {app.clientRating && (
                <div className="ap-note">
                  <div className="ap-note-top">
                    <span>Client rating</span>
                    <span className="ap-note-stars">{stars(app.clientRating)}</span>
                  </div>
                  {app.clientReview && <div className="ap-note-text">{app.clientReview}</div>}
                </div>
              )}

              <div className="ap-foot">
                <span className="ap-date">Applied {fmtDate(app.createdAt)}</span>
                {(app.status === 'ACCEPTED' || app.status === 'COMPLETED') && (
                  <div className="ap-actions">
                    <button type="button" className="ap-btn primary" onClick={() => navigate('/messages')}>
                      <MessageSquare size={14} aria-hidden="true" /> Message client
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

/* ----------------------------------------------------------------- Client */

function ClientView() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<{ id: number; title: string }[]>([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [apps, setApps] = useState<JobApplication[]>([]);
  const [appsLoading, setAppsLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [openLetter, setOpenLetter] = useState<number | null>(null);
  const [message, setMessage] = useState('');

  const [ratingFor, setRatingFor] = useState<JobApplication | null>(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingText, setRatingText] = useState('');
  const [savingRating, setSavingRating] = useState(false);
  const [ratingError, setRatingError] = useState('');

  const flash = (text: string) => {
    setMessage(text);
    setTimeout(() => setMessage(''), 3500);
  };

  const loadApps = useCallback((jobId: number) => {
    setSelectedId(jobId);
    setAppsLoading(true);
    api.get(`/applications/job/${jobId}`)
      .then(res => setApps((res.data as { applications: JobApplication[] }).applications))
      .catch(console.error)
      .finally(() => setAppsLoading(false));
  }, []);

  useEffect(() => {
    api.get('/jobs/my')
      .then(res => {
        const list = (res.data as { jobs: { id: number; title: string }[] }).jobs;
        setJobs(list);
        if (list.length > 0) loadApps(list[0].id);
      })
      .catch(console.error)
      .finally(() => setJobsLoading(false));
  }, [loadApps]);

  const updateStatus = async (app: JobApplication, status: Status) => {
    setUpdatingId(app.id);
    try {
      await api.put(`/applications/${app.id}/status`, { status });
      setApps(prev => prev.map(a => (a.id === app.id ? { ...a, status } : a)));
      if (status === 'COMPLETED') {
        setRatingFor({ ...app, status });
        setRatingValue(5);
        setRatingText('');
        setRatingError('');
      } else {
        flash(status === 'ACCEPTED' ? 'Applicant accepted. A chat is now open.' : 'Application rejected.');
      }
    } catch (err: any) {
      flash(err.response?.data?.message || 'Could not update the application.');
    } finally {
      setUpdatingId(null);
    }
  };

  const submitRating = async () => {
    if (!ratingFor) return;
    setSavingRating(true);
    setRatingError('');
    try {
      await api.post(`/applications/${ratingFor.id}/rate`, {
        clientRating: ratingValue,
        clientReview: ratingText,
      });
      setApps(prev =>
        prev.map(a =>
          a.id === ratingFor.id ? { ...a, clientRating: ratingValue, clientReview: ratingText || null } : a
        )
      );
      setRatingFor(null);
      flash('Thanks! Your rating was saved.');
    } catch (err: any) {
      setRatingError(err.response?.data?.message || 'Could not save your rating.');
    } finally {
      setSavingRating(false);
    }
  };

  if (jobsLoading) return <SkeletonList count={3} />;

  if (jobs.length === 0) {
    return (
      <EmptyState
        icon={<ClipboardList size={28} />}
        title="No jobs posted yet"
        description="Post a job to start receiving applications."
        action={
          <Button icon={<ArrowRight size={16} />} onClick={() => navigate('/jobs', { state: { openPost: true } })}>
            Post a job
          </Button>
        }
      />
    );
  }

  return (
    <>
      <div className="ap-pills" role="group" aria-label="Choose a job">
        {jobs.map(job => (
          <button
            key={job.id}
            type="button"
            className={`ap-pill${selectedId === job.id ? ' active' : ''}`}
            aria-pressed={selectedId === job.id}
            onClick={() => loadApps(job.id)}
          >
            {job.title}
          </button>
        ))}
      </div>

      {message && <div className="ap-banner" role="status">{message}</div>}

      {appsLoading ? (
        <SkeletonList count={2} />
      ) : apps.length === 0 ? (
        <EmptyState
          icon={<Inbox size={28} />}
          title="No applicants yet"
          description="Freshers at the right tier will appear here when they apply."
        />
      ) : (
        <div className="ap-list">
          {apps.map(app => {
            const tier = app.fresher.profile?.tier || 1;
            const busy = updatingId === app.id;
            return (
              <article key={app.id} className="ap-card">
                <div className="ap-head">
                  <Avatar name={app.fresher.name} />
                  <div className="ap-head-main">
                    <div className="ap-name">
                      <Link to={`/passport/${app.fresher.id}`}>{app.fresher.name}</Link>
                      <span className={`ap-tier t${tier}`}>Tier {tier}</span>
                    </div>
                    <div className="ap-sub">
                      {app.fresher.profile?.hourlyRate ? `$${app.fresher.profile.hourlyRate}/hr · ` : ''}
                      Applied {fmtDate(app.createdAt)}
                    </div>
                  </div>
                  <StatusPill status={app.status} />
                </div>

                {app.fresher.profile?.bio && <div className="ap-bio">{app.fresher.profile.bio}</div>}

                {app.coverLetter && (
                  <>
                    <button
                      type="button"
                      className="ap-letter-toggle"
                      onClick={() => setOpenLetter(openLetter === app.id ? null : app.id)}
                    >
                      {openLetter === app.id ? 'Hide cover letter' : 'Read cover letter'}
                    </button>
                    {openLetter === app.id && <div className="ap-letter">{app.coverLetter}</div>}
                  </>
                )}

                {app.clientRating && (
                  <div className="ap-note">
                    <div className="ap-note-top">
                      <span>Your rating</span>
                      <span className="ap-note-stars">{stars(app.clientRating)}</span>
                    </div>
                    {app.clientReview && <div className="ap-note-text">{app.clientReview}</div>}
                  </div>
                )}

                <div className="ap-foot">
                  <span className="ap-date">
                    {app.status === 'COMPLETED'
                      ? app.review ? 'Mentor review submitted' : 'Awaiting mentor review'
                      : app.status === 'ACCEPTED' ? 'In progress' : ''}
                  </span>
                  <div className="ap-actions">
                    {app.status === 'PENDING' && (
                      <>
                        <button type="button" className="ap-btn danger" disabled={busy}
                          onClick={() => updateStatus(app, 'REJECTED')}>
                          Reject
                        </button>
                        <button type="button" className="ap-btn primary" disabled={busy}
                          onClick={() => updateStatus(app, 'ACCEPTED')}>
                          Accept
                        </button>
                      </>
                    )}
                    {app.status === 'ACCEPTED' && (
                      <>
                        <button type="button" className="ap-btn" onClick={() => navigate('/messages')}>
                          <MessageSquare size={14} aria-hidden="true" /> Message
                        </button>
                        <button type="button" className="ap-btn primary" disabled={busy}
                          onClick={() => updateStatus(app, 'COMPLETED')}>
                          Mark as completed
                        </button>
                      </>
                    )}
                    {app.status === 'COMPLETED' && !app.clientRating && (
                      <button
                        type="button"
                        className="ap-btn primary"
                        onClick={() => {
                          setRatingFor(app);
                          setRatingValue(5);
                          setRatingText('');
                          setRatingError('');
                        }}
                      >
                        <Star size={14} aria-hidden="true" /> Rate this fresher
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {ratingFor && (
        <div className="apps-modal-overlay" onClick={() => setRatingFor(null)}>
          <div className="apps-modal" onClick={e => e.stopPropagation()}>
            <button className="apps-modal-close" onClick={() => setRatingFor(null)} aria-label="Close">✕</button>
            <h2 className="apps-modal-title">Rate {ratingFor.fresher.name}</h2>
            <p className="apps-modal-sub">How was the quality of the work delivered?</p>
            <div className="apps-form">
              <div className="apps-form-group">
                <label>Rating</label>
                <div className="mentor-stars">
                  {[1, 2, 3, 4, 5].map(s => (
                    <span
                      key={s}
                      className={`mentor-star ${s <= ratingValue ? 'active' : ''}`}
                      onClick={() => setRatingValue(s)}
                    >★</span>
                  ))}
                  <span className="mentor-star-label">{ratingValue}/5</span>
                </div>
              </div>
              <div className="apps-form-group">
                <label>Review (optional)</label>
                <textarea
                  rows={3}
                  placeholder="Quality, communication, delivery..."
                  value={ratingText}
                  onChange={e => setRatingText(e.target.value)}
                />
              </div>
              {ratingError && <div className="apps-form-error">{ratingError}</div>}
              <button className="apps-form-submit" onClick={submitRating} disabled={savingRating}>
                {savingRating ? 'Saving...' : 'Submit rating →'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ----------------------------------------------------------------- Mentor */

function MentorView() {
  const [queue, setQueue] = useState<PendingReview[]>([]);
  const [done, setDone] = useState<MentorReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'pending' | 'completed'>('pending');
  const [reviewing, setReviewing] = useState<PendingReview | null>(null);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(() => {
    Promise.all([api.get('/reviews/pending'), api.get('/reviews/my')])
      .then(([p, m]) => {
        setQueue((p.data as { applications: PendingReview[] }).applications);
        setDone((m.data as { reviews: MentorReview[] }).reviews);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const submit = async () => {
    if (!reviewing) return;
    setSubmitting(true);
    setError('');
    try {
      await api.post('/reviews', { applicationId: reviewing.id, rating, review: text });
      setReviewing(null);
      setText('');
      setRating(5);
      setMessage('Review submitted. The fresher has been notified.');
      setTimeout(() => setMessage(''), 3500);
      load();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <SkeletonList count={3} />;

  return (
    <>
      <div className="ap-pills" role="group" aria-label="Review tabs">
        <button type="button" className={`ap-pill${tab === 'pending' ? ' active' : ''}`}
          aria-pressed={tab === 'pending'} onClick={() => setTab('pending')}>
          Pending <span className="ap-pill-count">{queue.length}</span>
        </button>
        <button type="button" className={`ap-pill${tab === 'completed' ? ' active' : ''}`}
          aria-pressed={tab === 'completed'} onClick={() => setTab('completed')}>
          Completed <span className="ap-pill-count">{done.length}</span>
        </button>
      </div>

      {message && <div className="ap-banner" role="status">{message}</div>}

      {tab === 'pending' && (
        queue.length === 0 ? (
          <EmptyState icon={<Star size={28} />} title="All caught up"
            description="Completed jobs that need a review will appear here." />
        ) : (
          <div className="ap-list">
            {queue.map(app => (
              <article key={app.id} className="ap-card">
                <div className="ap-head">
                  <Avatar name={app.fresher?.name || '?'} />
                  <div className="ap-head-main">
                    <div className="ap-name">
                      {app.fresher?.name || 'Unknown'}
                      <span className={`ap-tier t${app.fresher?.profile?.tier || 1}`}>
                        Tier {app.fresher?.profile?.tier || 1}
                      </span>
                    </div>
                    <div className="ap-sub">{app.job?.title || 'Project'}</div>
                  </div>
                  <span className="ap-status pending">Needs review</span>
                </div>
                {app.job?.skills && (
                  <div className="ap-meta">
                    {app.job.skills.split(',').slice(0, 4).map((s, i) => (
                      <span key={`${s}-${i}`} className="ap-chip">{s.trim()}</span>
                    ))}
                  </div>
                )}
                <div className="ap-foot">
                  <span className="ap-date">Completed {fmtDate(app.updatedAt ?? app.createdAt)}</span>
                  <div className="ap-actions">
                    <button type="button" className="ap-btn primary"
                      onClick={() => { setReviewing(app); setError(''); }}>
                      <Star size={14} aria-hidden="true" /> Write review
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )
      )}

      {tab === 'completed' && (
        done.length === 0 ? (
          <EmptyState icon={<Star size={28} />} title="No reviews yet"
            description="Reviews you submit will appear here." />
        ) : (
          <div className="ap-list">
            {done.map(r => (
              <article key={r.id} className="ap-card">
                <div className="ap-head">
                  <Avatar name={r.fresher?.name || '?'} />
                  <div className="ap-head-main">
                    <div className="ap-name">{r.fresher?.name || 'Unknown'}</div>
                    <div className="ap-sub">{r.application?.job?.title || 'Project'}</div>
                  </div>
                  <span className="ap-note-stars">{stars(r.rating)}</span>
                </div>
                <div className="ap-note">
                  <div className="ap-note-top"><span>Your review</span></div>
                  <div className="ap-note-text">{r.review}</div>
                </div>
                <div className="ap-foot">
                  <span className="ap-date">Reviewed {fmtDate(r.createdAt)}</span>
                </div>
              </article>
            ))}
          </div>
        )
      )}

      {reviewing && (
        <div className="apps-modal-overlay" onClick={() => setReviewing(null)}>
          <div className="apps-modal" onClick={e => e.stopPropagation()}>
            <button className="apps-modal-close" onClick={() => setReviewing(null)} aria-label="Close">✕</button>
            <h2 className="apps-modal-title">Review {reviewing.fresher?.name}</h2>
            <p className="apps-modal-sub">Your review appears on their Career Passport.</p>
            <div className="apps-form">
              <div className="apps-form-group">
                <label>Rating</label>
                <div className="mentor-stars">
                  {[1, 2, 3, 4, 5].map(s => (
                    <span key={s} className={`mentor-star ${s <= rating ? 'active' : ''}`}
                      onClick={() => setRating(s)}>★</span>
                  ))}
                  <span className="mentor-star-label">{rating}/5</span>
                </div>
              </div>
              <div className="apps-form-group">
                <label>Review</label>
                <textarea
                  rows={4}
                  placeholder="Work quality, communication, professionalism..."
                  value={text}
                  onChange={e => setText(e.target.value)}
                />
              </div>
              {error && <div className="apps-form-error">{error}</div>}
              <button className="apps-form-submit" onClick={submit} disabled={submitting || !text.trim()}>
                {submitting ? 'Submitting...' : 'Submit review →'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------- Page */

export default function Applications() {
  const { user } = useAuth();
  const role = user?.role as string | undefined;

  const subtitle =
    role === 'FRESHER' ? 'Track every job you have applied to'
    : role === 'MENTOR' ? 'Review completed work and vouch for freshers'
    : 'Review applicants for your job listings';

  return (
    <PageLayout>
      <div className="ap-page">
        <h1 className="ap-title">Applications</h1>
        <p className="ap-subtitle">{subtitle}</p>

        {role === 'FRESHER' && <FresherView />}
        {role === 'CLIENT' && <ClientView />}
        {role === 'MENTOR' && <MentorView />}
      </div>
    </PageLayout>
  );
}