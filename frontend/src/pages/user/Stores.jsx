import { useState, useEffect, useCallback } from 'react';
import { Search, MapPin, Star as StarIcon } from 'lucide-react';
import { getStores, submitRating } from '../../api';
import { Input, Stars, Btn, Card } from '../../components/UI';
import toast from 'react-hot-toast';

export default function UserStores() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [sort, setSort] = useState({ sortBy: 'name', sortDir: 'ASC' });
  const [ratingModal, setRatingModal] = useState(null);
  const [pendingRating, setPendingRating] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(() => {
    getStores({ ...filters, ...sort }).then(r => setStores(r.data)).catch(console.error);
  }, [filters, sort]);

  useEffect(() => { fetch(); }, [fetch]);

  const openRate = (store) => {
    setRatingModal(store);
    setPendingRating(store.user_rating || 0);
  };

  const handleRate = async () => {
    if (!pendingRating) return toast.error('Please select a rating');
    setLoading(true);
    try {
      await submitRating(ratingModal.id, { rating: pendingRating });
      toast.success(ratingModal.user_rating ? 'Rating updated!' : 'Rating submitted!');
      setRatingModal(null);
      fetch();
    } catch (err) {
      toast.error('Failed to submit rating');
    } finally { setLoading(false); }
  };

  const toggleSort = (field) => setSort(s => ({
    sortBy: field, sortDir: s.sortBy === field && s.sortDir === 'ASC' ? 'DESC' : 'ASC',
  }));

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '24px', fontWeight: 800 }}>Browse Stores</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '4px', fontSize: '14px' }}>Discover and rate stores on the platform</p>
      </div>

      {/* Search bar */}
      <Card style={{ marginBottom: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <Input placeholder="Search by name…" value={filters.name}
            onChange={e => setFilters({ ...filters, name: e.target.value })} icon={<Search size={14} />} />
          <Input placeholder="Search by address…" value={filters.address}
            onChange={e => setFilters({ ...filters, address: e.target.value })} icon={<MapPin size={14} />} />
        </div>
        <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
          {[['name', 'Sort by Name'], ['avg_rating', 'Sort by Rating']].map(([f, l]) => (
            <Btn key={f} size="sm" variant={sort.sortBy === f ? 'primary' : 'ghost'} onClick={() => toggleSort(f)}>
              {l} {sort.sortBy === f ? (sort.sortDir === 'ASC' ? '↑' : '↓') : ''}
            </Btn>
          ))}
        </div>
      </Card>

      {/* Store grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
        {stores.length === 0 ? (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px', color: 'var(--text-dim)' }}>
            No stores found
          </div>
        ) : stores.map(store => (
          <Card key={store.id} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{
              width: 44, height: 44, borderRadius: '12px',
              background: 'linear-gradient(135deg, var(--accent-glow), var(--gold-dim))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid var(--border)',
            }}>
              <StarIcon size={22} color="var(--gold)" />
            </div>

            <div>
              <h3 style={{ fontWeight: 700, fontSize: '16px', marginBottom: '4px' }}>{store.name}</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <MapPin size={12} />{store.address || 'No address'}
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginBottom: '4px' }}>Overall Rating</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Stars value={Math.round(parseFloat(store.avg_rating))} size={14} />
                  <span style={{ color: 'var(--gold)', fontWeight: 700 }}>{parseFloat(store.avg_rating).toFixed(1)}</span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', marginBottom: '4px' }}>Your Rating</div>
                {store.user_rating
                  ? <Stars value={store.user_rating} size={14} />
                  : <span style={{ fontSize: '12px', color: 'var(--text-dim)' }}>Not rated</span>
                }
              </div>
            </div>

            <Btn size="sm" variant={store.user_rating ? 'ghost' : 'primary'} onClick={() => openRate(store)} style={{ marginTop: '4px' }}>
              <StarIcon size={14} />
              {store.user_rating ? 'Modify Rating' : 'Rate This Store'}
            </Btn>
          </Card>
        ))}
      </div>

      {/* Rating Modal */}
      {ratingModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }} onClick={() => setRatingModal(null)}>
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '32px', width: '100%', maxWidth: '380px', textAlign: 'center',
          }} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '20px', marginBottom: '6px' }}>Rate Store</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>{ratingModal.name}</p>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
              <Stars value={pendingRating} interactive onRate={setPendingRating} size={36} />
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '20px' }}>
              {pendingRating ? `You selected ${pendingRating} star${pendingRating > 1 ? 's' : ''}` : 'Click a star to rate'}
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <Btn variant="ghost" onClick={() => setRatingModal(null)}>Cancel</Btn>
              <Btn onClick={handleRate} loading={loading}>Submit Rating</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
