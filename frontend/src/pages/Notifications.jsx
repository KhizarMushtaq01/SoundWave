import { useEffect, useState } from 'react';
import api from '../utils/api';
// Notifications.jsx - Update line 2
import { FaBell, FaHeart, FaUserPlus, FaMusic, FaCheckCircle, FaCrown } from 'react-icons/fa';

const MOCK_NOTIFS = [
  { id:1, type:'song_like', message:'Your song "Midnight Vibes" was liked by 5 people', time: new Date(Date.now()-300000), read:false, icon:'❤️', color:'#ef5350' },
  { id:2, type:'user_follow', message:'Alex Rivera started following you', time: new Date(Date.now()-1800000), read:false, icon:'👤', color:'#42a5f5' },
  { id:3, type:'song_approve', message:'Your song "Lost in Time" has been approved and is now live!', time: new Date(Date.now()-7200000), read:true, icon:'✅', color:'#1DB954' },
  { id:4, type:'playlist_follow', message:'Your playlist "Morning Boost" gained 3 new followers', time: new Date(Date.now()-86400000), read:true, icon:'📋', color:'#BB86FC' },
  { id:5, type:'premium', message:'Your Premium subscription is active. Enjoy ad-free music!', time: new Date(Date.now()-172800000), read:true, icon:'⭐', color:'#FFD700' },
];

const timeAgo = (date) => {
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s/60); if (m < 60) return `${m}m ago`;
  const h = Math.floor(m/60); if (h < 24) return `${h}h ago`;
  return new Date(date).toLocaleDateString();
};

export default function Notifications() {
  const [notifs, setNotifs] = useState(MOCK_NOTIFS);
  const [filter, setFilter] = useState('all');

  const markAllRead = () => setNotifs(n => n.map(x => ({...x, read:true})));
  const markRead = (id) => setNotifs(n => n.map(x => x.id===id ? {...x, read:true} : x));

  const filtered = filter === 'unread' ? notifs.filter(n => !n.read) : notifs;
  const unreadCount = notifs.filter(n => !n.read).length;

  return (
    <div className="fade-in" style={{ padding: '32px', maxWidth: '700px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 900 }}>Notifications</h1>
          {unreadCount > 0 && <span style={{ background: 'var(--accent)', color: '#000', borderRadius: '100px', padding: '3px 10px', fontSize: '12px', fontWeight: 800 }}>{unreadCount}</span>}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} style={{ background: 'none', border: '1px solid var(--border)', color: 'var(--text-secondary)', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, transition: 'all 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.borderColor='#fff'}
            onMouseLeave={e => e.currentTarget.style.borderColor='var(--border)'}>
            Mark all read
          </button>
        )}
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        {['all','unread'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: '8px 18px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '13px', textTransform: 'capitalize', transition: 'all 0.15s', background: filter===f ? '#fff' : 'var(--bg-secondary)', color: filter===f ? '#000' : 'var(--text-secondary)' }}>{f}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
          <FaBell size={40} style={{ marginBottom: '16px', opacity: 0.2 }} />
          <p style={{ fontWeight: 700, fontSize: '18px', marginBottom: '8px' }}>All caught up!</p>
          <p>No new notifications</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {filtered.map(notif => (
            <div key={notif.id} onClick={() => markRead(notif.id)}
              style={{ display: 'flex', gap: '14px', padding: '16px', borderRadius: '12px', background: notif.read ? 'transparent' : 'rgba(29,185,84,0.05)', border: `1px solid ${notif.read ? 'transparent' : 'rgba(29,185,84,0.1)'}`, cursor: 'pointer', transition: 'background 0.15s, border 0.15s', alignItems: 'flex-start' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-secondary)'}
              onMouseLeave={e => e.currentTarget.style.background = notif.read ? 'transparent' : 'rgba(29,185,84,0.05)'}>
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: `${notif.color}20`, border: `1px solid ${notif.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>
                {notif.icon}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '14px', lineHeight: 1.5, color: notif.read ? 'var(--text-secondary)' : 'var(--text-primary)', marginBottom: '4px' }}>{notif.message}</p>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{timeAgo(notif.time)}</p>
              </div>
              {!notif.read && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent)', flexShrink: 0, marginTop: '4px' }} />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
