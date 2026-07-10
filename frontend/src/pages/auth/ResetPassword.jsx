import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) return toast.error('Passwords do not match');
    if (password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      toast.success('Password reset! You can now log in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Reset failed. Link may have expired.');
    } finally { setLoading(false); }
  };

  const inp = { background:'var(--bg-primary)', border:'1px solid var(--border)', color:'var(--text-primary)', padding:'14px', borderRadius:'8px', fontSize:'14px', outline:'none', width:'100%' };
  return (
    <div className="fade-in" style={{ background:'var(--bg-secondary)', borderRadius:'12px', padding:'40px', border:'1px solid var(--border)' }}>
      <h1 style={{ fontSize:'26px', fontWeight:900, textAlign:'center', marginBottom:'8px' }}>Create new password</h1>
      <p style={{ color:'var(--text-secondary)', textAlign:'center', marginBottom:'28px', fontSize:'14px' }}>Make it strong and unique</p>
      <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
        <input type="password" placeholder="New password" value={password} onChange={e=>setPassword(e.target.value)} required style={inp}
          onFocus={e=>e.target.style.borderColor='var(--accent)'} onBlur={e=>e.target.style.borderColor='var(--border)'} />
        <input type="password" placeholder="Confirm new password" value={confirm} onChange={e=>setConfirm(e.target.value)} required style={inp}
          onFocus={e=>e.target.style.borderColor='var(--accent)'} onBlur={e=>e.target.style.borderColor='var(--border)'} />
        <button type="submit" disabled={loading} style={{ background:'var(--accent)', color:'#000', border:'none', padding:'14px', borderRadius:'100px', fontWeight:700, fontSize:'15px', cursor:'pointer' }}>
          {loading ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>
      <p style={{ textAlign:'center', marginTop:'20px', fontSize:'14px' }}>
        <Link to="/login" style={{ color:'var(--accent)', textDecoration:'none' }}>Back to login</Link>
      </p>
    </div>
  );
}
