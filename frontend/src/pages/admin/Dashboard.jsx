import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaUsers, FaMusic, FaList, FaCompactDisc, FaClock, FaCheckCircle, FaTimesCircle, FaCrown } from 'react-icons/fa';
import { MdPending } from 'react-icons/md';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const StatCard = ({ icon, label, value, color, to }) => {
  const content = (
    <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', padding: '24px', border: '1px solid var(--border)', transition: 'border 0.2s, transform 0.2s', cursor: to ? 'pointer' : 'default' }}
      onMouseEnter={e => { if (to) { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = 'translateY(-2px)'; } }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', color, fontSize: '20px' }}>{icon}</div>
      </div>
      <p style={{ fontSize: '32px', fontWeight: 900 }}>{typeof value === 'number' ? value.toLocaleString() : value}</p>
      <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>{label}</p>
    </div>
  );
  return to ? <Link to={to} style={{ textDecoration: 'none' }}>{content}</Link> : content;
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingSongs, setPendingSongs] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/admin/dashboard'),
      api.get('/admin/songs/pending')
    ]).then(([dash, pending]) => {
      setData(dash.data);
      setPendingSongs(pending.data.songs || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const approveSong = async (id) => {
    try {
      await api.post(`/admin/songs/${id}/approve`);
      setPendingSongs(s => s.filter(x => x._id !== id));
      toast.success('Song approved and artist notified by email');
    } catch (err) { toast.error('Failed to approve song'); }
  };

  const rejectSong = async (id) => {
    const reason = window.prompt('Rejection reason (will be sent to artist):');
    if (reason === null) return;
    try {
      await api.post(`/admin/songs/${id}/reject`, { reason });
      setPendingSongs(s => s.filter(x => x._id !== id));
      toast.success('Song rejected and artist notified by email');
    } catch (err) { toast.error('Failed to reject song'); }
  };

  if (loading) return (
    <div style={{ padding: '32px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: '16px' }}>
        {Array(6).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: '120px', borderRadius: '12px' }} />)}
      </div>
    </div>
  );

  const stats = data?.stats || {};

  return (
    <div className="fade-in" style={{ padding: '32px', maxWidth: '1300px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 900, marginBottom: '4px' }}>Admin Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Platform overview and management</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[{ label: 'Users', to: '/admin/users' }, { label: 'Songs', to: '/admin/songs' }, { label: 'Activity', to: '/admin/activity' }].map(item => (
            <Link key={item.to} to={item.to} style={{ padding: '10px 20px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: '#fff', borderRadius: '8px', textDecoration: 'none', fontWeight: 600, fontSize: '13px', transition: 'border 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#fff'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px,1fr))', gap: '16px', marginBottom: '32px' }}>
        <StatCard icon={<FaUsers />} label="Total Users" value={stats.users || 0} color="#42a5f5" to="/admin/users" />
        <StatCard icon={<FaMusic />} label="Total Songs" value={stats.songs || 0} color="#1DB954" to="/admin/songs" />
        <StatCard icon={<FaList />} label="Playlists" value={stats.playlists || 0} color="#BB86FC" />
        <StatCard icon={<FaCrown />} label="Premium Users" value={stats.premiumUsers || 0} color="#FFD700" />
        <StatCard icon={<MdPending />} label="Pending Songs" value={stats.pendingSongs || 0} color="#ffa500" />
        <StatCard icon={<FaUsers />} label="New Today" value={stats.newUsersToday || 0} color="#ef5350" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Pending Songs */}
        <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border)' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontWeight: 700, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MdPending color="#ffa500" /> Pending Review
              {pendingSongs.length > 0 && <span style={{ background: '#ffa500', color: '#000', borderRadius: '100px', padding: '2px 8px', fontSize: '12px', fontWeight: 700 }}>{pendingSongs.length}</span>}
            </h2>
            <Link to="/admin/songs" style={{ fontSize: '13px', color: 'var(--text-secondary)', textDecoration: 'none' }}>View all</Link>
          </div>
          {pendingSongs.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              <FaCheckCircle size={32} color="var(--accent)" style={{ marginBottom: '12px' }} />
              <p style={{ fontWeight: 600 }}>All caught up!</p>
              <p style={{ fontSize: '13px' }}>No songs pending review</p>
            </div>
          ) : (
            pendingSongs.slice(0, 6).map(song => (
              <div key={song._id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 20px', borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <img src={song.coverImage || `https://picsum.photos/seed/${song._id}/40/40`} alt="" style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover', flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 600, fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.title}</p>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>by {song.artist?.displayName || song.artistName}</p>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                  <button onClick={() => approveSong(song._id)} title="Approve" style={{ background: 'rgba(29,185,84,0.15)', border: '1px solid var(--accent)', color: 'var(--accent)', width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.color = '#000'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(29,185,84,0.15)'; e.currentTarget.style.color = 'var(--accent)'; }}>
                    <FaCheckCircle size={13} />
                  </button>
                  <button onClick={() => rejectSong(song._id)} title="Reject" style={{ background: 'rgba(255,68,68,0.15)', border: '1px solid #ff4444', color: '#ff4444', width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#ff4444'; e.currentTarget.style.color = '#fff'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,68,68,0.15)'; e.currentTarget.style.color = '#ff4444'; }}>
                    <FaTimesCircle size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Recent Activity */}
        <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border)' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontWeight: 700, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FaClock color="var(--accent-violet)" /> Recent Activity
            </h2>
            <Link to="/admin/activity" style={{ fontSize: '13px', color: 'var(--text-secondary)', textDecoration: 'none' }}>View all</Link>
          </div>
          {(data?.recentActivity || []).slice(0, 8).map(act => (
            <div key={act._id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 20px', borderBottom: '1px solid var(--border)' }}>
              <img src={act.user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${act.user?.username}`} alt="" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <strong>{act.user?.displayName || act.user?.username}</strong>
                  <span style={{ color: 'var(--text-secondary)' }}> · {act.type.replace(/_/g, ' ')}</span>
                </p>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(act.createdAt).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Songs */}
      {data?.topSongs?.length > 0 && (
        <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border)', marginTop: '24px' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
            <h2 style={{ fontWeight: 700, fontSize: '16px' }}>🏆 Top Songs by Plays</h2>
          </div>
          {data.topSongs.map((song, i) => (
            <div key={song._id} style={{ display: 'grid', gridTemplateColumns: '32px 1fr auto auto', gap: '12px', padding: '12px 20px', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 700, fontSize: '14px' }}>{i + 1}</span>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontWeight: 600, fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.title}</p>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>by {song.artist?.displayName || 'Unknown'}</p>
              </div>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{song.plays?.toLocaleString()} plays</span>
              <span style={{ fontSize: '13px', color: '#ef5350' }}>{song.likes} ♥</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
