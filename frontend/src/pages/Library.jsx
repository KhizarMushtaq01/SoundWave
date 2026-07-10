import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaPlus, FaHeart, FaClock, FaList } from 'react-icons/fa';
import api from '../utils/api';
import usePlayerStore from '../store/playerStore';
import { SongRow } from '../components/ui/SongComponents';

export default function Library() {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    api.get('/playlists/mine').then(r => { setPlaylists(r.data.playlists||[]); setLoading(false); }).catch(()=>setLoading(false));
  }, []);

  const createPlaylist = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      const { data } = await api.post('/playlists', { name: newName });
      setPlaylists(p => [data.playlist, ...p]);
      setNewName(''); setCreating(false);
    } catch (_) {}
  };

  return (
    <div className="fade-in" style={{ padding:'24px 32px', maxWidth:'1200px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'28px' }}>
        <h1 style={{ fontSize:'32px', fontWeight:900 }}>Your Library</h1>
        <button onClick={()=>setCreating(!creating)} style={{ display:'flex', alignItems:'center', gap:'8px', background:'var(--bg-secondary)', border:'1px solid var(--border)', color:'#fff', padding:'10px 20px', borderRadius:'100px', cursor:'pointer', fontWeight:600, fontSize:'14px', transition:'all 0.15s' }}
          onMouseEnter={e=>e.currentTarget.style.borderColor='#fff'} onMouseLeave={e=>e.currentTarget.style.borderColor='var(--border)'}>
          <FaPlus size={12}/> New Playlist
        </button>
      </div>

      {creating && (
        <form onSubmit={createPlaylist} style={{ background:'var(--bg-secondary)', borderRadius:'8px', padding:'20px', marginBottom:'24px', display:'flex', gap:'12px' }}>
          <input autoFocus value={newName} onChange={e=>setNewName(e.target.value)} placeholder="Playlist name..."
            style={{ flex:1, background:'var(--bg-primary)', border:'1px solid var(--border)', color:'var(--text-primary)', padding:'10px 14px', borderRadius:'8px', fontSize:'14px', outline:'none' }}
            onFocus={e=>e.target.style.borderColor='var(--accent)'} onBlur={e=>e.target.style.borderColor='var(--border)'} />
          <button type="submit" style={{ background:'var(--accent)', color:'#000', border:'none', padding:'10px 20px', borderRadius:'8px', fontWeight:700, cursor:'pointer' }}>Create</button>
          <button type="button" onClick={()=>setCreating(false)} style={{ background:'none', border:'1px solid var(--border)', color:'#fff', padding:'10px 20px', borderRadius:'8px', cursor:'pointer' }}>Cancel</button>
        </form>
      )}

      {/* Quick links */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px,1fr))', gap:'12px', marginBottom:'32px' }}>
        <Link to="/liked" style={{ display:'flex', alignItems:'center', gap:'16px', background:'linear-gradient(135deg, #4a0080, #1a1a4e)', borderRadius:'8px', padding:'16px', textDecoration:'none', transition:'opacity 0.15s' }}
          onMouseEnter={e=>e.currentTarget.style.opacity='0.85'} onMouseLeave={e=>e.currentTarget.style.opacity='1'}>
          <div style={{ width:'48px', height:'48px', background:'linear-gradient(135deg, #9c27b0, #3f51b5)', borderRadius:'6px', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <FaHeart color="#fff" size={20}/>
          </div>
          <div><p style={{ fontWeight:700, color:'#fff', fontSize:'15px' }}>Liked Songs</p><p style={{ fontSize:'12px', color:'rgba(255,255,255,0.6)' }}>Your favorites</p></div>
        </Link>
        <Link to="/recent" style={{ display:'flex', alignItems:'center', gap:'16px', background:'linear-gradient(135deg, #003a2e, #1a2e1a)', borderRadius:'8px', padding:'16px', textDecoration:'none', transition:'opacity 0.15s' }}
          onMouseEnter={e=>e.currentTarget.style.opacity='0.85'} onMouseLeave={e=>e.currentTarget.style.opacity='1'}>
          <div style={{ width:'48px', height:'48px', background:'linear-gradient(135deg, #1DB954, #006b35)', borderRadius:'6px', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <FaClock color="#fff" size={20}/>
          </div>
          <div><p style={{ fontWeight:700, color:'#fff', fontSize:'15px' }}>Recently Played</p><p style={{ fontSize:'12px', color:'rgba(255,255,255,0.6)' }}>Pick up where you left off</p></div>
        </Link>
      </div>

      <h2 style={{ fontSize:'20px', fontWeight:900, marginBottom:'16px' }}>Playlists</h2>
      {loading ? <p style={{ color:'var(--text-secondary)' }}>Loading...</p> : playlists.length === 0 ? (
        <div style={{ textAlign:'center', padding:'40px', color:'var(--text-secondary)' }}>
          <FaList size={40} style={{ marginBottom:'12px', opacity:0.3 }}/>
          <p style={{ fontWeight:700, marginBottom:'8px' }}>No playlists yet</p>
          <p style={{ fontSize:'14px' }}>Create your first playlist above</p>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(160px,1fr))', gap:'16px' }}>
          {playlists.map(pl => (
            <Link key={pl._id} to={`/playlist/${pl._id}`} className="music-card" style={{ textDecoration:'none', background:'var(--bg-secondary)', borderRadius:'8px', padding:'16px', display:'block' }}>
              <img src={pl.coverImage||`https://picsum.photos/seed/${pl._id}/200/200`} alt={pl.name} style={{ width:'100%', aspectRatio:'1', borderRadius:'6px', objectFit:'cover', marginBottom:'10px' }} />
              <p style={{ fontWeight:600, fontSize:'14px', color:'var(--text-primary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{pl.name}</p>
              <p style={{ fontSize:'12px', color:'var(--text-secondary)', marginTop:'4px' }}>{pl.songs?.length||0} songs</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
