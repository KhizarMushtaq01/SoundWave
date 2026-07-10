import { FaCrown, FaCheck, FaMusic, FaDownload, FaHeadphones, FaInfinity } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { useState } from 'react';

const features = [
  { icon: <FaInfinity/>, title: 'Unlimited skips', desc: 'Skip as many tracks as you want' },
  { icon: <FaDownload/>, title: 'Offline listening', desc: 'Download songs and listen without internet' },
  { icon: <FaHeadphones/>, title: 'High quality audio', desc: 'Listen to songs in 320kbps HD quality' },
  { icon: <FaMusic/>, title: 'Ad-free music', desc: 'No interruptions, just pure music' },
];

export default function PremiumPage() {
  const { user, refreshUser } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    if (!user) { navigate('/register'); return; }
    setLoading(true);
    try {
      await api.post('/users/subscribe-premium');
      await refreshUser();
      toast.success('🎉 Premium activated! Enjoy SoundWave Premium');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to activate premium');
    } finally { setLoading(false); }
  };

  return (
    <div className="fade-in" style={{ padding:'40px 32px', maxWidth:'900px', margin:'0 auto' }}>
      <div style={{ textAlign:'center', marginBottom:'60px' }}>
        <div style={{ display:'inline-flex', alignItems:'center', gap:'10px', background:'linear-gradient(135deg, #FFD700, #ff9800)', padding:'8px 20px', borderRadius:'100px', marginBottom:'24px' }}>
          <FaCrown color="#000"/> <span style={{ fontWeight:700, color:'#000' }}>SoundWave Premium</span>
        </div>
        <h1 style={{ fontSize:'clamp(36px,6vw,72px)', fontWeight:900, lineHeight:1.1, marginBottom:'20px' }}>
          Music without<br/><span className="gradient-text">limits</span>
        </h1>
        <p style={{ color:'var(--text-secondary)', fontSize:'18px', maxWidth:'500px', margin:'0 auto 32px' }}>
          Experience the full power of SoundWave with our Premium plan — just $9.99/month
        </p>

        {user?.isPremium ? (
          <div style={{ display:'inline-flex', alignItems:'center', gap:'10px', background:'rgba(29,185,84,0.15)', border:'1px solid var(--accent)', padding:'16px 32px', borderRadius:'12px' }}>
            <FaCheck color="var(--accent)" size={20}/>
            <span style={{ color:'var(--accent)', fontWeight:700, fontSize:'18px' }}>You're already Premium!</span>
          </div>
        ) : (
          <button onClick={handleSubscribe} disabled={loading} style={{ background:'linear-gradient(135deg, #1DB954, #17a348)', color:'#000', border:'none', padding:'18px 48px', borderRadius:'100px', fontWeight:900, fontSize:'18px', cursor:'pointer', transition:'transform 0.15s', letterSpacing:'0.5px' }}
            onMouseEnter={e=>e.currentTarget.style.transform='scale(1.04)'}
            onMouseLeave={e=>e.currentTarget.style.transform='scale(1)'}>
            {loading ? 'Activating...' : 'Try Premium Free for 1 Month'}
          </button>
        )}
      </div>

      {/* Features */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px,1fr))', gap:'24px', marginBottom:'48px' }}>
        {features.map((f,i) => (
          <div key={i} style={{ background:'var(--bg-secondary)', borderRadius:'12px', padding:'28px 24px', border:'1px solid var(--border)', transition:'border 0.2s' }}
            onMouseEnter={e=>e.currentTarget.style.borderColor='var(--accent)'}
            onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border)'}>
            <div style={{ fontSize:'28px', color:'var(--accent)', marginBottom:'16px' }}>{f.icon}</div>
            <h3 style={{ fontWeight:700, fontSize:'16px', marginBottom:'8px' }}>{f.title}</h3>
            <p style={{ color:'var(--text-secondary)', fontSize:'14px', lineHeight:'1.5' }}>{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Comparison */}
      <div style={{ background:'var(--bg-secondary)', borderRadius:'12px', overflow:'hidden', border:'1px solid var(--border)' }}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', background:'var(--bg-hover)', padding:'16px 24px' }}>
          <span style={{ fontWeight:700 }}>Feature</span>
          <span style={{ fontWeight:700, textAlign:'center' }}>Free</span>
          <span style={{ fontWeight:700, textAlign:'center', color:'var(--accent)' }}>Premium</span>
        </div>
        {[
          ['Ad-free music','✗','✓'],
          ['Unlimited skips','✗','✓'],
          ['Offline listening','✗','✓'],
          ['HD audio','✗','✓'],
          ['Song uploads','✓ (artist)','✓ (artist)'],
          ['Playlist creation','✓','✓'],
        ].map(([feature, free, premium], i) => (
          <div key={i} style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', padding:'16px 24px', borderTop:'1px solid var(--border)' }}>
            <span style={{ color:'var(--text-secondary)', fontSize:'14px' }}>{feature}</span>
            <span style={{ textAlign:'center', color: free==='✗' ? '#ff4444' : 'var(--accent)', fontWeight:700 }}>{free}</span>
            <span style={{ textAlign:'center', color:'var(--accent)', fontWeight:700 }}>{premium}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
