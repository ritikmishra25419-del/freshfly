import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight, BadgeCheck, Check, ChevronDown, IndianRupee, MapPin, Plus, Search, SearchX, SlidersHorizontal,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../store/AuthContext';
import PageLayout from '../components/PageLayout';
import JobsHero from '../components/JobsHero';
import JobThumb from '../components/JobThumb';
import { useLocation } from 'react-router-dom';
import { Button, EmptyState, SkeletonList } from '../components/ui';
import '../styles/jobs.css';
import '../styles/jobsboard.css';


interface Job {
  id: number;
  title: string;
  description: string;
  budget: number;
  tierRequired: number;
  skills: string;
  isRemote: boolean;
  status: string;
  category: string;
  duration: string | null;
  createdAt: string;
  client: { id: number; name: string; emailVerified?: boolean };
}

interface PostJobForm {
  title: string;
  description: string;
  budget: string;
  tierRequired: string;
  skills: string;
  isRemote: boolean;
  category: string;
  duration: string;
}

interface Filters {
  minBudget: string;
  maxBudget: string;
  remoteOnly: boolean;
}

const categories = [
  { value: 'ALL', label: 'All Jobs' },
  { value: 'WEB_DEV', label: 'Web Dev' },
  { value: 'APP_DEV', label: 'App Dev' },
  { value: 'UI_UX', label: 'UI/UX' },
  { value: 'GRAPHIC_DESIGN', label: 'Design' },
  { value: 'DATA_SCIENCE', label: 'Data' },
  { value: 'VIDEO_EDITING', label: 'Video' },
  { value: 'WRITING', label: 'Writing' },
  { value: 'MARKETING', label: 'Marketing' },
  { value: 'TRANSLATION', label: 'Translation' },
  { value: 'OTHER', label: 'Other' },
];

const durations = ['Less than 1 week', '1 week', '2 weeks', '1 month', '2+ months'];

const emptyForm: PostJobForm = {
  title: '', description: '', budget: '', tierRequired: '1',
  skills: '', isRemote: true, category: 'WEB_DEV', duration: '1 week',
};

const emptyFilters: Filters = { minBudget: '', maxBudget: '', remoteOnly: false };

const AVATAR_COLORS = ['#0F172A', '#0D9488', '#4F46E5', '#0EA5E9', '#7C3AED', '#DB2777'];

const avatarColor = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % 997;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

const timeAgo = (date: string) => {
  const mins = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} minute${mins === 1 ? '' : 's'} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  const weeks = Math.floor(days / 7);
  return `${weeks} week${weeks === 1 ? '' : 's'} ago`;
};

