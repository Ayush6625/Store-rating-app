import { useState, useEffect, useCallback } from 'react';
import { Plus, Search } from 'lucide-react';
import { getAdminStores, createAdminStore, getAdminUsers } from '../../api';
import { Table, Btn, Card, Input, Select, Modal, Stars } from '../../components/UI';
import toast from 'react-hot-toast';

const initForm = { name: '', email: '', address: '', owner_id: '' };
const validate = (f) => {
  const e = {};
  if (!f.name || f.name.length < 20) e.name = 'Min 20 characters';
  if (f.name?.length > 60) e.name = 'Max 60 characters';
  if (!f.email || !/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Valid email required';
  if (f.address?.length > 400) e.address = 'Max 400 characters';
  return e;
};

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [owners, setOwners] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sort, setSort] = useState({ sortBy: 'name', sortDir: 'ASC' });
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(initForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(() => {
    getAdminStores({ ...filters, ...sort }).then(r => setStores(r.data)).catch(console.error);
  }, [filters, sort]);

  useEffect(() => { fetch(); }, [fetch]);

  useEffect(() => {
    getAdminUsers({ role: 'store_owner' }).then(r => setOwners(r.data)).catch(console.error);
  }, []);

  const handleSort = (key) => setSort(s => ({
    sortBy: key, sortDir: s.sortBy === key && s.sortDir === 'ASC' ? 'DESC' : 'ASC',
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) return setErrors(errs);
    setLoading(true);
    try {
      await createAdminStore({ ...form, owner_id: form.owner_id || null });
      toast.success('Store created');
      setShowAdd(false);
      setForm(initForm);
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create store');
    } finally { setLoading(false); }
  };

  const columns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true, render: v => v || '—' },
    { key: 'avg_rating', label: 'Rating', sortable: true, render: v => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Stars value={Math.round(parseFloat(v))} size={14} />
        <span style={{ color: 'var(--gold)', fontWeight: 600, fontSize: '13px' }}>{parseFloat(v).toFixed(1)}</span>
      </div>
    )},
    { key: 'total_ratings', label: 'Reviews', render: v => <span style={{ color: 'var(--text-muted)' }}>{v}</span> },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '24px', fontWeight: 800 }}>Stores</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '4px', fontSize: '14px' }}>Manage all registered stores</p>
        </div>
        <Btn onClick={() => setShowAdd(true)}><Plus size={16} />Add Store</Btn>
      </div>

      <Card style={{ marginBottom: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
          <Input placeholder="Filter by name…" value={filters.name}
            onChange={e => setFilters({ ...filters, name: e.target.value })} icon={<Search size={14} />} />
          <Input placeholder="Filter by email…" value={filters.email}
            onChange={e => setFilters({ ...filters, email: e.target.value })} icon={<Search size={14} />} />
          <Input placeholder="Filter by address…" value={filters.address}
            onChange={e => setFilters({ ...filters, address: e.target.value })} icon={<Search size={14} />} />
        </div>
      </Card>

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <Table columns={columns} data={stores} onSort={handleSort} sortBy={sort.sortBy} sortDir={sort.sortDir} />
      </Card>

      {showAdd && (
        <Modal title="Add New Store" onClose={() => { setShowAdd(false); setErrors({}); }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <Input label="Store Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} error={errors.name} placeholder="Min 20 characters" />
            <Input label="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} error={errors.email} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-muted)' }}>Address</label>
              <textarea value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} rows={2}
                style={{ padding: '10px 12px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text)', fontSize: '14px', outline: 'none', resize: 'vertical' }} />
            </div>
            <Select label="Store Owner (optional)" value={form.owner_id} onChange={e => setForm({ ...form, owner_id: e.target.value })}>
              <option value="">No owner assigned</option>
              {owners.map(o => <option key={o.id} value={o.id}>{o.name} — {o.email}</option>)}
            </Select>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '4px' }}>
              <Btn variant="ghost" type="button" onClick={() => setShowAdd(false)}>Cancel</Btn>
              <Btn type="submit" loading={loading}>Create Store</Btn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
