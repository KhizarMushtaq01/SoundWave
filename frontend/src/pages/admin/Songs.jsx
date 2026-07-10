import { useEffect, useState } from 'react';
import { FaSearch, FaCheckCircle, FaTimesCircle, FaTrash, FaPlay } from 'react-icons/fa';
import api from '../../utils/api';
import usePlayerStore from '../../store/playerStore';
import toast from 'react-hot-toast';

export default function AdminSongs() {
  const { playSong } = usePlayerStore();
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchSongs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 25 });
      if (search) params.set('search', search);
      if (filter === 'approved') params.set('approved', 'true');
      if (filter === 'pending') params.set('approved', 'false');
      const { data } = await api.get(`/admin/songs?${params}`);
      setSongs(data.songs || []);
      setTotal(data.total || 0);
    } catch (_) { }
    setLoading(false);
  };

  useEffect(() => { fetchSongs(); }, [page, filter]);

  const approveSong = async (id) => {
    try {
      await api.post(`/admin/songs/${id}/approve`);
      setSongs(s => s.map(x => x._id === id ? { ...x, isApproved: true } : x));
      toast.success('Song approved! Artist notified by email.');
    } catch (_) { toast.error('Failed'); }
  };

  const rejectSong = async (id, title) => {
    const reason = window.prompt(`Reject "${title}"?\nReason (sent to artist):`);
    if (reason === null) return;
    try {
      await api.post(`/admin/songs/${id}/reject`, { reason });
      setSongs(s => s.filter(x => x._id !== id));
      setTotal(t => t - 1);
      toast.success('Song rejected. Artist notified by email.');
    } catch (_) { toast.error('Failed'); }
  };

  const deleteSong = async (id) => {
    if (!window.confirm('Permanently delete this song?')) return;
    try {
      await api.delete(`/songs/${id}`);
      setSongs(s => s.filter(x => x._id !== id));
      setTotal(t => t - 1);
      toast.success('Song deleted');
    } catch (_) { toast.error('Failed'); }
  };

  const fmt = (s) => {
    if (!s) return '--:--';
    return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  };

  return (
    <div className="fade-in" style={{ padding: '32px', maxWidth: '1300px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 900, marginBottom: '4px' }}>Song Management</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{total.toLocaleString()} songs total</p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <form onSubmit={e => { e.preventDefault(); setPage(1); fetchSongs(); }} style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <FaSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={13} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by title, artist..."
            style={{ width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '10px 12px 10px 34px', borderRadius: '8px', fontSize: '14px', outline: 'none' }}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'} />
        </form>
        <div style={{ display: 'flex', gap: '6px' }}>
          {[['all', 'All'], ['pending', 'Pending'], ['approved', 'Approved']].map(([val, lbl]) => (
            <button key={val} onClick={() => { setFilter(val); setPage(1); }} style={{ padding: '8px 16px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '13px', transition: 'all 0.15s', background: filter === val ? (val === 'pending' ? '#ffa500' : val === 'approved' ? 'var(--accent)' : '#fff') : 'var(--bg-secondary)', color: filter === val ? '#000' : 'var(--text-secondary)' }}>
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 80px 80px 80px 100px 120px', gap: '10px', padding: '12px 20px', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
          <span>Song</span><span>Artist</span><span style={{ textAlign: 'center' }}>Genre</span><span style={{ textAlign: 'center' }}>Plays</span><span style={{ textAlign: 'center' }}>Dur.</span><span style={{ textAlign: 'center' }}>Status</span><span style={{ textAlign: 'right' }}>Actions</span>
        </div>

        {loading ? Array(10).fill(0).map((_, i) => (
          <div key={i} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
            <div className="skeleton" style={{ height: '36px', borderRadius: '8px' }} />
          </div>
        )) : songs.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>No songs found</div>
        ) : songs.map(song => (
          <div key={song._id} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 80px 80px 80px 100px 120px', gap: '10px', padding: '12px 20px', borderBottom: '1px solid var(--border)', alignItems: 'center', transition: 'background 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
              <img src={song.coverImage || `https://picsum.photos/seed/${song._id}/36/36`} alt="" style={{ width: '36px', height: '36px', borderRadius: '4px', objectFit: 'cover', flexShrink: 0 }} />
              <p style={{ fontWeight: 600, fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.title}</p>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.artist?.displayName || song.artistName}</p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', textTransform: 'capitalize' }}>{song.genre?.[0] || '—'}</p>
            <p style={{ fontSize: '13px', textAlign: 'center', color: 'var(--text-secondary)' }}>{song.plays?.toLocaleString() || 0}</p>
            <p style={{ fontSize: '13px', textAlign: 'center', color: 'var(--text-secondary)' }}>{fmt(song.duration)}</p>
            <div style={{ textAlign: 'center' }}>
              <span style={{ padding: '4px 10px', borderRadius: '100px', fontSize: '11px', fontWeight: 700, background: song.isApproved ? 'rgba(29,185,84,0.15)' : 'rgba(255,165,0,0.15)', color: song.isApproved ? 'var(--accent)' : '#ffa500' }}>
                {song.isApproved ? 'Live' : 'Pending'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
              <button onClick={() => playSong(song)} title="Play" style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '5px', transition: 'color 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
                <FaPlay size={11} />
              </button>
              {!song.isApproved && (
                <button onClick={() => approveSong(song._id)} title="Approve" style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '5px', transition: 'color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
                  <FaCheckCircle size={13} />
                </button>
              )}
              <button onClick={() => rejectSong(song._id, song.title)} title="Reject" style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '5px', transition: 'color 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.color = '#ff4444'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
                <FaTimesCircle size={13} />
              </button>
              <button onClick={() => deleteSong(song._id)} title="Delete" style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '5px', transition: 'color 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.color = '#ff4444'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
                <FaTrash size={11} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {total > 25 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
          {page > 1 && <button onClick={() => setPage(p => p - 1)} style={{ padding: '8px 20px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: '#fff', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>Previous</button>}
          <span style={{ padding: '8px 16px', color: 'var(--text-secondary)', fontSize: '14px', alignSelf: 'center' }}>Page {page} of {Math.ceil(total / 25)}</span>
          {page < Math.ceil(total / 25) && <button onClick={() => setPage(p => p + 1)} style={{ padding: '8px 20px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: '#fff', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>Next</button>}
        </div>
      )}
    </div>
  );
}
