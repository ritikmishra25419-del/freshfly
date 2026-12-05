import { useEffect, useState } from 'react';
import api from '../services/api';

interface SidebarData {
  tier: number | null;
  jobCount: number | null;
}

let cache: { at: number; userId: number; data: SidebarData } | null = null;
const TTL = 60_000;

export function useSidebarData(userId?: number, role?: string): SidebarData {
  const [data, setData] = useState<SidebarData>(() =>
    cache && cache.userId === userId ? cache.data : { tier: null, jobCount: null }
  );

  useEffect(() => {
    if (!userId || role !== 'FRESHER') return;

    if (cache && cache.userId === userId && Date.now() - cache.at < TTL) {
      setData(cache.data);
      return;
    }

    let cancelled = false;

    Promise.allSettled([api.get('/profile/me'), api.get('/jobs')]).then(([profileRes, jobsRes]) => {
      if (cancelled) return;

      const tier = profileRes.status === 'fulfilled'
        ? (profileRes.value.data as { tier: number | null }).tier
        : null;

      let jobCount: number | null = null;
      if (jobsRes.status === 'fulfilled') {
        const d = jobsRes.value.data as { jobs: unknown[] | Record<string, unknown> };
        jobCount = Array.isArray(d.jobs) ? d.jobs.length : Object.keys(d.jobs ?? {}).length;
      }

      const next = { tier, jobCount };
      cache = { at: Date.now(), userId, data: next };
      setData(next);
    });

    return () => { cancelled = true; };
  }, [userId, role]);

  return data;
}