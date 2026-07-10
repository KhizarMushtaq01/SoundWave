import { useEffect, useState } from 'react';
import { FaHeart, FaClock, FaPlay } from 'react-icons/fa';
import api from '../../utils/api';
import { SongRow } from '../../components/ui/SongComponents';
import usePlayerStore from '../../store/playerStore';

export function LikedSongs() {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { playSong } = usePlayerStore();

  useEffect(() => {
    api.get('/users/liked-songs').then(r=>{setSongs(r.data.songs||[]);setLoading(false);}).catch(()=>setLoading(false));
  }, []);

  return (
    <div className="fade-in">
      <div style={{ background:'linear-gradient(135deg, #4a0080 0%, #121212 100%)', padding:'48px 32px 32px', marginBottom:'24px' }}>
        <div style={{ display:'flex', alignItems:'flex-end', gap:'24px' }}>
          <div style={{ width:'220px', height:'220px', background:'linear-gradient(135deg, #9c27b0, #3f51b5)', borderRadius:'8px', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, boxShadow:'0 8px 32px rgba(0,0,0,0.5)' }}>
            <FaHeart color="#fff" size={60}/>
          </div>
          <div>
            <p style={{ fontSize:'12px', fontWeight:700, textTransform:'uppercase', letterSpacing:'1px', marginBottom:'8px' }}>Playlist</p>
            <h1 style={{ fontSize:'clamp(32px,5vw,64px)', fontWeight:900, lineHeight:1.1, marginBottom:'12px' }}>Liked Songs</h1>
            <p style={{ color:'var(--text-secondary)', fontSize:'14px' }}>{songs.length} songs</p>
          </div>
        </div>
      </div>
      <div style={{ padding:'0 32px' }}>
        {songs.length > 0 && (
          <div style={{ marginBottom:'24px' }}>
            <button onClick={()=>playSong(songs[0], songs)} style={{ width:'56px', height:'56px', borderRadius:'50%', background:'var(--accent)', border:'none', color:'#000', cursor:'pointer', fontSize:'20px', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <FaPlay style={{marginLeft:'2px'}}/>
            </button>
          </div>
        )}
        {loading ? <p style={{color:'var(--text-secondary)'}}>Loading...</p> : songs.length === 0 ? (
          <div style={{ textAlign:'center', padding:'40px', color:'var(--text-secondary)' }}>
            <p style={{ fontSize:'18px', fontWeight:700, marginBottom:'8px' }}>Songs you like will appear here</p>
            <p>Save songs by pressing the heart icon</p>
          </div>
        ) : (
          <div style={{ background:'var(--bg-secondary)', borderRadius:'8px' }}>
            {songs.map((s,i) => <SongRow key={s._id} song={s} index={i} queue={songs}/>)}
          </div>
        )}
      </div>
    </div>
  );
}

export function RecentlyPlayed() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { playSong } = usePlayerStore();

  useEffect(() => {
    api.get('/users/recently-played').then(r=>{setItems(r.data.recentlyPlayed||[]);setLoading(false);}).catch(()=>setLoading(false));
  }, []);

  const songs = items.map(i=>i.song).filter(Boolean);

  return (
    <div className="fade-in" style={{ padding:'24px 32px', maxWidth:'1200px' }}>
      <div style={{ display:'flex', alignItems:'center', gap:'16px', marginBottom:'28px' }}>
        <FaClock size={28} color="var(--accent)"/>
        <h1 style={{ fontSize:'32px', fontWeight:900 }}>Recently Played</h1>
      </div>
      {loading ? <p style={{color:'var(--text-secondary)'}}>Loading...</p> : songs.length === 0 ? (
        <div style={{ textAlign:'center', padding:'40px', color:'var(--text-secondary)' }}>
          <FaClock size={40} style={{ marginBottom:'12px', opacity:0.3 }}/>
          <p style={{ fontSize:'18px', fontWeight:700, marginBottom:'8px' }}>No listening history yet</p>
          <p>Start listening to see your history here</p>
        </div>
      ) : (
        <div style={{ background:'var(--bg-secondary)', borderRadius:'8px' }}>
          {songs.map((s,i) => <SongRow key={`${s._id}-${i}`} song={s} index={i} queue={songs}/>)}
        </div>
      )}
    </div>
  );
}

export default LikedSongs;
