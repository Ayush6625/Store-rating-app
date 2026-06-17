import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { register } from '../api';
import { useAuth } from '../context/AuthContext';
import { Input, Btn } from '../components/UI';
import toast from 'react-hot-toast';

const validate = (form) => {
  const errs = {};
  if (!form.name || form.name.length < 20) errs.name = 'Name must be at least 20 characters';
  if (form.name?.length > 60) errs.name = 'Name must be at most 60 characters';
  if (!form.email || !/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email';
  if (!form.password || form.password.length < 8) errs.password = 'Password must be 8–16 characters';
  if (form.password?.length > 16) errs.password = 'Password must be 8–16 characters';
  if (!/[A-Z]/.test(form.password)) errs.password = 'Must include an uppercase letter';
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(form.password)) errs.password = 'Must include a special character';
  if (form.address?.length > 400) errs.address = 'Address max 400 characters';
  return errs;
};

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) return setErrors(errs);
    setLoading(true);
    try {
      const res = await register(form);
      loginUser(res.data.user, res.data.token);
      navigate('/user/stores');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(ellipse at 40% 0%, rgba(168,85,247,0.1) 0%, var(--bg) 60%)',
      padding: '20px',
    }}>
      <div style={{ width: '100%', maxWidth: '440px' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: 56, height: 56, borderRadius: '16px', margin: '0 auto 16px',
            background: 'linear-gradient(135deg, var(--accent), #a855f7)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Star size={28} color="#fff" fill="#fff" />
          </div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '24px', fontWeight: 800 }}>Create Account</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '6px', fontSize: '14px' }}>Join RateStore as a customer</p>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '32px' }}>
          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Input label="Full Name" name="name" value={form.name} onChange={handle}
              placeholder="At least 20 characters" error={errors.name} required />
            <Input label="Email" name="email" type="email" value={form.email} onChange={handle}
              placeholder="you@example.com" error={errors.email} required />
            <Input label="Password" name="password" type="password" value={form.password} onChange={handle}
              placeholder="8–16 chars, uppercase + special" error={errors.password} required />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-muted)' }}>Address</label>
              <textarea name="address" value={form.address} onChange={handle} rows={2}
                placeholder="Your address (max 400 chars)"
                style={{
                  padding: '10px 12px', background: 'var(--surface2)',
                  border: `1px solid ${errors.address ? 'var(--danger)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius-sm)', color: 'var(--text)', fontSize: '14px',
                  outline: 'none', resize: 'vertical',
                }} />
              {errors.address && <span style={{ fontSize: '12px', color: 'var(--danger)' }}>{errors.address}</span>}
            </div>
           <button
  type="submit"
  style={{
    width: '100%',
    height: '56px',
    background: 'linear-gradient(135deg, #6c63ff, #8b5cf6)',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '600',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    textAlign: 'center'
  }}
>
  Create Account
</button>
          </form>
          <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
