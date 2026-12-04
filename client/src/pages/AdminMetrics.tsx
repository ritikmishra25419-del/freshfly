import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../store/AuthContext';
import PageLayout from '../components/PageLayout';
import '../styles/metrics.css';

interface Step { label: string; count: number }
interface Point { date: string; count: number }

interface Metrics {
  days: number;
  totals: { freshers: number; clients: number; mentors: number };
  fresherFunnel: Step[];
  fresherSignals: Step[];
  clientFunnel: Step[];
  activation: { eligible: number; activated: number; rate: number | null };
  health: {
    totalJobs: number;
    openJobs: number;
    staleJobs: number;
    avgApplicationsPerJob: number | null;
    completionRate: number | null;
    reviewsWaiting: number;
  };
  signups: Point[];
  applications: Point[];
}

const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : 0);

function Funnel({ title, steps }: { title: string; steps: Step[] }) {
  const first = steps[0]?.count || 0;
  return (
    <div className="met-card">
      <div className="met-card-title">{title}</div>
      {steps.map((s, i) => {
        const prev = i > 0 ? steps[i - 1].count : null;
        return (
          <div key={s.label} className="met-funnel-row">
            <div className="met-funnel-top">
              <span className="met-funnel-label">{s.label}</span>
              <span className="met-funnel-num">
                {s.count}
                {first > 0 && <span className="met-funnel-pct"> · {pct(s.count, first)}%</span>}
              </span>
            </div>
            <div className="met-funnel-bar">
              <div className="met-funnel-fill" style={{ width: `${first > 0 ? pct(s.count, first) : 0}%` }} />
            </div>
            {prev !== null && prev > 0 && (
              <div className="met-funnel-step">{pct(s.count, prev)}% of the previous step</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function BarChart({ title, data }: { title: string; data: Point[] }) {
  const max = Math.max(1, ...data.map(d => d.count));
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const fmt = (d: string) =>
    new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });

  return (
    <div className="met-card">
      <div className="met-card-title">
        {title} <span className="met-card-sub">{total} in this period</span>
      </div>
      <div className="met-chart">
        {data.map(d => (
          <div key={d.date} className="met-chart-col" title={`${fmt(d.date)}: ${d.count}`}>
            <div className="met-chart-bar" style={{ height: `${(d.count / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="met-chart-axis">
        <span>{fmt(data[0].date)}</span>
        <span>{fmt(data[data.length - 1].date)}</span>
      </div>
    </div>
  );
}

export default function AdminMetrics() {
  const { user } = useAuth();
  const isAdmin = (user?.role as string) === 'ADMIN';

  const [days, setDays] = useState(14);
  const [data, setData] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAdmin) return;
    setLoading(true);
    setError('');
    api.get(`/admin/metrics?days=${days}`)
      .then(res => setData(res.data as Metrics))
      .catch(err => setError(err.response?.data?.message || 'Could not load metrics.'))
      .finally(() => setLoading(false));
  }, [isAdmin, days]);

  if (!isAdmin) {
    return (
      <PageLayout>
        <div className="met-main">
          <div className="met-empty">🔒 You need admin access to view this page.</div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="met-main">
        <div className="met-header">
          <div>
            <h1 className="met-title">Metrics</h1>
            <p className="met-subtitle">How people move through FreshFly, from your own database</p>
          </div>
          <div className="met-range">
            {[14, 30].map(d => (
              <button
                key={d}
                className={`met-range-btn ${days === d ? 'active' : ''}`}
                onClick={() => setDays(d)}
              >
                {d} days
              </button>
            ))}
          </div>
        </div>

        {loading && !data ? (
          <div className="met-empty">Loading metrics...</div>
        ) : error ? (
          <div className="met-empty">{error}</div>
        ) : data ? (
          <>
            {data.totals.freshers < 20 && (
              <div className="met-warning">
                Only {data.totals.freshers} freshers so far. With numbers this small, one person can
                swing a percentage by a lot, so treat the percentages as rough.
              </div>
            )}

            <div className="met-headline">
              <div className="met-stat">
                <div className="met-stat-num">
                  {data.activation.rate !== null ? `${data.activation.rate}%` : '—'}
                </div>
                <div className="met-stat-label">Fresher activation</div>
                <div className="met-stat-hint">
                  {data.activation.eligible > 0
                    ? `${data.activation.activated} of ${data.activation.eligible} applied within 7 days of signing up`
                    : 'Needs freshers who signed up 7+ days ago'}
                </div>
              </div>
              <div className="met-stat">
                <div className="met-stat-num">
                  {data.health.completionRate !== null ? `${data.health.completionRate}%` : '—'}
                </div>
                <div className="met-stat-label">Job completion</div>
                <div className="met-stat-hint">Accepted applications that were completed</div>
              </div>
              <div className="met-stat">
                <div className="met-stat-num">{data.health.staleJobs}</div>
                <div className="met-stat-label">Unanswered jobs</div>
                <div className="met-stat-hint">Open 3+ days with no applicants</div>
              </div>
              <div className="met-stat">
                <div className="met-stat-num">{data.health.reviewsWaiting}</div>
                <div className="met-stat-label">Reviews waiting</div>
                <div className="met-stat-hint">Completed jobs with no mentor review</div>
              </div>
            </div>

            <div className="met-grid">
              <Funnel title="Fresher journey" steps={data.fresherFunnel} />
              <Funnel title="Client journey" steps={data.clientFunnel} />
            </div>

            <div className="met-card">
              <div className="met-card-title">Other fresher signals</div>
              <div className="met-signals">
                {data.fresherSignals.map(s => (
                  <div key={s.label} className="met-signal">
                    <div className="met-signal-num">{s.count}</div>
                    <div className="met-signal-label">{s.label}</div>
                    <div className="met-signal-pct">
                      {pct(s.count, data.totals.freshers)}% of freshers
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="met-grid">
              <BarChart title="Signups per day" data={data.signups} />
              <BarChart title="Applications per day" data={data.applications} />
            </div>

            <div className="met-footnote">
              {data.health.totalJobs} jobs total · {data.health.openJobs} open ·{' '}
              {data.health.avgApplicationsPerJob ?? '—'} applications per job on average ·{' '}
              {data.totals.mentors} mentors. Days are counted in UTC.
            </div>
          </>
        ) : null}
      </div>
    </PageLayout>
  );
}