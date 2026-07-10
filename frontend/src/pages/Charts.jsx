import { useEffect, useState } from 'react';
// Charts.jsx - Update line 2
import { FaPlay, FaPause, FaFire, FaArrowUp, FaArrowDown, FaMinus } from 'react-icons/fa';
import { MdLeaderboard } from 'react-icons/md';
import api from '../utils/api';
import usePlayerStore from '../store/playerStore';
import { Link } from 'react-router-dom';

const CHART_TABS = [
  { id: 'trending', label: '🔥 Top 50', sort: '-plays' },
  { id: 'new', label: '✨ New Releases', sort: '-createdAt' },
  { id: 'liked', label: '❤️ Most Loved', sort: '-likes' },
];

const GENRES = ['pop','rock','hip-hop','r&b','electronic','jazz','classical','country','indie'];

export default function Charts() {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('trending');
  const [genre, setGenre] = useState('');
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayerStore();

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ sort: CHART_TABS.find(t=>t.id===tab)?.sort||'-plays', limit: 50 });
    if (genre) params.set('genre', genre);
    api.get(`/songs?${params}`)
      .then(r => { setSongs(r.data.songs||[]); setLoading(false); })
      .catch(() => setLoading(false));
  }, [tab, genre]);

  const isActive = (song) => currentSong?._id === song._id;

  return (
    <div className="fade-in" style={{ padding: '0 0 32px' }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, #1a0533 0%, #0d1f0d 50%, #121212 100%)', padding: '48px 32px 32px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(29,185,84,0.15) 0%, transparent 70%)' }} />
        <div style={{ position: 'absolute', bottom: '-40px', left: '20%', width: '200px', height: '200px', background: 'radial-gradient(circle, rgba(187,134,252,0.1) 0%, transparent 70%)' }} />
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '32px' }}>
          <div style={{ width: '72px', height: '72px', background: 'linear-gradient(135deg, #1DB954, #0f5c2a)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', boxShadow: '0 8px 32px rgba(29,185,84,0.3)' }}>
            <MdLeaderboard color="#fff" size={36} />
          </div>
          <div>
            <p style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: 'var(--accent)', marginBottom: '4px' }}>SoundWave</p>
            <h1 style={{ fontSize: 'clamp(28px,5vw,52px)', fontWeight: 900, lineHeight: 1.1 }}>Music Charts</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>Updated daily · {songs.length} tracks</p>
          </div>
        </div>

        {/* Chart tabs */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {CHART_TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ padding: '10px 20px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '14px', transition: 'all 0.2s', background: tab === t.id ? '#fff' : 'rgba(255,255,255,0.1)', color: tab === t.id ? '#000' : '#fff' }}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: '24px 32px', maxWidth: '900px' }}>
        {/* Genre filter */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '24px' }}>
          <button onClick={() => setGenre('')} style={{ padding: '6px 14px', borderRadius: '100px', border: `1px solid ${genre === '' ? '#fff' : 'var(--border)'}`, background: genre === '' ? '#fff' : 'transparent', color: genre === '' ? '#000' : 'var(--text-secondary)', cursor: 'pointer', fontSize: '12px', fontWeight: 600, transition: 'all 0.15s' }}>All</button>
          {GENRES.map(g => (
            <button key={g} onClick={() => setGenre(g)} style={{ padding: '6px 14px', borderRadius: '100px', border: `1px solid ${genre === g ? 'var(--accent)' : 'var(--border)'}`, background: genre === g ? 'rgba(29,185,84,0.15)' : 'transparent', color: genre === g ? 'var(--accent)' : 'var(--text-secondary)', cursor: 'pointer', fontSize: '12px', fontWeight: 600, transition: 'all 0.15s', textTransform: 'capitalize' }}>{g}</button>
          ))}
        </div>

        {loading ? (
          Array(10).fill(0).map((_,i) => (
            <div key={i} style={{ display: 'flex', gap: '16px', padding: '12px', marginBottom: '4px', alignItems: 'center' }}>
              <div className="skeleton" style={{ width: '24px', height: '16px', borderRadius: '4px' }} />
              <div className="skeleton" style={{ width: '48px', height: '48px', borderRadius: '6px', flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div className="skeleton" style={{ height: '14px', marginBottom: '6px', borderRadius: '4px', width: '60%' }} />
                <div className="skeleton" style={{ height: '12px', borderRadius: '4px', width: '40%' }} />
              </div>
              <div className="skeleton" style={{ width: '60px', height: '12px', borderRadius: '4px' }} />
            </div>
          ))
        ) : (
          songs.map((song, i) => (
            <div key={song._id} onClick={() => isActive(song) ? togglePlay() : playSong(song, songs)}
              style={{ display: 'grid', gridTemplateColumns: '36px 48px 1fr auto auto', gap: '16px', padding: '10px 12px', borderRadius: '8px', alignItems: 'center', cursor: 'pointer', transition: 'background 0.15s', background: isActive(song) ? 'rgba(29,185,84,0.08)' : 'transparent', marginBottom: '2px' }}
              onMouseEnter={e => e.currentTarget.style.background = isActive(song) ? 'rgba(29,185,84,0.12)' : 'var(--bg-hover)'}
              onMouseLeave={e => e.currentTarget.style.background = isActive(song) ? 'rgba(29,185,84,0.08)' : 'transparent'}>
              {/* Rank */}
              <div style={{ textAlign: 'center' }}>
                {isActive(song) && isPlaying ? (
                  <div style={{ display: 'flex', gap: '2px', justifyContent: 'center', alignItems: 'flex-end', height: '16px' }}>
                    <div className="eq-bar"/><div className="eq-bar"/><div className="eq-bar"/>
                  </div>
                ) : (
                  <span style={{ fontSize: i < 3 ? '18px' : '14px', fontWeight: 900, color: i === 0 ? '#FFD700' : i === 1 ? '#C0C0C0' : i === 2 ? '#CD7F32' : 'var(--text-muted)' }}>
                    {i < 3 ? ['🥇','🥈','🥉'][i] : i + 1}
                  </span>
                )}
              </div>
              {/* Cover */}
              <img src={song.coverImage || `https://picsum.photos/seed/${song._id}/48`} alt="" style={{ width: '48px', height: '48px', borderRadius: '6px', objectFit: 'cover' }} />
              {/* Info */}
              <div style={{ minWidth: 0 }}>
                <p style={{ fontWeight: 700, fontSize: '14px', color: isActive(song) ? 'var(--accent)' : 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.title}</p>
                <Link to={`/artist/${song.artist?._id}`} onClick={e => e.stopPropagation()} style={{ fontSize: '12px', color: 'var(--text-secondary)', textDecoration: 'none' }}
                  onMouseEnter={e => e.target.style.color = '#fff'} onMouseLeave={e => e.target.style.color = 'var(--text-secondary)'}>
                  {song.artistName}
                </Link>
              </div>
              {/* Plays */}
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{(song.plays||0).toLocaleString()}</p>
                <p style={{ fontSize: '10px', color: 'var(--text-muted)' }}>plays</p>
              </div>
              {/* Play btn */}
              <button onClick={e => { e.stopPropagation(); isActive(song) ? togglePlay() : playSong(song, songs); }} style={{ width: '36px', height: '36px', borderRadius: '50%', background: isActive(song) ? 'var(--accent)' : 'rgba(255,255,255,0.1)', border: 'none', color: isActive(song) ? '#000' : '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s', flexShrink: 0 }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.color = '#000'; }}
                onMouseLeave={e => { if (!isActive(song)) { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#fff'; } }}>
                {isActive(song) && isPlaying ? <FaPause size={12}/> : <FaPlay size={12} style={{marginLeft:'1px'}}/>}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
