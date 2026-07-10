import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaEdit, FaTrash, FaPlay, FaEye, FaEyeSlash, FaUpload } from 'react-icons/fa';
import api from '../../utils/api';
import useAuthStore from '../../store/authStore';
import usePlayerStore from '../../store/playerStore';
import toast from 'react-hot-toast';

export default function MyMusic() {
  const { user } = useAuthStore();
  const { playSong } = usePlayerStore();
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!user) return;
    api.get(`/songs/artist/${user._id}?all=true`)
      .then(r => { setSongs(r.data.songs || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [user]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this song permanently?')) return;
    try {
      await api.delete(`/songs/${id}`);
      setSongs(s => s.filter(x => x._id !== id));
      toast.success('Song deleted');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete');
    }
  };

  const fmt = (s) => {
    if (!s) return '--:--';
    const m = Math.floor(s / 60), sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const filtered = songs.filter(s => {
    if (filter === 'approved') return s.isApproved;
    if (filter === 'pending') return !s.isApproved;
    if (filter === 'private') return !s.isPublic;
    return true;
  });

  return (
    <div className="fade-in" style={{ padding: '32px', maxWidth: '1100px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 900, marginBottom: '4px' }}>My Music</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{songs.length} songs total</p>
        </div>
        <Link to="/upload" style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--accent)', color: '#000', padding: '12px 24px', borderRadius: '100px', textDecoration: 'none', fontWeight: 700, fontSize: '14px' }}>
          <FaUpload size={13} /> Upload New
        </Link>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        {[['all', 'All'], ['approved', 'Live'], ['pending', 'Pending Review'], ['private', 'Private']].map(([val, lbl]) => (
          <button key={val} onClick={() => setFilter(val)} style={{ padding: '8px 18px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '13px', transition: 'all 0.15s', background: filter === val ? (val === 'pending' ? '#ffa500' : val === 'approved' ? 'var(--accent)' : '#fff') : 'var(--bg-secondary)', color: filter === val ? '#000' : 'var(--text-secondary)' }}>
            {lbl}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: '72px', borderRadius: '8px' }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎵</div>
          <p style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>No songs here</p>
          <p style={{ marginBottom: '24px' }}>Upload your first track to get started</p>
          <Link to="/upload" style={{ background: 'var(--accent)', color: '#000', padding: '12px 28px', borderRadius: '100px', textDecoration: 'none', fontWeight: 700 }}>Upload Song</Link>
        </div>
      ) : (
        <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', overflow: 'hidden' }}>
          {/* Header */}
          <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr 100px 80px 80px 120px', gap: '12px', padding: '12px 20px', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
            <span>#</span><span>Title</span><span style={{ textAlign: 'center' }}>Status</span><span style={{ textAlign: 'center' }}>Plays</span><span style={{ textAlign: 'center' }}>Likes</span><span style={{ textAlign: 'right' }}>Actions</span>
          </div>
          {filtered.map((song, i) => (
            <div key={song._id} style={{ display: 'grid', gridTemplateColumns: '40px 1fr 100px 80px 80px 120px', gap: '12px', padding: '12px 20px', borderBottom: '1px solid var(--border)', alignItems: 'center', transition: 'background 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <span style={{ color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center' }}>{i + 1}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                <img src={song.coverImage || `https://picsum.photos/seed/${song._id}/40/40`} alt="" style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover', flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontWeight: 600, fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.title}</p>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{song.genre?.join(', ') || 'No genre'} · {fmt(song.duration)}</p>
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ padding: '4px 10px', borderRadius: '100px', fontSize: '11px', fontWeight: 700, background: song.isApproved ? 'rgba(29,185,84,0.15)' : 'rgba(255,165,0,0.15)', color: song.isApproved ? 'var(--accent)' : '#ffa500' }}>
                  {song.isApproved ? 'Live' : 'Pending'}
                </span>
              </div>
              <span style={{ textAlign: 'center', fontSize: '14px', color: 'var(--text-secondary)' }}>{song.plays?.toLocaleString() || 0}</span>
              <span style={{ textAlign: 'center', fontSize: '14px', color: 'var(--text-secondary)' }}>{song.likes || 0}</span>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button onClick={() => playSong(song, filtered)} title="Play" style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '6px', borderRadius: '50%', transition: 'color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
                  <FaPlay size={12} />
                </button>
                <button onClick={() => handleDelete(song._id)} title="Delete" style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '6px', borderRadius: '50%', transition: 'color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#ff4444'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
                  <FaTrash size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
