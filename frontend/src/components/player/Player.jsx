import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaPlay, FaPause, FaStepForward, FaStepBackward, FaRandom, FaRedo, FaVolumeUp, FaVolumeMute, FaVolumeDown, FaHeart, FaRegHeart, FaList, FaExpand } from 'react-icons/fa';
import { MdRepeatOne, MdRepeat } from 'react-icons/md';
import usePlayerStore from '../../store/playerStore';
import useAuthStore from '../../store/authStore';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function Player({ audioRef }) {
  const {
    currentSong, isPlaying, volume, muted, progress, duration, shuffle, repeat,
    togglePlay, nextSong, prevSong, setVolume, toggleMute, setProgress, setDuration,
    setCurrentProgress, setAudioRef, formatTime
  } = usePlayerStore();
  const { user } = useAuthStore();
  const [liked, setLiked] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const progressBarRef = useRef(null);

  useEffect(() => {
    if (audioRef) setAudioRef(audioRef);
  }, [audioRef]);

  useEffect(() => {
    const audio = audioRef?.current;
    if (!audio) return;
    if (currentSong) {
      const src = currentSong.audioFile?.startsWith('http') ? currentSong.audioFile : currentSong.audioFile;
      audio.src = src;
      audio.volume = volume;
      audio.play().catch(console.error);
    }
  }, [currentSong?._id]);

  useEffect(() => {
    const audio = audioRef?.current;
    if (!audio) return;
    if (isPlaying) audio.play().catch(() => {});
    else audio.pause();
  }, [isPlaying]);

  useEffect(() => {
    const audio = audioRef?.current;
    if (!audio) return;
    const updateProgress = () => { if (!isDragging) setCurrentProgress(audio.currentTime); };
    const updateDuration = () => setDuration(audio.duration);
    const onEnded = () => { usePlayerStore.getState().repeat === 'one' ? audio.play() : nextSong(); };
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', onEnded);
    };
  }, [audioRef, isDragging]);

  useEffect(() => {
    if (currentSong && user) {
      setLiked(user.likedSongs?.includes(currentSong._id));
    }
  }, [currentSong, user]);

  const handleProgressClick = (e) => {
    if (!progressBarRef.current || !duration) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    setProgress(pct * duration);
  };

  const handleLike = async () => {
    if (!user) return toast.error('Log in to like songs');
    try {
      const { data } = await api.post(`/songs/${currentSong._id}/like`);
      setLiked(data.liked);
    } catch (_) {}
  };

  const progressPct = duration ? (progress / duration) * 100 : 0;

  const playerStyle = {
    position: 'fixed', bottom: 0, left: 0, right: 0, height: '90px',
    background: '#181818', borderTop: '1px solid #282828',
    display: 'flex', alignItems: 'center', padding: '0 16px', gap: '16px', zIndex: 200
  };

  if (!currentSong) return (
    <div style={{ ...playerStyle, justifyContent: 'center' }}>
      <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>🎵 Pick a song to start listening</p>
    </div>
  );

  return (
    <div style={playerStyle}>
      {/* Song info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '280px', minWidth: '180px' }}>
        <img src={currentSong.coverImage || `https://picsum.photos/seed/${currentSong._id}/56/56`} alt=""
          style={{ width: '56px', height: '56px', borderRadius: '4px', objectFit: 'cover', flexShrink: 0 }} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <Link to={`/song/${currentSong._id}`} style={{ color: '#fff', textDecoration: 'none', fontSize: '14px', fontWeight: 600, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {currentSong.title}
          </Link>
          <p style={{ color: 'var(--text-secondary)', fontSize: '12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {currentSong.artistName}
          </p>
        </div>
        <button onClick={handleLike} style={{ background: 'none', border: 'none', color: liked ? 'var(--accent)' : 'var(--text-secondary)', cursor: 'pointer', flexShrink: 0, transition: 'color 0.15s' }}>
          {liked ? <FaHeart size={16} /> : <FaRegHeart size={16} />}
        </button>
      </div>

      {/* Controls */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', maxWidth: '600px', margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <button onClick={() => usePlayerStore.getState().toggleShuffle()} style={{ background: 'none', border: 'none', color: shuffle ? 'var(--accent)' : 'var(--text-secondary)', cursor: 'pointer', transition: 'color 0.15s' }}>
            <FaRandom size={16} />
          </button>
          <button onClick={prevSong} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '20px' }}>
            <FaStepBackward />
          </button>
          <button onClick={togglePlay} style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#fff', border: 'none', color: '#000', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 0.1s', fontSize: '16px' }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.06)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
            {isPlaying ? <FaPause /> : <FaPlay style={{ marginLeft: '2px' }} />}
          </button>
          <button onClick={nextSong} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '20px' }}>
            <FaStepForward />
          </button>
          <button onClick={() => usePlayerStore.getState().toggleRepeat()} style={{ background: 'none', border: 'none', color: repeat !== 'none' ? 'var(--accent)' : 'var(--text-secondary)', cursor: 'pointer', transition: 'color 0.15s' }}>
            {repeat === 'one' ? <MdRepeatOne size={20} /> : <MdRepeat size={20} />}
          </button>
        </div>
        {/* Progress */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '11px', minWidth: '36px', textAlign: 'right' }}>{formatTime(progress)}</span>
          <div ref={progressBarRef} className="progress-bar" style={{ flex: 1 }} onClick={handleProgressClick}>
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <span style={{ color: 'var(--text-secondary)', fontSize: '11px', minWidth: '36px' }}>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Volume */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '160px', justifyContent: 'flex-end' }}>
        <button onClick={toggleMute} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
          {muted || volume === 0 ? <FaVolumeMute size={16} /> : volume < 0.5 ? <FaVolumeDown size={16} /> : <FaVolumeUp size={16} />}
        </button>
        <input type="range" min="0" max="1" step="0.01" value={muted ? 0 : volume}
          onChange={e => setVolume(parseFloat(e.target.value))}
          style={{ width: '90px', accentColor: 'var(--accent)' }} />
      </div>
    </div>
  );
}
