import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, Clock, ExternalLink, Trophy } from 'lucide-react';
import PageLayout from '../components/PageLayout';
import { Button } from '../components/ui';
import { roadmapTracks, ROADMAP_TOTAL } from '../data/roadmapData';
import '../styles/pagekit.css';
import '../styles/roadmappage.css';

// Same key as before, so existing progress and the dashboard's Learning Goals card keep working
const STORAGE_KEY = 'roadmap_completed';

const readDone = (): string[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
};

export default function Roadmap() {
  const navigate = useNavigate();
  const [done, setDone] = useState<string[]>(readDone);
  const [trackId, setTrackId] = useState(roadmapTracks[0].id);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(done)); } catch { /* ignore */ }
  }, [done]);

  const toggle = (id: string) =>
    setDone(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));

  const track = roadmapTracks.find(t => t.id === trackId) ?? roadmapTracks[0];
  const validIds = new Set(roadmapTracks.flatMap(t => t.steps.map(s => s.id)));
  const doneCount = done.filter(id => validIds.has(id)).length;
  const pct = Math.round((doneCount / ROADMAP_TOTAL) * 100);
  const trackDone = track.steps.filter(s => done.includes(s.id)).length;
  const nextId = track.steps.find(s => !done.includes(s.id))?.id;

  return (
    <PageLayout>
      <div className="pk-page">
        <div className="pk-header">
          <div>
            <h1 className="pk-title">Learning roadmap</h1>
            <p className="pk-subtitle">Your path from first lesson to first client, one step at a time.</p>
          </div>
        </div>

        <div className="pk-card pk-summary">
          <div className="pk-summary-main">
            <div className="pk-summary-title">{doneCount} of {ROADMAP_TOTAL} steps done</div>
            <div className="pk-summary-sub">Progress is saved in this browser.</div>
            <div className="pk-bar"><div className="pk-bar-fill" style={{ width: `${pct}%` }} /></div>
          </div>
          <div className="pk-summary-num">{pct}%</div>
        </div>

        <div className="pk-pills" role="group" aria-label="Choose a track">
          {roadmapTracks.map(t => {
            const n = t.steps.filter(s => done.includes(s.id)).length;
            return (
              <button
                key={t.id}
                type="button"
                className={`pk-pill${trackId === t.id ? ' active' : ''}`}
                aria-pressed={trackId === t.id}
                onClick={() => { setTrackId(t.id); setOpenId(null); }}
              >
                {t.title} ({n}/{t.steps.length})
              </button>
            );
          })}
        </div>

        <div className="rm-track-head">
          <div className="rm-track-title">{track.title} track</div>
          <div className="rm-track-count">{trackDone} of {track.steps.length} done</div>
        </div>

        <ol className="rm-list">
          {track.steps.map(step => {
            const isDone = done.includes(step.id);
            const isNext = step.id === nextId;
            const isOpen = openId === step.id;
            return (
              <li key={step.id} className={`rm-step${isDone ? ' done' : ''}${isNext ? ' next' : ''}`}>
                <button
                  type="button"
                  className="rm-check"
                  aria-pressed={isDone}
                  aria-label={isDone ? `Mark ${step.title} as not done` : `Mark ${step.title} as done`}
                  onClick={() => toggle(step.id)}
                >
                  {isDone && <Check size={16} strokeWidth={3} aria-hidden="true" />}
                </button>

                <div className="rm-step-main">
                  <button
                    type="button"
                    className="rm-step-head"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : step.id)}
                  >
                    <span className="rm-step-title">
                      {step.title}
                      {isNext && <span className="rm-next-tag">Up next</span>}
                    </span>
                    <span className="rm-duration"><Clock size={12} aria-hidden="true" /> {step.duration}</span>
                    <span className={`rm-level ${step.level}`}>{step.level}</span>
                    <ChevronDown className="rm-chev" size={18} aria-hidden="true" />
                  </button>

                  {isOpen && (
                    <div className="rm-detail">
                      <p className="rm-desc">{step.desc}</p>
                      <div>
                        <div className="rm-res-label">Resources</div>
                        <div className="rm-res">
                          {step.resources.map(r =>
                            r.url.startsWith('/') ? (
                              <Link key={r.label} to={r.url}>{r.label} <ArrowRight size={13} aria-hidden="true" /></Link>
                            ) : (
                              <a key={r.label} href={r.url} target="_blank" rel="noreferrer">
                                {r.label} <ExternalLink size={13} aria-hidden="true" />
                              </a>
                            )
                          )}
                        </div>
                      </div>
                      <div>
                        <Button size="sm" variant={isDone ? 'secondary' : 'primary'} onClick={() => toggle(step.id)}>
                          {isDone ? 'Mark as not done' : 'Mark as done'}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        {doneCount === ROADMAP_TOTAL && (
          <div className="pk-card rm-done-card">
            <div>
              <div className="rm-done-title">
                <Trophy size={18} style={{ verticalAlign: '-3px', marginRight: 6 }} aria-hidden="true" />
                You finished the whole roadmap
              </div>
              <div className="rm-done-sub">Time to put it to work. Find a job at your tier.</div>
            </div>
            <Button icon={<ArrowRight size={16} />} onClick={() => navigate('/jobs')}>Browse jobs</Button>
          </div>
        )}
      </div>
    </PageLayout>
  );
}