export default function Jobs() {
  const { user } = useAuth();
  const role = user?.role as string | undefined;
  const isClient = role === 'CLIENT';
  const isFresher = role === 'FRESHER';

  const panelRef = useRef<HTMLElement>(null);
  const location = useLocation();
const pendingApplyId = (location.state as { applyJobId?: number } | null)?.applyJobId;
const wantsPost = (location.state as { openPost?: boolean } | null)?.openPost;
const handledApply = useRef(false);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [tier, setTier] = useState('ALL');
  const [sort, setSort] = useState('recent');
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [draft, setDraft] = useState<Filters>(emptyFilters);
  const [showFilters, setShowFilters] = useState(false);

  const [showPostForm, setShowPostForm] = useState(false);
  const [postForm, setPostForm] = useState<PostJobForm>(emptyForm);
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState('');
  const [message, setMessage] = useState('');

  const [applyingJob, setApplyingJob] = useState<Job | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [appliedJobIds, setAppliedJobIds] = useState<number[]>([]);
  const [showHow, setShowHow] = useState(false);

  const flash = (text: string) => {
    setMessage(text);
    setTimeout(() => setMessage(''), 3500);
  };

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (category !== 'ALL') params.append('category', category);
      if (tier !== 'ALL') params.append('tier', tier);
      if (filters.minBudget) params.append('minBudget', filters.minBudget);
      if (filters.maxBudget) params.append('maxBudget', filters.maxBudget);

      const res = await api.get(`/jobs?${params.toString()}`);
      const data = res.data as { jobs: Job[] | Record<string, Job> };
      setJobs(Array.isArray(data.jobs) ? data.jobs : Object.values(data.jobs));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, category, tier, filters.minBudget, filters.maxBudget]);

  useEffect(() => {
    const timer = setTimeout(loadJobs, 300);
    return () => clearTimeout(timer);
  }, [loadJobs]);

  useEffect(() => {
    if (!isFresher) return;
    api.get('/applications/my')
      .then(res => {
        const data = res.data as { applications: { job: { id: number } }[] };
        setAppliedJobIds(data.applications.map(a => a.job.id));
      })
      .catch(console.error);
  }, [isFresher]);
  useEffect(() => {
  if (handledApply.current || !pendingApplyId || jobs.length === 0) return;
  handledApply.current = true;
  const target = jobs.find(j => j.id === pendingApplyId);
  if (target) {
    setApplyingJob(target);
    setApplyError('');
  }
}, [pendingApplyId, jobs]);
useEffect(() => {
  if (wantsPost && isClient) setShowPostForm(true);
}, [wantsPost, isClient]);

  const visibleJobs = useMemo(() => {
    const list = filters.remoteOnly ? jobs.filter(j => j.isRemote) : [...jobs];
    if (sort === 'budget_high') list.sort((a, b) => b.budget - a.budget);
    else if (sort === 'budget_low') list.sort((a, b) => a.budget - b.budget);
    else list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return list;
  }, [jobs, filters.remoteOnly, sort]);

  const activeFilterCount =
    (filters.minBudget ? 1 : 0) + (filters.maxBudget ? 1 : 0) + (filters.remoteOnly ? 1 : 0);
  const hasActiveFilters = !!search || category !== 'ALL' || tier !== 'ALL' || activeFilterCount > 0;

  const clearAll = () => {
    setSearch('');
    setCategory('ALL');
    setTier('ALL');
    setFilters(emptyFilters);
    setDraft(emptyFilters);
  };

  const scrollToList = () => {
    panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostError('');
    setPosting(true);
    try {
      await api.post('/jobs', {
        ...postForm,
        budget: parseFloat(postForm.budget),
        tierRequired: parseInt(postForm.tierRequired),
      });
      setShowPostForm(false);
      setPostForm(emptyForm);
      flash('Job posted successfully! Freshers can now apply.');
      loadJobs();
    } catch (err: any) {
      setPostError(err.response?.data?.message || 'Failed to post job.');
    } finally {
      setPosting(false);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingJob) return;
    setApplyError('');
    setApplying(true);
    try {
      await api.post(`/applications/job/${applyingJob.id}`, { coverLetter });
      setAppliedJobIds(prev => [...prev, applyingJob.id]);
      setApplyingJob(null);
      setCoverLetter('');
      flash('Application submitted! Good luck!');
    } catch (err: any) {
      setApplyError(err.response?.data?.message || 'Failed to apply.');
    } finally {
      setApplying(false);
    }
  };

  return (
    <PageLayout>
      <div className="jb-page">
        <JobsHero
          isClient={isClient}
          onPrimary={() => (isClient ? setShowPostForm(true) : scrollToList())}
          onHowItWorks={() => setShowHow(true)}
        />

        <section className="jb-panel" ref={panelRef}>
          <div className="jb-search-row">
            <div className="jb-search">
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search for projects... (e.g. React, Design, Python)"
                aria-label="Search jobs"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="jb-pop-wrap">
              <button
                type="button"
                className="jb-ctl"
                aria-expanded={showFilters}
                onClick={() => { setDraft(filters); setShowFilters(v => !v); }}
              >
                <SlidersHorizontal size={16} aria-hidden="true" />
                Filters
                {activeFilterCount > 0 && <span className="jb-ctl-count">{activeFilterCount}</span>}
                <ChevronDown size={14} aria-hidden="true" />
              </button>

              {showFilters && (
                <>
                  <div className="jb-pop-backdrop" onClick={() => setShowFilters(false)} />
                  <div className="jb-pop" role="dialog" aria-label="Filters">
                    <div className="jb-pop-title">Filters</div>
                    <div className="jb-pop-label">Budget (₹)</div>
                    <div className="jb-pop-row">
                      <input
                        type="number"
                        min="0"
                        placeholder="Min"
                        aria-label="Minimum budget"
                        value={draft.minBudget}
                        onChange={e => setDraft({ ...draft, minBudget: e.target.value })}
                      />
                      <input
                        type="number"
                        min="0"
                        placeholder="Max"
                        aria-label="Maximum budget"
                        value={draft.maxBudget}
                        onChange={e => setDraft({ ...draft, maxBudget: e.target.value })}
                      />
                    </div>
                    <label className="jb-pop-check">
                      <input
                        type="checkbox"
                        checked={draft.remoteOnly}
                        onChange={e => setDraft({ ...draft, remoteOnly: e.target.checked })}
                      />
                      Remote only
                    </label>
                    <div className="jb-pop-actions">
                      <button
                        type="button"
                        className="jb-pop-clear"
                        onClick={() => { setFilters(emptyFilters); setDraft(emptyFilters); setShowFilters(false); }}
                      >
                        Clear
                      </button>
                      <button
                        type="button"
                        className="jb-pop-apply"
                        onClick={() => { setFilters(draft); setShowFilters(false); }}
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <label className="jb-ctl jb-sort">
              <span>Sort by:</span>
              <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort jobs">
                <option value="recent">Most Recent</option>
                <option value="budget_high">Budget: High to Low</option>
                <option value="budget_low">Budget: Low to High</option>
              </select>
            </label>
          </div>

          <div className="jb-filter-row">
            <div className="jb-pills" role="group" aria-label="Category">
              {categories.map(c => (
                <button
                  key={c.value}
                  type="button"
                  className={`jb-pill${category === c.value ? ' active' : ''}`}
                  aria-pressed={category === c.value}
                  onClick={() => setCategory(c.value)}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="jb-pills" role="group" aria-label="Tier">
              {['ALL', '1', '2', '3'].map(t => (
                <button
                  key={t}
                  type="button"
                  className={`jb-pill${tier === t ? ' active' : ''}`}
                  aria-pressed={tier === t}
                  onClick={() => setTier(t)}
                >
                  {t === 'ALL' ? 'All Tiers' : `Tier ${t}`}
                </button>
              ))}
            </div>
          </div>

          {message && <div className="jb-banner" role="status">{message}</div>}

          {loading ? (
            <SkeletonList count={4} />
          ) : visibleJobs.length === 0 ? (
            <EmptyState
              icon={<SearchX size={28} />}
              title={hasActiveFilters ? 'No jobs match your search' : 'No jobs yet'}
              description={
                hasActiveFilters
                  ? 'Try different keywords or remove some filters.'
                  : isClient
                    ? 'Post your first job to start hiring talented freshers.'
                    : 'Check back soon. New jobs are posted regularly.'
              }
              action={
                hasActiveFilters ? (
                  <Button variant="secondary" onClick={clearAll}>Clear filters</Button>
                ) : isClient ? (
                  <Button icon={<Plus size={16} />} onClick={() => setShowPostForm(true)}>
                    Post your first job
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <div className="jb-count">
                {visibleJobs.length} job{visibleJobs.length === 1 ? '' : 's'} found
              </div>
              <div className="jb-grid">
                {visibleJobs.map(job => (
                  <article key={job.id} className="jb-card">
                    <span className={`jb-tier t${job.tierRequired}`}>Tier {job.tierRequired}</span>
                    <div className="jb-art" aria-hidden="true">
                      <JobThumb category={job.category} />
                    </div>

                    <div className="jb-card-main">
                      <div className="jb-card-head">
                        <div className="jb-avatar" style={{ background: avatarColor(job.client.name) }}>
                          {job.client.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="jb-company">
                            {job.client.name}
                            {job.client.emailVerified && (
                              <BadgeCheck size={16} aria-label="Email verified" />
                            )}
                          </div>
                          <div className="jb-posted">Posted {timeAgo(job.createdAt)}</div>
                        </div>
                      </div>

                      <h3 className="jb-title">{job.title}</h3>
                      <p className="jb-desc">{job.description}</p>

                      <div className="jb-chips">
                        {job.skills.split(',').slice(0, 4).map((s, i) => (
                          <span key={`${s}-${i}`} className="jb-chip">{s.trim()}</span>
                        ))}
                      </div>

                      <div className="jb-meta">
                        <span className="jb-budget">
                          <span className="jb-budget-icon"><IndianRupee size={13} aria-hidden="true" /></span>
                          ₹{job.budget.toLocaleString('en-IN')}
                          {job.duration && <> · {job.duration}</>}
                        </span>
                        <span className="jb-meta-item">
                          <MapPin size={14} aria-hidden="true" />
                          {job.isRemote ? 'Remote' : 'On-site'}
                        </span>
                      </div>
                    </div>

                    <div className="jb-cta">
                      {isFresher ? (
                        appliedJobIds.includes(job.id) ? (
                          <span className="jb-done"><Check size={15} aria-hidden="true" /> Applied</span>
                        ) : (
                          <button
                            type="button"
                            className="jb-apply"
                            onClick={() => { setApplyingJob(job); setApplyError(''); }}
                          >
                            <span className="jb-apply-label">Apply Now</span> <ArrowRight size={15} aria-hidden="true" />
                          </button>
                        )
                      ) : (
                        <span className="jb-note">
                          {isClient && job.client.id === user?.id ? 'Your listing' : 'View only'}
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>

        {showPostForm && (
          <div className="jobs-modal-overlay" onClick={() => setShowPostForm(false)}>
            <div className="jobs-modal" onClick={e => e.stopPropagation()}>
              <button className="jobs-modal-close" onClick={() => setShowPostForm(false)}>✕</button>
              <h2 className="jobs-modal-title">Post a new job</h2>
              <p className="jobs-modal-sub">Fill in the details. Freshers see this based on their tier.</p>
              <form onSubmit={handlePostJob} className="jobs-post-form">
                <div className="jobs-form-group">
                  <label>Job title</label>
                  <input type="text" placeholder="e.g. React Landing Page"
                    value={postForm.title}
                    onChange={e => setPostForm({ ...postForm, title: e.target.value })} required />
                </div>
                <div className="jobs-form-group">
                  <label>Description</label>
                  <textarea rows={3} placeholder="Describe the project in detail..."
                    value={postForm.description}
                    onChange={e => setPostForm({ ...postForm, description: e.target.value })} required />
                </div>
                <div className="jobs-form-row">
                  <div className="jobs-form-group">
                    <label>Category</label>
                    <select value={postForm.category}
                      onChange={e => setPostForm({ ...postForm, category: e.target.value })}>
                      {categories.filter(c => c.value !== 'ALL').map(c => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="jobs-form-group">
                    <label>Tier required</label>
                    <select value={postForm.tierRequired}
                      onChange={e => setPostForm({ ...postForm, tierRequired: e.target.value })}>
                      <option value="1">Tier 1 — Starter</option>
                      <option value="2">Tier 2 — Rising</option>
                      <option value="3">Tier 3 — Pro</option>
                    </select>
                  </div>
                </div>
                <div className="jobs-form-row">
                  <div className="jobs-form-group">
                    <label>Budget (₹), agreed directly</label>
                    <input type="number" placeholder="e.g. 5000"
                      value={postForm.budget}
                      onChange={e => setPostForm({ ...postForm, budget: e.target.value })} required />
                  </div>
                  <div className="jobs-form-group">
                    <label>Estimated duration</label>
                    <select value={postForm.duration}
                      onChange={e => setPostForm({ ...postForm, duration: e.target.value })}>
                      {durations.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
                <div className="jobs-form-hint">
                  FreshFly is a free beta and doesn't process payments. Agree payment terms directly with the fresher.
                </div>
                <div className="jobs-form-group">
                  <label>Skills (comma separated)</label>
                  <input type="text" placeholder="e.g. React, Tailwind, Node.js"
                    value={postForm.skills}
                    onChange={e => setPostForm({ ...postForm, skills: e.target.value })} required />
                </div>
                <div className="jobs-form-check">
                  <input type="checkbox" id="remote" checked={postForm.isRemote}
                    onChange={e => setPostForm({ ...postForm, isRemote: e.target.checked })} />
                  <label htmlFor="remote">Remote job</label>
                </div>
                {postError && <div className="jobs-form-error">{postError}</div>}
                <button type="submit" className="jobs-form-submit" disabled={posting}>
                  {posting ? 'Posting...' : 'Post job →'}
                </button>
              </form>
            </div>
          </div>
        )}

        {applyingJob && (
          <div className="jobs-modal-overlay" onClick={() => setApplyingJob(null)}>
            <div className="jobs-modal" onClick={e => e.stopPropagation()}>
              <button className="jobs-modal-close" onClick={() => setApplyingJob(null)}>✕</button>
              <h2 className="jobs-modal-title">Apply to this job</h2>
              <p className="jobs-modal-sub">
                {applyingJob.title} · ₹{applyingJob.budget.toLocaleString('en-IN')}
              </p>
              <form onSubmit={handleApply} className="jobs-post-form">
                <div className="jobs-form-group">
                  <label>Cover letter</label>
                  <textarea rows={5}
                    placeholder="Tell the client why you're a great fit. Mention relevant skills and similar work you've done..."
                    value={coverLetter}
                    onChange={e => setCoverLetter(e.target.value)} required />
                </div>
                <div className="jobs-form-hint">
                  FreshFly doesn't process payments yet. Confirm payment terms with the client before starting work.
                </div>
                {applyError && <div className="jobs-form-error">{applyError}</div>}
                <button type="submit" className="jobs-form-submit" disabled={applying}>
                  {applying ? 'Submitting...' : 'Submit application →'}
                </button>
              </form>
            </div>
          </div>
        )}

        {showHow && (
          <div className="jobs-modal-overlay" onClick={() => setShowHow(false)}>
            <div className="jobs-modal" onClick={e => e.stopPropagation()}>
              <button className="jobs-modal-close" onClick={() => setShowHow(false)}>✕</button>
              <h2 className="jobs-modal-title">How FreshFly works</h2>
              <ol className="jb-steps">
                <li><span className="jb-step-num">1</span><span><strong>Build your profile.</strong> Add skills, take a short quiz to verify them, and add portfolio projects.</span></li>
                <li><span className="jb-step-num">2</span><span><strong>Apply to jobs at your tier.</strong> You only compete with other beginners.</span></li>
                <li><span className="jb-step-num">3</span><span><strong>Chat and deliver.</strong> When a client accepts you, a chat opens automatically.</span></li>
                <li><span className="jb-step-num">4</span><span><strong>Earn trust.</strong> Get ratings and mentor reviews, unlock badges and climb the tiers.</span></li>
              </ol>
              <div className="jobs-form-hint" style={{ marginTop: 16 }}>
                FreshFly is a free beta and doesn't process payments yet.
              </div>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}