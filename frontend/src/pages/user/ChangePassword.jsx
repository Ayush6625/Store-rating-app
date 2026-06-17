import { useState } from 'react';
import { updatePassword } from '../../api';
import { Input, Btn, Card } from '../../components/UI';
import { KeyRound } from 'lucide-react';
import toast from 'react-hot-toast';

const validate = (p) => {
  if (!p || p.length < 8 || p.length > 16) return '8–16 characters required';
  if (!/[A-Z]/.test(p)) return 'Must include an uppercase letter';
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(p)) return 'Must include a special character';
  return null;
};

export default function ChangePassword() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const err = validate(password);
    if (err) return setError(err);
    if (password !== confirm) return setError('Passwords do not match');
    setError('');
    setLoading(true);
    try {
      await updatePassword({ password });
      toast.success('Password updated successfully');
      setPassword('');
      setConfirm('');
    } catch {
      toast.error('Failed to update password');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth: 440 }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: '24px', fontWeight: 800 }}>Change Password</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: '4px', fontSize: '14px' }}>Update your account password</p>
      </div>

      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', padding: '16px', background: 'var(--accent-glow)', borderRadius: 'var(--radius-sm)' }}>
          <KeyRound size={20} color="var(--accent)" />
          <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Password must be 8–16 characters with at least one uppercase letter and one special character.
          </div>
        </div>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <Input label="New Password" type="password" value={password}
            onChange={e => { setPassword(e.target.value); setError(''); }} error={error} placeholder="New password" />
          <Input label="Confirm Password" type="password" value={confirm}
            onChange={e => setConfirm(e.target.value)} placeholder="Repeat password" />
          <Btn type="submit" loading={loading} style={{ alignSelf: 'flex-start' }}>Update Password</Btn>
        </form>
      </Card>
    </div>
  );
}
