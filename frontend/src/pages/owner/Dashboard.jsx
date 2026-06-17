import { useState, useEffect, useCallback } from 'react';
import { getOwnerDashboard } from '../../api';
import { Table, Card, Stars, StatCard } from '../../components/UI';
import { Users, Star } from 'lucide-react';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [sort, setSort] = useState({ sortBy: 'name', sortDir: 'ASC' });

  const fetch = useCallback(() => {
    getOwnerDashboard(sort).then(r => setData(r.data)).catch(console.error);
  }, [sort]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleSort = (key) => setSort(s => ({
    sortBy: key, sortDir: s.sortBy === key && s.sortDir === 'ASC' ? 'DESC' : 'ASC',
  }));

  const columns = [
    { key: 'name', label: 'Customer Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'rating', label: 'Rating', sortable: true, render: v => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Stars value={v} size={14} />
        <span style={{ color: 'var(--gold)', fontWeight: 600 }}>{v}</span>
      </div>
    )},
    { key: 'updated_at', label: 'Date', render: v => new Date(v).toLocaleDateString() },
  ];

  if (!data) return <div style={{ color: 'var(--text-muted)' }}>Loading…</div>;

  if (!data.store) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <Star size={48} color="var(--text-dim)" style={{ marginBottom: '16px' }} />
        <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: '22px', marginBottom: '8px' }}>No Store Assigned</h2>
        <p style={{ color: 'var(--text-muted)' }}>Contact an administrator to link your store account.</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '24px', fontWeight: 800 }}>{data.store.name}</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '4px', fontSize: '14px' }}>{data.store.address}</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        <StatCard label="Average Rating" value={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>{parseFloat(data.store.avg_rating).toFixed(1)}</span>
            <Stars value={Math.round(parseFloat(data.store.avg_rating))} size={16} />
          </div>
        } icon={<Star size={20} />} color="var(--gold)" />
        <StatCard label="Total Reviews" value={data.store.total_ratings} icon={<Users size={20} />} color="var(--accent)" />
      </div>

      {/* Raters table */}
      <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: '18px', fontWeight: 700 }}>Customer Ratings</h2>
      </div>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <Table columns={columns} data={data.raters} onSort={handleSort} sortBy={sort.sortBy} sortDir={sort.sortDir} />
      </Card>
    </div>
  );
}
