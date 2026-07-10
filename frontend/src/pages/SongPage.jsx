// SongPage.jsx - Add these default exports at the bottom of the file

import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FaPlay, FaPause, FaHeart, FaRegHeart, FaMusic } from 'react-icons/fa';
import api from '../utils/api';
import usePlayerStore from '../store/playerStore';
import useAuthStore from '../store/authStore';
import { SongRow } from '../components/ui/SongComponents';
import toast from 'react-hot-toast';

export function SongPageComponent() {
  const { id } = useParams();
  const [song, setSong] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayerStore();
  const { user } = useAuthStore();

  useEffect(() => {
    api.get(`/songs/${id}`).then(r => {
      setSong(r.data.song);
      setLiked(user?.likedSongs?.includes(r.data.song._id));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  const handleLike = async () => {
    if (!user) return toast.error('Log in to like songs');
    const { data } = await api.post(`/songs/${id}/like`);
    setLiked(data.liked);
    setSong(s => ({ ...s, likes: s.likes + (data.liked ? 1 : -1) }));
  };

  const isActive = currentSong?._id === id;

  if (loading) return <div style={{ padding:'32px', color:'var(--text-secondary)' }}>Loading...</div>;
  if (!song) return <div style={{ padding:'32px', color:'var(--text-secondary)' }}>Song not found</div>;

  return (
    <div className="fade-in">
      <div style={{ background:'linear-gradient(180deg, #1a3a2a 0%, var(--bg-primary) 100%)', padding:'32px 32px 24px' }}>
        <div style={{ display:'flex', gap:'24px', alignItems:'flex-end', maxWidth:'1000px' }}>
          <img src={song.coverImage||`https://picsum.photos/seed/${song._id}/240/240`} alt={song.title} style={{ width:'240px', height:'240px', borderRadius:'8px', objectFit:'cover', flexShrink:0, boxShadow:'0 8px 40px rgba(0,0,0,0.5)' }} />
          <div>
            <p style={{ fontSize:'12px', fontWeight:700, textTransform:'uppercase', letterSpacing:'1px', marginBottom:'8px' }}>Song</p>
            <h1 style={{ fontSize:'clamp(24px,4vw,52px)', fontWeight:900, marginBottom:'12px', lineHeight:1.1 }}>{song.title}</h1>
            <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'8px' }}>
              <Link to={`/artist/${song.artist?._id}`} style={{ display:'flex', alignItems:'center', gap:'8px', textDecoration:'none' }}>
                <img src={song.artist?.avatar||`https://api.dicebear.com/7.x/initials/svg?seed=${song.artist?.username}`} alt="" style={{ width:'24px', height:'24px', borderRadius:'50%' }} />
                <span style={{ color:'#fff', fontWeight:700, fontSize:'14px' }}
                  onMouseEnter={e=>e.target.style.textDecoration='underline'} onMouseLeave={e=>e.target.style.textDecoration='none'}>
                  {song.artistName}
                </span>
              </Link>
              {song.genre?.length > 0 && <><span style={{color:'var(--text-muted)'}}>·</span><span style={{color:'var(--text-secondary)', fontSize:'14px'}}>{song.genre.join(', ')}</span></>}
            </div>
            <p style={{ color:'var(--text-secondary)', fontSize:'13px' }}>{song.plays?.toLocaleString()} plays · {song.likes} likes</p>
          </div>
        </div>
      </div>
      <div style={{ padding:'24px 32px', display:'flex', gap:'20px', alignItems:'center' }}>
        <button onClick={()=>isActive?togglePlay():playSong(song, [song])} style={{ width:'56px', height:'56px', borderRadius:'50%', background:'var(--accent)', border:'none', color:'#000', cursor:'pointer', fontSize:'20px', display:'flex', alignItems:'center', justifyContent:'center' }}>
          {isActive&&isPlaying ? <FaPause/> : <FaPlay style={{marginLeft:'2px'}}/>}
        </button>
        <button onClick={handleLike} style={{ background:'none', border:'none', color:liked?'var(--accent)':'var(--text-secondary)', cursor:'pointer', fontSize:'24px', transition:'color 0.15s' }}>
          {liked ? <FaHeart/> : <FaRegHeart/>}
        </button>
      </div>
      {song.lyrics && (
        <div style={{ padding:'0 32px 32px', maxWidth:'700px' }}>
          <h3 style={{ fontWeight:900, marginBottom:'16px', fontSize:'18px' }}>Lyrics</h3>
          <pre style={{ color:'var(--text-secondary)', fontSize:'16px', lineHeight:'1.8', fontFamily:'inherit', whiteSpace:'pre-wrap' }}>{song.lyrics}</pre>
        </div>
      )}
    </div>
  );
}

export function AlbumPageComponent() {
  const { id } = useParams();
  const [album, setAlbum] = useState(null);
  const [loading, setLoading] = useState(true);
  const { playSong } = usePlayerStore();

  useEffect(() => {
    api.get(`/albums/${id}`).then(r => { setAlbum(r.data.album); setLoading(false); }).catch(()=>setLoading(false));
  }, [id]);

  if (loading) return <div style={{ padding:'32px', color:'var(--text-secondary)' }}>Loading...</div>;
  if (!album) return <div style={{ padding:'32px' }}>Album not found</div>;

  return (
    <div className="fade-in">
      <div style={{ background:'linear-gradient(180deg, #2a2a3a 0%, var(--bg-primary) 100%)', padding:'32px 32px 24px' }}>
        <div style={{ display:'flex', gap:'24px', alignItems:'flex-end' }}>
          <img src={album.coverImage||`https://picsum.photos/seed/${album._id}/220/220`} alt={album.title} style={{ width:'220px', height:'220px', borderRadius:'8px', objectFit:'cover', flexShrink:0, boxShadow:'0 8px 32px rgba(0,0,0,0.5)' }} />
          <div>
            <p style={{ fontSize:'12px', fontWeight:700, textTransform:'uppercase', letterSpacing:'1px', marginBottom:'8px' }}>{album.type||'Album'}</p>
            <h1 style={{ fontSize:'clamp(24px,4vw,52px)', fontWeight:900, marginBottom:'12px' }}>{album.title}</h1>
            <p style={{ color:'var(--text-secondary)', fontSize:'14px' }}>
              <Link to={`/artist/${album.artist?._id}`} style={{ color:'#fff', fontWeight:700, textDecoration:'none' }}>{album.artistName}</Link>
              {album.releaseDate && ` · ${new Date(album.releaseDate).getFullYear()}`}
              {` · ${album.songs?.length||0} songs`}
            </p>
          </div>
        </div>
      </div>
      <div style={{ padding:'24px 32px' }}>
        <button onClick={()=>album.songs?.length&&playSong(album.songs[0], album.songs)} style={{ width:'56px', height:'56px', borderRadius:'50%', background:'var(--accent)', border:'none', color:'#000', cursor:'pointer', fontSize:'20px', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'24px' }}>
          <FaPlay style={{marginLeft:'2px'}}/>
        </button>
        <div style={{ background:'var(--bg-secondary)', borderRadius:'8px' }}>
          {(album.songs||[]).map((s,i) => <SongRow key={s._id} song={s} index={i} queue={album.songs}/>)}
        </div>
      </div>
    </div>
  );
}

export function ArtistPageComponent() {
  const { id } = useParams();
  const [artist, setArtist] = useState(null);
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const { user } = useAuthStore();
  const { playSong } = usePlayerStore();

  useEffect(() => {
    api.get(`/artists/${id}`).then(r => {
      setArtist(r.data.artist);
      setSongs(r.data.songs||[]);
      setFollowing(r.data.artist.followers?.includes(user?._id));
      setLoading(false);
    }).catch(()=>setLoading(false));
  }, [id]);

  const handleFollow = async () => {
    if (!user) return toast.error('Log in to follow artists');
    await api.post(`/users/follow/${id}`);
    setFollowing(f => !f);
  };

  if (loading) return <div style={{ padding:'32px', color:'var(--text-secondary)' }}>Loading...</div>;
  if (!artist) return <div style={{ padding:'32px' }}>Artist not found</div>;

  return (
    <div className="fade-in">
      <div style={{ background:'linear-gradient(180deg, #1a1a2e 0%, var(--bg-primary) 100%)', padding:'48px 32px 32px' }}>
        <div style={{ display:'flex', gap:'24px', alignItems:'center' }}>
          <img src={artist.avatar||`https://api.dicebear.com/7.x/initials/svg?seed=${artist.username}`} alt={artist.displayName} style={{ width:'160px', height:'160px', borderRadius:'50%', objectFit:'cover', border:'4px solid rgba(255,255,255,0.1)', boxShadow:'0 8px 32px rgba(0,0,0,0.5)' }} />
          <div>
            <p style={{ fontSize:'12px', fontWeight:700, textTransform:'uppercase', letterSpacing:'2px', marginBottom:'8px', color:'var(--accent)' }}>Artist</p>
            <h1 style={{ fontSize:'clamp(28px,5vw,64px)', fontWeight:900, lineHeight:1.1, marginBottom:'12px' }}>{artist.displayName||artist.username}</h1>
            <p style={{ color:'var(--text-secondary)', fontSize:'14px', marginBottom:'16px' }}>{(artist.followers?.length||0).toLocaleString()} followers</p>
            {artist.bio && <p style={{ color:'var(--text-secondary)', fontSize:'14px', maxWidth:'500px' }}>{artist.bio}</p>}
          </div>
        </div>
      </div>
      <div style={{ padding:'24px 32px', display:'flex', gap:'16px', alignItems:'center' }}>
        {songs.length > 0 && (
          <button onClick={()=>playSong(songs[0], songs)} style={{ width:'56px', height:'56px', borderRadius:'50%', background:'var(--accent)', border:'none', color:'#000', cursor:'pointer', fontSize:'20px', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <FaPlay style={{marginLeft:'2px'}}/>
          </button>
        )}
        {user?._id !== id && (
          <button onClick={handleFollow} style={{ padding:'8px 24px', borderRadius:'100px', border:`1px solid ${following?'var(--accent)':'var(--border)'}`, background:'none', color:following?'var(--accent)':'#fff', cursor:'pointer', fontWeight:700, fontSize:'14px', transition:'all 0.15s' }}>
            {following ? 'Following' : 'Follow'}
          </button>
        )}
      </div>
      {songs.length > 0 && (
        <div style={{ padding:'0 32px 32px' }}>
          <h2 style={{ fontWeight:900, fontSize:'22px', marginBottom:'16px' }}>Popular</h2>
          <div style={{ background:'var(--bg-secondary)', borderRadius:'8px' }}>
            {songs.map((s,i) => <SongRow key={s._id} song={s} index={i} queue={songs}/>)}
          </div>
        </div>
      )}
    </div>
  );
}

// Default exports for the routes
export default SongPageComponent;
export { AlbumPageComponent as AlbumPage };
export { ArtistPageComponent as ArtistPage };