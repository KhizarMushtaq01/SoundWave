import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { SongCard } from '../components/ui/SongComponents';
import usePlayerStore from '../store/playerStore';

const GENRE_DATA = [
  { name:'pop', emoji:'🌟', color:'#FF6B9D', bg:'linear-gradient(135deg,#FF6B9D,#c44569)' },
  { name:'rock', emoji:'🎸', color:'#e84393', bg:'linear-gradient(135deg,#2d1b69,#e84393)' },
  { name:'hip-hop', emoji:'🎤', color:'#FFA502', bg:'linear-gradient(135deg,#fc4a1a,#f7b733)' },
  { name:'r&b', emoji:'💜', color:'#BB86FC', bg:'linear-gradient(135deg,#4a0072,#ba68c8)' },
  { name:'electronic', emoji:'⚡', color:'#00d2ff', bg:'linear-gradient(135deg,#0f0c29,#00d2ff)' },
  { name:'jazz', emoji:'🎷', color:'#e67e22', bg:'linear-gradient(135deg,#2c3e50,#e67e22)' },
  { name:'classical', emoji:'🎻', color:'#74b9ff', bg:'linear-gradient(135deg,#1e3c72,#74b9ff)' },
  { name:'country', emoji:'🤠', color:'#DEB887', bg:'linear-gradient(135deg,#7B4F2A,#DEB887)' },
  { name:'latin', emoji:'💃', color:'#fd79a8', bg:'linear-gradient(135deg,#6c5ce7,#fd79a8)' },
  { name:'indie', emoji:'🌿', color:'#55efc4', bg:'linear-gradient(135deg,#134e5e,#55efc4)' },
  { name:'metal', emoji:'🤘', color:'#636e72', bg:'linear-gradient(135deg,#111,#636e72)' },
  { name:'folk', emoji:'🪕', color:'#b8860b', bg:'linear-gradient(135deg,#2d1b0e,#b8860b)' },
  { name:'blues', emoji:'🎺', color:'#4169e1', bg:'linear-gradient(135deg,#1a237e,#4169e1)' },
  { name:'reggae', emoji:'🌴', color:'#27ae60', bg:'linear-gradient(135deg,#005c32,#f9bf3b)' },
  { name:'soul', emoji:'🎙️', color:'#e17055', bg:'linear-gradient(135deg,#b92b27,#e17055)' },
  { name:'dance', emoji:'🪩', color:'#a29bfe', bg:'linear-gradient(135deg,#6c5ce7,#fd79a8)' },
];

export default function Genres() {
  const [selected, setSelected] = useState(null);
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(false);

  const selectGenre = async (genre) => {
    setSelected(genre);
    setLoading(true);
    try {
      const { data } = await api.get(`/songs?genre=${genre.name}&sort=-plays&limit=20`);
      setSongs(data.songs || []);
    } catch (_) {}
    setLoading(false);
  };

  return (
    <div className="fade-in" style={{ padding: '32px', maxWidth: '1400px' }}>
      {!selected ? (
        <>
          <h1 style={{ fontSize: '32px', fontWeight: 900, marginBottom: '8px' }}>Browse Genres</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Explore music by genre and mood</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px' }}>
            {GENRE_DATA.map(g => (
              <div key={g.name} onClick={() => selectGenre(g)}
                style={{ background: g.bg, borderRadius: '12px', padding: '24px 20px', cursor: 'pointer', position: 'relative', overflow: 'hidden', minHeight: '120px', transition: 'transform 0.2s, box-shadow 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.04)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.4)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = 'none'; }}>
                <div style={{ position: 'absolute', bottom: '-10px', right: '-10px', fontSize: '70px', opacity: 0.25, lineHeight: 1 }}>{g.emoji}</div>
                <span style={{ fontSize: '32px', display: 'block', marginBottom: '10px' }}>{g.emoji}</span>
                <p style={{ fontWeight: 900, fontSize: '17px', color: '#fff', textTransform: 'capitalize', textShadow: '0 2px 8px rgba(0,0,0,0.4)' }}>{g.name}</p>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <button onClick={() => setSelected(null)} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: '#fff', padding: '10px 20px', borderRadius: '100px', cursor: 'pointer', fontWeight: 600, fontSize: '13px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            ← All Genres
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px', padding: '24px', background: selected.bg, borderRadius: '16px' }}>
            <span style={{ fontSize: '52px' }}>{selected.emoji}</span>
            <div>
              <h1 style={{ fontSize: '36px', fontWeight: 900, textTransform: 'capitalize', color: '#fff' }}>{selected.name}</h1>
              <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>{songs.length} songs</p>
            </div>
          </div>
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px,1fr))', gap: '16px' }}>
              {Array(12).fill(0).map((_,i)=><div key={i} className="skeleton" style={{ aspectRatio:'1', borderRadius:'8px' }}/>)}
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px,1fr))', gap: '16px' }}>
              {songs.map(s => <SongCard key={s._id} song={s} queue={songs}/>)}
            </div>
          )}
        </>
      )}
    </div>
  );
}
