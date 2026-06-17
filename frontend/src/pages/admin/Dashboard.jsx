import { useState, useEffect } from 'react';
import { Users, Store, Star } from 'lucide-react';
import { getDashboardStats } from '../../api';
import { StatCard } from '../../components/UI';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getDashboardStats().then(r => setStats(r.data)).catch(console.error);
  }, []);

  return (
    <div>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '28px', fontWeight: 800 }}>Dashboard</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '6px' }}>Platform overview at a glance</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        <StatCard label="Total Users" value={stats?.totalUsers ?? '—'} icon={<Users size={22} />} color="var(--accent)" />
        <StatCard label="Total Stores" value={stats?.totalStores ?? '—'} icon={<Store size={22} />} color="var(--gold)" />
        <StatCard label="Ratings Submitted" value={stats?.totalRatings ?? '—'} icon={<Star size={22} />} color="var(--success)" />
      </div>
    </div>
  );
}
