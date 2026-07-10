import { useEffect, useState } from 'react';
import { FaFilter } from 'react-icons/fa';
import api from '../../utils/api';

const TYPE_COLORS = {
  login: '#42a5f5', register: '#1DB954', song_upload: '#BB86FC', song_play: '#26a69a',
  song_like: '#ef5350', song_unlike: '#ff7043', playlist_create: '#ffa726',
  user_follow: '#66bb6a', password_change: '#ff4444', avatar_change: '#ab47bc',
  profile_update: '#78909c', premium_subscribe: '#FFD700', song_approve: '#1DB954', song_reject: '#ff4444'
};

const TYPE_EMOJIS = {
  login: '🔑', register: '✨', song_upload: '🎵', song_play: '▶️', song_like: '❤️',
  song_unlike: '💔', playlist_create: '📋', user_follow: '👥', password_change: '🔒',
  avatar_change: '🖼️', profile_update: '✏️', premium_subscribe: '⭐', song_approve: '✅', song_reject: '❌'
};

const ACTIVITY_TYPES = ['all', 'login', 'register', 'song_upload', 'song_play', 'song_like', 'playlist_create', 'user_follow', 'password_change', 'premium_subscribe', 'song_approve'];

export default function AdminActivity() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page, limit: 50 });
        if (type !== 'all') params.set('type', type);
        const { data } = await api.get(`/admin/activity?${params}`);
        setActivities(data.activities || []);
        setTotal(data.total || 0);
      } catch (_) { }
      setLoading(false);
    };
    fetch();
  }, [type, page]);

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="fade-in" style={{ padding: '32px', maxWidth: '1100px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 900, marginBottom: '4px' }}>Activity Log</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{total.toLocaleString()} total events</p>
        </div>
      </div>

      {/* Type filters */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '24px' }}>
        <FaFilter color="var(--text-muted)" style={{ alignSelf: 'center', marginRight: '4px' }} />
        {ACTIVITY_TYPES.map(t => (
          <button key={t} onClick={() => { setType(t); setPage(1); }} style={{ padding: '6px 14px', borderRadius: '100px', border: `1px solid ${type === t ? (TYPE_COLORS[t] || '#fff') : 'var(--border)'}`, cursor: 'pointer', fontWeight: 600, fontSize: '12px', textTransform: 'capitalize', transition: 'all 0.15s', background: type === t ? `${TYPE_COLORS[t] || '#fff'}20` : 'transparent', color: type === t ? (TYPE_COLORS[t] || '#fff') : 'var(--text-secondary)' }}>
            {t === 'all' ? 'All' : t.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border)' }}>
        {loading ? (
          Array(15).fill(0).map((_, i) => (
            <div key={i} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
              <div className="skeleton" style={{ height: '40px', borderRadius: '8px' }} />
            </div>
          ))
        ) : activities.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <p style={{ fontWeight: 600 }}>No activity found</p>
          </div>
        ) : activities.map(act => (
          <div key={act._id} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 20px', borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            {/* User avatar */}
            <img src={act.user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${act.user?.username}`} alt="" style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
            {/* Event emoji */}
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: `${TYPE_COLORS[act.type] || '#666'}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', flexShrink: 0 }}>
              {TYPE_EMOJIS[act.type] || '📌'}
            </div>
            {/* Description */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                <strong style={{ color: 'var(--text-primary)' }}>{act.user?.displayName || act.user?.username || 'Unknown'}</strong>
                <span style={{ color: 'var(--text-secondary)' }}> {act.type.replace(/_/g, ' ')}</span>
                {act.targetSong && <span style={{ color: 'var(--text-muted)' }}> — <em>{act.targetSong.title}</em></span>}
                {act.targetPlaylist && <span style={{ color: 'var(--text-muted)' }}> — <em>{act.targetPlaylist.name}</em></span>}
              </p>
              <div style={{ display: 'flex', gap: '12px', marginTop: '2px' }}>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{timeAgo(act.createdAt)}</p>
                {act.ip && <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>IP: {act.ip}</p>}
              </div>
            </div>
            {/* Type badge */}
            <span style={{ padding: '4px 10px', borderRadius: '100px', fontSize: '11px', fontWeight: 700, background: `${TYPE_COLORS[act.type] || '#666'}20`, color: TYPE_COLORS[act.type] || 'var(--text-secondary)', flexShrink: 0, textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
              {act.type.replace(/_/g, ' ')}
            </span>
          </div>
        ))}
      </div>

      {total > 50 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
          {page > 1 && <button onClick={() => setPage(p => p - 1)} style={{ padding: '8px 20px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: '#fff', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>Previous</button>}
          <span style={{ padding: '8px 16px', color: 'var(--text-secondary)', fontSize: '14px', alignSelf: 'center' }}>Page {page} of {Math.ceil(total / 50)}</span>
          {page < Math.ceil(total / 50) && <button onClick={() => setPage(p => p + 1)} style={{ padding: '8px 20px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: '#fff', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>Next</button>}
        </div>
      )}
    </div>
  );
}
