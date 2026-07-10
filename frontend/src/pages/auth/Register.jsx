import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash, FaFacebook, FaApple } from 'react-icons/fa';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

// Custom Google icon with original colors
const GoogleIcon = ({ size = 16 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

const OAuthBtn = ({ icon, label, color, bgHoverColor, onClick }) => (
  <button 
    type="button" 
    onClick={onClick}
    className="oauth-btn"
    style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      gap: '10px', 
      width: '100%', 
      padding: '12px', 
      borderRadius: '10px', 
      border: '1px solid var(--border)', 
      background: 'transparent', 
      color: 'var(--text-primary)', 
      cursor: 'pointer', 
      fontWeight: 600, 
      fontSize: '14px', 
      transition: 'all 0.2s' 
    }}
    onMouseEnter={e => { 
      e.currentTarget.style.background = bgHoverColor || 'var(--bg-hover)'; 
      e.currentTarget.style.borderColor = color; 
    }}
    onMouseLeave={e => { 
      e.currentTarget.style.background = 'transparent'; 
      e.currentTarget.style.borderColor = 'var(--border)'; 
    }}
  >
    <span style={{ display: 'flex', alignItems: 'center' }}>{icon}</span> 
    {label}
  </button>
);

export default function Register() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ username: '', email: '', password: '', displayName: '', country: '', role: 'user' });
  const [show, setShow] = useState(false);
  const { register, loading } = useAuthStore();
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 640);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleOAuth = (provider) => { 
    window.location.href = `/api/auth/oauth/${provider}`; 
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error('Email and password required');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username.trim()) return toast.error('Username is required');
    try {
      await register(form);
      toast.success('Welcome to SoundWave! 🎵');
      navigate('/home');
    } catch (err) { 
      toast.error(err.message); 
    }
  };

  const inp = { 
    width: '100%', 
    background: 'rgba(255,255,255,0.05)', 
    border: '1px solid var(--border)', 
    color: 'var(--text-primary)', 
    padding: isMobile ? '11px 14px' : '13px 16px', 
    borderRadius: '10px', 
    fontSize: isMobile ? '13px' : '14px', 
    outline: 'none', 
    transition: 'all 0.2s' 
  };
  
  const set = k => e => setForm({ ...form, [k]: e.target.value });
  const focus = e => { e.target.style.borderColor = 'var(--accent)'; e.target.style.background = 'rgba(29,185,84,0.05)'; };
  const blur = e => { e.target.style.borderColor = 'var(--border)'; e.target.style.background = 'rgba(255,255,255,0.05)'; };
  const lbl = t => <label style={{ fontSize: isMobile ? '11px' : '12px', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', letterSpacing: '0.5px' }}>{t}</label>;

  return (
    <div className="fade-in" style={{ padding: isMobile ? '16px' : '0' }}>
      <style jsx>{`
        @media (max-width: 640px) {
          .oauth-btn {
            padding: 10px !important;
            font-size: 12px !important;
          }
        }
      `}</style>
      
      <div style={{ 
        position: 'fixed', 
        top: '-150px', 
        right: '-150px', 
        width: '400px', 
        height: '400px', 
        background: 'radial-gradient(circle, rgba(187,134,252,0.08) 0%, transparent 70%)', 
        pointerEvents: 'none' 
      }} />
      
      <div style={{ 
        background: 'rgba(30,30,30,0.9)', 
        backdropFilter: 'blur(24px)', 
        borderRadius: '16px', 
        padding: isMobile ? '24px' : '40px', 
        border: '1px solid rgba(255,255,255,0.08)',
        maxWidth: '500px',
        margin: '0 auto',
        width: '100%'
      }}>
        {/* Step indicator */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '24px' }}>
          {[1, 2].map(s => (
            <div key={s} style={{ 
              width: s === step ? (isMobile ? '28px' : '32px') : '10px', 
              height: '10px', 
              borderRadius: '5px', 
              background: s <= step ? 'var(--accent)' : 'var(--border)', 
              transition: 'all 0.3s' 
            }} />
          ))}
        </div>

        <h1 style={{ 
          fontSize: isMobile ? '22px' : '26px', 
          fontWeight: 900, 
          textAlign: 'center', 
          marginBottom: '6px' 
        }}>
          {step === 1 ? 'Create your account' : 'Complete your profile'}
        </h1>
        
        <p style={{ 
          color: 'var(--text-secondary)', 
          textAlign: 'center', 
          marginBottom: '28px', 
          fontSize: isMobile ? '13px' : '14px' 
        }}>
          {step === 1 ? 'Free forever. No credit card needed.' : 'Tell us a bit about yourself'}
        </p>

        {step === 1 && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
              <OAuthBtn 
                icon={<GoogleIcon size={isMobile ? 14 : 16} />} 
                label="Continue with Google" 
                color="#4285F4" 
                bgHoverColor="rgba(66, 133, 244, 0.05)"
                onClick={() => handleOAuth('google')}
              />
              
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
                gap: '10px' 
              }}>
                <OAuthBtn 
                  icon={<FaFacebook size={isMobile ? 14 : 16} />} 
                  label={isMobile ? "Facebook" : "Continue with Facebook"} 
                  color="#1877F2" 
                  bgHoverColor="rgba(24, 119, 242, 0.05)"
                  onClick={() => handleOAuth('facebook')}
                />
                <OAuthBtn 
                  icon={<FaApple size={isMobile ? 14 : 16} />} 
                  label={isMobile ? "Apple" : "Continue with Apple"} 
                  color="#f5f5f5" 
                  bgHoverColor="rgba(245, 245, 245, 0.05)"
                  onClick={() => toast.error('Apple Sign In requires HTTPS & Apple Developer account. Available in production.')}
                />
              </div>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
              <span style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: 600 }}>OR</span>
              <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
            </div>
            
            <form onSubmit={handleNext} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                {lbl('EMAIL ADDRESS')}
                <input style={inp} type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} onFocus={focus} onBlur={blur} required />
              </div>
              
              <div>
                {lbl('PASSWORD')}
                <div style={{ position: 'relative' }}>
                  <input 
                    style={{ ...inp, paddingRight: '46px' }} 
                    type={show ? 'text' : 'password'} 
                    placeholder="Min. 6 characters" 
                    value={form.password} 
                    onChange={set('password')} 
                    onFocus={focus} 
                    onBlur={blur} 
                    required 
                    minLength={6}
                  />
                  <button 
                    type="button" 
                    onClick={() => setShow(!show)} 
                    style={{ 
                      position: 'absolute', 
                      right: '14px', 
                      top: '50%', 
                      transform: 'translateY(-50%)', 
                      background: 'none', 
                      border: 'none', 
                      color: 'var(--text-secondary)', 
                      cursor: 'pointer' 
                    }}
                  >
                    {show ? <FaEyeSlash size={15} /> : <FaEye size={15} />}
                  </button>
                </div>
                {form.password && (
                  <div style={{ display: 'flex', gap: '4px', marginTop: '6px' }}>
                    {['#ff4444', '#ffa500', '#1DB954'].map((c, i) => (
                      <div key={i} style={{ 
                        flex: 1, 
                        height: '3px', 
                        borderRadius: '2px', 
                        background: form.password.length > i * 3 ? c : 'var(--border)', 
                        transition: 'background 0.3s' 
                      }} />
                    ))}
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: '6px' }}>
                      {form.password.length < 4 ? 'Weak' : form.password.length < 7 ? 'Fair' : 'Strong'}
                    </span>
                  </div>
                )}
              </div>
              
              <button 
                type="submit" 
                style={{ 
                  background: 'var(--accent)', 
                  color: '#000', 
                  border: 'none', 
                  padding: isMobile ? '12px' : '14px', 
                  borderRadius: '100px', 
                  fontWeight: 800, 
                  fontSize: isMobile ? '14px' : '15px', 
                  cursor: 'pointer', 
                  transition: 'all 0.2s', 
                  marginTop: '4px' 
                }}
                onMouseEnter={e => e.target.style.transform = 'scale(1.02)'} 
                onMouseLeave={e => e.target.style.transform = 'scale(1)'}
              >
                Continue →
              </button>
            </form>
          </>
        )}

        {step === 2 && (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              {lbl('USERNAME *')}
              <input style={inp} placeholder="yourusername" value={form.username} onChange={set('username')} onFocus={focus} onBlur={blur} required minLength={3} />
            </div>
            
            <div>
              {lbl('DISPLAY NAME')}
              <input style={inp} placeholder="Your Name" value={form.displayName} onChange={set('displayName')} onFocus={focus} onBlur={blur} />
            </div>
            
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', 
              gap: '12px' 
            }}>
              <div>
                {lbl('COUNTRY')}
                <input style={inp} placeholder="United States" value={form.country} onChange={set('country')} onFocus={focus} onBlur={blur} />
              </div>
              <div>
                {lbl('I AM A...')}
                <select style={{ ...inp, cursor: 'pointer' }} value={form.role} onChange={set('role')}>
                  <option value="user">Listener</option>
                  <option value="artist">Artist</option>
                </select>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
              <button 
                type="button" 
                onClick={() => setStep(1)} 
                style={{ 
                  flex: 1, 
                  background: 'transparent', 
                  border: '1px solid var(--border)', 
                  color: 'var(--text-secondary)', 
                  padding: isMobile ? '11px' : '13px', 
                  borderRadius: '100px', 
                  fontWeight: 700, 
                  cursor: 'pointer', 
                  transition: 'all 0.2s' 
                }}
              >
                ← Back
              </button>
              <button 
                type="submit" 
                disabled={loading} 
                style={{ 
                  flex: 2, 
                  background: 'var(--accent)', 
                  color: '#000', 
                  border: 'none', 
                  padding: isMobile ? '11px' : '13px', 
                  borderRadius: '100px', 
                  fontWeight: 800, 
                  fontSize: isMobile ? '14px' : '15px', 
                  cursor: loading ? 'not-allowed' : 'pointer', 
                  opacity: loading ? 0.7 : 1, 
                  transition: 'all 0.2s' 
                }}
              >
                {loading ? 'Creating...' : 'Create Account 🎵'}
              </button>
            </div>
          </form>
        )}

        <p style={{ 
          textAlign: 'center', 
          marginTop: '20px', 
          paddingTop: '20px', 
          borderTop: '1px solid var(--border)', 
          fontSize: isMobile ? '13px' : '14px', 
          color: 'var(--text-secondary)' 
        }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#fff', fontWeight: 700, textDecoration: 'none' }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}