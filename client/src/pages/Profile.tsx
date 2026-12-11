import TierUpCelebration from '../components/TierUpCelebration';
import FresherDashboard from '../components/FresherDashboard';
import ClientDashboard from '../components/ClientDashboard';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import PageLayout from '../components/PageLayout';
import '../styles/profile.css';

interface ProfileData {
  id: number;
  role: 'FRESHER' | 'CLIENT' | 'MENTOR';
  tier: number | null;
}

export default function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [celebrateTier, setCelebrateTier] = useState<number | null>(null);

  useEffect(() => {
    api.get<ProfileData>('/profile/me')
      .then(res => {
        setProfile(res.data);

        if ((res.data.role as string) === 'ADMIN') {
          navigate('/admin');
          return;
        }

        if (res.data.role === 'MENTOR') {
          navigate('/mentor');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!profile || profile.role !== 'FRESHER' || !profile.tier) return;

    const key = `freshfly_last_tier_${profile.id}`;
    const last = Number(localStorage.getItem(key) || 0);

    if (last && profile.tier > last) {
      setCelebrateTier(profile.tier);
    }

    localStorage.setItem(key, String(profile.tier));
  }, [profile]);

  if (loading) return <div className="profile-loading">Loading your dashboard...</div>;
  if (!profile) return null;

  return (
    <PageLayout>
      {profile.role === 'FRESHER' && <FresherDashboard />}
      {profile.role === 'CLIENT' && <ClientDashboard />}

      {celebrateTier && (
        <TierUpCelebration
          tier={celebrateTier}
          onClose={() => setCelebrateTier(null)}
        />
      )}
    </PageLayout>
  );
}