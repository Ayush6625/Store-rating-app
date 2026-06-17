import { useState, useEffect, useCallback } from 'react';
import { Plus, Search } from 'lucide-react';
import { getAdminUsers, createAdminUser, getAdminUserById } from '../../api';
import { Table, Btn, Card, Input, Select, Modal, Badge, Stars, roleColor } from '../../components/UI';
import toast from 'react-hot-toast';

const initForm = { name: '', email: '', password: '', address: '', role: 'user' };
const validate = (f) => {
  const e = {};
  if (!f.name || f.name.length < 20) e.name = 'Min 20 characters';
  if (f.name?.length > 60) e.name = 'Max 60 characters';
  if (!f.email || !/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Valid email required';
  if (!f.password || f.password.length < 8 || f.password.length > 16) e.password = '8–16 characters';
  if (!/[A-Z]/.test(f.password)) e.password = 'Need an uppercase letter';
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(f.password)) e.password = 'Need a special character';
  if (f.address?.length > 400) e.address = 'Max 400 characters';
  return e;
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sort, setSort] = useState({ sortBy: 'name', sortDir: 'ASC' });
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(initForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);

  const fetch = useCallback(() => {
    getAdminUsers({ ...filters, ...sort }).then(r => setUsers(r.data)).catch(console.error);
  }, [filters, sort]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleSort = (key) => setSort(s => ({
    sortBy: key, sortDir: s.sortBy === key && s.sortDir === 'ASC' ? 'DESC' : 'ASC',
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) return setErrors(errs);
    setLoading(true);
    try {
      await createAdminUser(form);
      toast.success('User created successfully');
      setShowAdd(false);
      setForm(initForm);
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create user');
    } finally { setLoading(false); }
  };

  const viewUser = async (id) => {
    const res = await getAdminUserById(id);
    setSelected(res.data);
  };

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true, render: v => v || '—' },
    { key: 'role', label: 'Role', sortable: true, render: v => <Badge label={v.replace('_', ' ')} color={roleColor[v]} /> },
    { key: 'id', label: '', render: (_, row) => (
      <Btn size="sm" variant="ghost" onClick={() => viewUser(row.id)}>View</Btn>
    )},
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '24px', fontWeight: 800 }}>Users</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '4px', fontSize: '14px' }}>Manage all platform users</p>
        </div>
        <Btn onClick={() => setShowAdd(true)}><Plus size={16} />Add User</Btn>
      </div>

      {/* Filters */}
      <Card style={{ marginBottom: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
          <Input placeholder="Filter by name…" value={filters.name}
            onChange={e => setFilters({ ...filters, name: e.target.value })} icon={<Search size={14} />} />
          <Input placeholder="Filter by email…" value={filters.email}
            onChange={e => setFilters({ ...filters, email: e.target.value })} icon={<Search size={14} />} />
          <Input placeholder="Filter by address…" value={filters.address}
            onChange={e => setFilters({ ...filters, address: e.target.value })} icon={<Search size={14} />} />
          <Select value={filters.role} onChange={e => setFilters({ ...filters, role: e.target.value })}>
            <option value="">All roles</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
            <option value="store_owner">Store Owner</option>
          </Select>
        </div>
      </Card>

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <Table columns={columns} data={users} onSort={handleSort} sortBy={sort.sortBy} sortDir={sort.sortDir} />
      </Card>

      {/* Add User Modal */}
      {showAdd && (
        <Modal title="Add New User" onClose={() => { setShowAdd(false); setErrors({}); }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <Input label="Full Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} error={errors.name} placeholder="Min 20 characters" />
            <Input label="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} error={errors.email} />
            <Input label="Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} error={errors.password} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-muted)' }}>Address</label>
              <textarea value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} rows={2}
                style={{ padding: '10px 12px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text)', fontSize: '14px', outline: 'none', resize: 'vertical' }} />
            </div>
            <Select label="Role" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
              <option value="user">Normal User</option>
              <option value="admin">Administrator</option>
              <option value="store_owner">Store Owner</option>
            </Select>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '4px' }}>
              <Btn variant="ghost" type="button" onClick={() => setShowAdd(false)}>Cancel</Btn>
              <Btn type="submit" loading={loading}>Create User</Btn>
            </div>
          </form>
        </Modal>
      )}

      {/* User Detail Modal */}
      {selected && (
        <Modal title="User Details" onClose={() => setSelected(null)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[['Name', selected.name], ['Email', selected.email], ['Address', selected.address || '—']].map(([k, v]) => (
              <div key={k}>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '3px' }}>{k}</div>
                <div style={{ fontSize: '14px' }}>{v}</div>
              </div>
            ))}
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Role</div>
              <Badge label={selected.role.replace('_', ' ')} color={roleColor[selected.role]} />
            </div>
            {selected.role === 'store_owner' && (
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Store Rating</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Stars value={Math.round(selected.avg_rating)} size={20} />
                  <span style={{ fontWeight: 700, fontSize: '18px', color: 'var(--gold)' }}>{selected.avg_rating}</span>
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
