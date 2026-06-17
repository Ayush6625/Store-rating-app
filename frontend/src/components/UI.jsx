import { useState } from 'react';
import { ChevronUp, ChevronDown, Star, Eye, EyeOff, X } from 'lucide-react';

// Button
export function Btn({
  children,
  variant = 'primary',
  size = 'md',
  loading,
  style,
  ...props
}) {
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: '8px',
    fontWeight: 600, borderRadius: 'var(--radius-sm)', border: 'none',
    transition: 'all 0.2s', cursor: props.disabled || loading ? 'not-allowed' : 'pointer',
    opacity: props.disabled || loading ? 0.6 : 1,
  };
  const sizes = {
    sm: { padding: '6px 14px', fontSize: '13px' },
    md: { padding: '10px 20px', fontSize: '14px' },
    lg: { padding: '13px 28px', fontSize: '15px' },
  };
  const variants = {
    primary: { background: 'var(--accent)', color: '#fff' },
    ghost: { background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border)' },
    danger: { background: 'var(--danger)', color: '#fff' },
    success: { background: 'var(--success)', color: '#fff' },
  };
  return (
    <button style={{ ...base, ...sizes[size], ...variants[variant] }} {...props}>
      {loading ? <span className="spinner" /> : null}
      {children}
    </button>
  );
}

// Input
export function Input({ label, error, icon, type = 'text', ...props }) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-muted)' }}>{label}</label>}
      <div style={{ position: 'relative' }}>
        {icon && <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }}>{icon}</span>}
        <input
          type={isPassword ? (show ? 'text' : 'password') : type}
          style={{
            width: '100%', padding: icon ? '10px 12px 10px 38px' : '10px 12px',
            background: 'var(--surface2)', border: `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`,
            borderRadius: 'var(--radius-sm)', color: 'var(--text)', fontSize: '14px',
            outline: 'none', paddingRight: isPassword ? '42px' : undefined,
          }}
          {...props}
        />
        {isPassword && (
          <button type="button" onClick={() => setShow(!show)}
            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-dim)', padding: 0 }}>
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error && <span style={{ fontSize: '12px', color: 'var(--danger)' }}>{error}</span>}
    </div>
  );
}

// Select
export function Select({ label, error, children, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-muted)' }}>{label}</label>}
      <select style={{
        width: '100%', padding: '10px 12px', background: 'var(--surface2)',
        border: `1px solid ${error ? 'var(--danger)' : 'var(--border)'}`,
        borderRadius: 'var(--radius-sm)', color: 'var(--text)', fontSize: '14px', outline: 'none',
      }} {...props}>{children}</select>
      {error && <span style={{ fontSize: '12px', color: 'var(--danger)' }}>{error}</span>}
    </div>
  );
}

// Card
export function Card({ children, style }) {
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', padding: '24px', ...style,
    }}>{children}</div>
  );
}

// Stat card
export function StatCard({ label, value, icon, color = 'var(--accent)' }) {
  return (
    <Card style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
      <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-sm)', background: color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: '28px', fontWeight: 700, fontFamily: 'Syne, sans-serif' }}>{value}</div>
        <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>{label}</div>
      </div>
    </Card>
  );
}

// Table
export function Table({ columns, data, onSort, sortBy, sortDir }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)' }}>
            {columns.map((col) => (
              <th key={col.key} style={{
                padding: '12px 16px', textAlign: 'left', fontWeight: 600,
                color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase',
                letterSpacing: '0.05em', whiteSpace: 'nowrap',
                cursor: col.sortable ? 'pointer' : 'default',
              }}
                onClick={() => col.sortable && onSort && onSort(col.key)}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  {col.label}
                  {col.sortable && sortBy === col.key && (
                    sortDir === 'ASC' ? <ChevronUp size={14} /> : <ChevronDown size={14} />
                  )}
                  {col.sortable && sortBy !== col.key && (
                    <span style={{ opacity: 0.3 }}><ChevronUp size={14} /></span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr><td colSpan={columns.length} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-dim)' }}>No records found</td></tr>
          ) : (
            data.map((row, i) => (
              <tr key={row.id || i} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                {columns.map((col) => (
                  <td key={col.key} style={{ padding: '12px 16px', color: 'var(--text)' }}>
                    {col.render ? col.render(row[col.key], row) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

// Stars
export function Stars({ value, interactive, onRate, size = 18 }) {
  const [hovered, setHovered] = useState(null);
  return (
    <span style={{ display: 'inline-flex', gap: '2px' }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size}
          fill={(hovered ?? value) >= n ? 'var(--gold)' : 'none'}
          color={(hovered ?? value) >= n ? 'var(--gold)' : 'var(--text-dim)'}
          style={{ cursor: interactive ? 'pointer' : 'default', transition: 'color 0.1s' }}
          onMouseEnter={() => interactive && setHovered(n)}
          onMouseLeave={() => interactive && setHovered(null)}
          onClick={() => interactive && onRate && onRate(n)}
        />
      ))}
    </span>
  );
}

// Badge
export function Badge({ label, color = 'var(--accent)' }) {
  return (
    <span style={{
      padding: '3px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 600,
      background: color + '22', color, textTransform: 'uppercase', letterSpacing: '0.05em',
    }}>{label}</span>
  );
}

// Modal
export function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px',
    }} onClick={onClose}>
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius)', padding: '28px', width: '100%', maxWidth: '480px',
        boxShadow: 'var(--shadow)',
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: '18px' }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: 4 }}><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// Role badge colors
export const roleColor = { admin: '#a855f7', user: 'var(--accent)', store_owner: 'var(--gold)' };
