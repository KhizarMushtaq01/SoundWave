import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaPlay, FaPause, FaHeart, FaRegHeart, FaEllipsisH, FaEdit, FaTrash } from 'react-icons/fa';
import api from '../utils/api';
import usePlayerStore from '../store/playerStore';
import useAuthStore from '../store/authStore';
import { SongRow } from '../components/ui/SongComponents';
import toast from 'react-hot-toast';

export default function PlaylistPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayerStore();
  const { user } = useAuthStore();
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);

  useEffect(() => {
    api.get(`/playlists/${id}`)
      .then(r => { setPlaylist(r.data.playlist); setFollowing(r.data.playlist.followers?.includes(user?._id)); setLoading(false); })
      .catch(() => { toast.error('Playlist not found'); navigate('/home'); });
  }, [id]);

  const songs = playlist?.songs?.map(s=>s.song).filter(Boolean) || [];
  const isOwner = user && playlist?.owner?._id === user._id;
  const isCurrentlyPlaying = songs.some(s => s._id === currentSong?._id) && isPlaying;

  const handlePlayPause = () => {
    if (songs.length === 0) return;
    if (isCurrentlyPlaying) togglePlay();
    else playSong(songs[0], songs);
  };

  const handleFollow = async () => {
    if (!user) return toast.error('Log in to follow playlists');
    try {
      const { data } = await api.post(`/playlists/${id}/follow`);
      setFollowing(data.following);
    } catch (_) {}
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this playlist?')) return;
    try {
      await api.delete(`/playlists/${id}`);
      toast.success('Playlist deleted');
      navigate('/library');
    } catch (_) { toast.error('Failed to delete'); }
  };

  const handleRemoveSong = async (songId) => {
    try {
      await api.delete(`/playlists/${id}/songs/${songId}`);
      setPlaylist(p => ({ ...p, songs: p.songs.filter(s => s.song?._id !== songId) }));
    } catch (_) {}
  };

  if (loading) return (
    <div style={{ padding:'32px' }}>
      <div style={{ display:'flex', gap:'24px', marginBottom:'32px' }}>
        <div className="skeleton" style={{ width:'220px', height:'220px', borderRadius:'8px', flexShrink:0 }} />
        <div style={{ flex:1, paddingTop:'40px' }}>
          <div className="skeleton" style={{ height:'48px', marginBottom:'12px', borderRadius:'8px', width:'60%' }} />
          <div className="skeleton" style={{ height:'16px', width:'40%', borderRadius:'4px' }} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ background:'linear-gradient(180deg, #2a3a2a 0%, var(--bg-primary) 100%)', padding:'32px 32px 24px' }}>
        <div style={{ display:'flex', alignItems:'flex-end', gap:'24px', maxWidth:'1200px' }}>
          <img src={playlist.coverImage||`https://picsum.photos/seed/${playlist._id}/220/220`} alt={playlist.name} style={{ width:'220px', height:'220px', borderRadius:'8px', objectFit:'cover', flexShrink:0, boxShadow:'0 8px 32px rgba(0,0,0,0.5)' }} />
          <div style={{ flex:1, minWidth:0 }}>
            <p style={{ fontSize:'12px', fontWeight:700, textTransform:'uppercase', letterSpacing:'1px', marginBottom:'8px' }}>Playlist</p>
            <h1 style={{ fontSize:'clamp(24px,4vw,56px)', fontWeight:900, lineHeight:1.1, marginBottom:'12px', overflow:'hidden', textOverflow:'ellipsis' }}>{playlist.name}</h1>
            {playlist.description && <p style={{ color:'var(--text-secondary)', marginBottom:'8px', fontSize:'14px' }}>{playlist.description}</p>}
            <p style={{ color:'var(--text-secondary)', fontSize:'13px' }}>
              <strong style={{color:'#fff'}}>{playlist.ownerName}</strong> · {songs.length} songs
              {playlist.followerCount > 0 && ` · ${playlist.followerCount} followers`}
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ padding:'24px 32px', display:'flex', alignItems:'center', gap:'20px' }}>
        <button onClick={handlePlayPause} style={{ width:'56px', height:'56px', borderRadius:'50%', background:'var(--accent)', border:'none', color:'#000', cursor:'pointer', fontSize:'20px', display:'flex', alignItems:'center', justifyContent:'center', transition:'transform 0.1s' }}
          onMouseEnter={e=>e.currentTarget.style.transform='scale(1.06)'}
          onMouseLeave={e=>e.currentTarget.style.transform='scale(1)'}>
          {isCurrentlyPlaying ? <FaPause/> : <FaPlay style={{marginLeft:'2px'}}/>}
        </button>
        {!isOwner && (
          <button onClick={handleFollow} style={{ background:'none', border:`1px solid ${following?'var(--accent)':'var(--border)'}`, color: following?'var(--accent)':'var(--text-secondary)', padding:'8px 20px', borderRadius:'100px', cursor:'pointer', fontWeight:600, fontSize:'14px', transition:'all 0.15s' }}>
            {following ? 'Following' : 'Follow'}
          </button>
        )}
        {isOwner && (
          <button onClick={handleDelete} style={{ background:'none', border:'1px solid #ff4444', color:'#ff4444', padding:'8px 20px', borderRadius:'100px', cursor:'pointer', fontWeight:600, fontSize:'14px', transition:'all 0.15s' }}>
            Delete
          </button>
        )}
      </div>

      {/* Songs */}
      <div style={{ padding:'0 32px', maxWidth:'1200px' }}>
        {songs.length === 0 ? (
          <div style={{ textAlign:'center', padding:'40px', color:'var(--text-secondary)' }}>
            <p style={{ fontSize:'18px', fontWeight:700, marginBottom:'8px' }}>This playlist is empty</p>
            <p>Add songs from the discover page</p>
          </div>
        ) : (
          <div style={{ background:'var(--bg-secondary)', borderRadius:'8px' }}>
            {songs.map((song, i) => (
              <div key={song._id} style={{ position:'relative' }}>
                <SongRow song={song} index={i} queue={songs} />
                {isOwner && (
                  <button onClick={()=>handleRemoveSong(song._id)} style={{ position:'absolute', right:'60px', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', color:'#ff4444', cursor:'pointer', opacity:0.7, fontSize:'12px', padding:'4px 8px' }}
                    title="Remove from playlist">✕</button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
