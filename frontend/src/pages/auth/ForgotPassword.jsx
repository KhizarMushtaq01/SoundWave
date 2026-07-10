import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('Reset link sent! Check your email.');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to send reset email');
    } finally { setLoading(false); }
  };

  return (
    <div className="fade-in" style={{ background:'var(--bg-secondary)', borderRadius:'12px', padding:'40px', border:'1px solid var(--border)' }}>
      {sent ? (
        <div style={{ textAlign:'center' }}>
          <div style={{ fontSize:'48px', marginBottom:'16px' }}>📧</div>
          <h2 style={{ fontWeight:900, marginBottom:'12px' }}>Check your email</h2>
          <p style={{ color:'var(--text-secondary)', marginBottom:'24px', fontSize:'14px' }}>We sent a password reset link to <strong>{email}</strong></p>
          <Link to="/login" style={{ color:'var(--accent)', textDecoration:'none', fontWeight:600 }}>Back to login</Link>
        </div>
      ) : (
        <>
          <h1 style={{ fontSize:'26px', fontWeight:900, textAlign:'center', marginBottom:'8px' }}>Reset your password</h1>
          <p style={{ color:'var(--text-secondary)', textAlign:'center', marginBottom:'28px', fontSize:'14px' }}>Enter your email and we'll send you a reset link</p>
          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
            <input type="email" placeholder="your@email.com" value={email} onChange={e=>setEmail(e.target.value)} required
              style={{ background:'var(--bg-primary)', border:'1px solid var(--border)', color:'var(--text-primary)', padding:'14px', borderRadius:'8px', fontSize:'14px', outline:'none' }}
              onFocus={e=>e.target.style.borderColor='var(--accent)'}
              onBlur={e=>e.target.style.borderColor='var(--border)'} />
            <button type="submit" disabled={loading} style={{ background:'var(--accent)', color:'#000', border:'none', padding:'14px', borderRadius:'100px', fontWeight:700, fontSize:'15px', cursor:'pointer' }}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
          <p style={{ textAlign:'center', marginTop:'20px', fontSize:'14px', color:'var(--text-secondary)' }}>
            <Link to="/login" style={{ color:'#fff', textDecoration:'none' }}>Back to login</Link>
          </p>
        </>
      )}
    </div>
  );
}

export default ForgotPassword;
