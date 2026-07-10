import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaPlay, FaPause, FaHeart, FaRegHeart, FaEllipsisH } from 'react-icons/fa';
import usePlayerStore from '../../store/playerStore';
import useAuthStore from '../../store/authStore';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export function SongCard({ song, queue, showArtist = true }) {
  const { playSong, currentSong, isPlaying } = usePlayerStore();
  const { user } = useAuthStore();
  const [hovered, setHovered] = useState(false);
  const isActive = currentSong?._id === song._id;

  const handlePlay = (e) => {
    e.preventDefault();
    playSong(song, queue);
  };

  return (
    <div className="music-card" onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}
      style={{ background:'var(--bg-secondary)', borderRadius:'8px', padding:'16px', position:'relative', transition:'background 0.2s' }}
      onClick={()=>playSong(song, queue)}>
      <div style={{ position:'relative', marginBottom:'16px' }}>
        <img src={song.coverImage || `https://picsum.photos/seed/${song._id}/200/200`} alt={song.title}
          style={{ width:'100%', aspectRatio:'1', borderRadius:'6px', objectFit:'cover', display:'block' }} />
        {(hovered || isActive) && (
          <button onClick={handlePlay} style={{ position:'absolute', bottom:'8px', right:'8px', width:'48px', height:'48px', borderRadius:'50%', background:'var(--accent)', border:'none', color:'#000', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'18px', boxShadow:'0 4px 12px rgba(0,0,0,0.5)', transition:'transform 0.1s, opacity 0.2s', animation: hovered ? 'slideUp 0.2s ease' : 'none' }}
            onMouseEnter={e=>e.currentTarget.style.transform='scale(1.06)'}
            onMouseLeave={e=>e.currentTarget.style.transform='scale(1)'}>
            {isActive && isPlaying ? <FaPause /> : <FaPlay style={{marginLeft:'2px'}} />}
          </button>
        )}
        {isActive && isPlaying && (
          <div style={{ position:'absolute', top:'8px', left:'8px', display:'flex', gap:'2px', alignItems:'flex-end', height:'16px' }}>
            <div className="eq-bar" style={{animationDelay:'0s'}} /><div className="eq-bar" style={{animationDelay:'0.15s'}} /><div className="eq-bar" style={{animationDelay:'0.3s'}} />
          </div>
        )}
      </div>
      <p style={{ fontWeight:600, fontSize:'14px', color: isActive ? 'var(--accent)' : 'var(--text-primary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', marginBottom:'4px' }}>{song.title}</p>
      {showArtist && <p style={{ fontSize:'13px', color:'var(--text-secondary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{song.artistName}</p>}
    </div>
  );
}

export function SongRow({ song, index, queue, showAlbum = false }) {
  const { playSong, currentSong, isPlaying } = usePlayerStore();
  const { user } = useAuthStore();
  const [hovered, setHovered] = useState(false);
  const [liked, setLiked] = useState(user?.likedSongs?.includes(song._id));
  const isActive = currentSong?._id === song._id;

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!user) return toast.error('Log in to like songs');
    try {
      const { data } = await api.post(`/songs/${song._id}/like`);
      setLiked(data.liked);
    } catch (_) {}
  };

  const fmt = (s) => {
    if (!s) return '--:--';
    const m = Math.floor(s/60), sec = Math.floor(s%60);
    return `${m}:${sec.toString().padStart(2,'0')}`;
  };

  return (
    <div className="track-row" onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)}
      onClick={()=>playSong(song, queue)}
      style={{ display:'grid', gridTemplateColumns:'40px 1fr auto auto', alignItems:'center', gap:'16px', padding:'8px 16px', borderRadius:'6px', background: isActive ? 'rgba(29,185,84,0.08)' : 'transparent' }}>
      <div style={{ textAlign:'center', fontSize:'14px', color: isActive ? 'var(--accent)' : 'var(--text-secondary)' }}>
        {isActive && isPlaying ? (
          <div style={{ display:'flex', gap:'2px', alignItems:'flex-end', height:'16px', justifyContent:'center' }}>
            <div className="eq-bar" /><div className="eq-bar" /><div className="eq-bar" />
          </div>
        ) : hovered ? <FaPlay size={12} style={{color:'#fff'}} /> : (index !== undefined ? index + 1 : <FaPlay size={12}/>)}
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:'12px', minWidth:0 }}>
        <img src={song.coverImage || `https://picsum.photos/seed/${song._id}/40/40`} alt="" style={{ width:'40px', height:'40px', borderRadius:'4px', objectFit:'cover', flexShrink:0 }} />
        <div style={{ minWidth:0 }}>
          <p style={{ fontWeight:600, fontSize:'14px', color: isActive ? 'var(--accent)' : 'var(--text-primary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{song.title}</p>
          <Link to={`/artist/${song.artist?._id || song.artist}`} onClick={e=>e.stopPropagation()} style={{ fontSize:'13px', color:'var(--text-secondary)', textDecoration:'none', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', display:'block' }} onMouseEnter={e=>e.target.style.color='#fff'} onMouseLeave={e=>e.target.style.color='var(--text-secondary)'}>
            {song.artistName}
          </Link>
        </div>
      </div>
      <button onClick={handleLike} style={{ background:'none', border:'none', color: liked ? 'var(--accent)' : (hovered ? '#fff' : 'transparent'), cursor:'pointer', transition:'color 0.15s', padding:'4px' }}>
        {liked ? <FaHeart size={14}/> : <FaRegHeart size={14}/>}
      </button>
      <span style={{ color:'var(--text-secondary)', fontSize:'13px', minWidth:'40px', textAlign:'right' }}>{fmt(song.duration)}</span>
    </div>
  );
}
