import { FaTrash, FaRandom, FaList, FaPlay } from 'react-icons/fa';
import usePlayerStore from '../store/playerStore';
import { Link } from 'react-router-dom';

export default function Queue() {
  const { queue, queueIndex, currentSong, playSong, clearQueue, shuffle, toggleShuffle, formatTime } = usePlayerStore();

  const upNext = queue.slice(queueIndex + 1);
  const history = queue.slice(0, queueIndex);

  const fmt = (s) => { if (!s) return '--:--'; return `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`; };

  return (
    <div className="fade-in" style={{ padding: '32px', maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 900, marginBottom: '4px' }}>Queue</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{queue.length} songs in queue</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={toggleShuffle} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 18px', borderRadius: '100px', border: `1px solid ${shuffle ? 'var(--accent)' : 'var(--border)'}`, background: shuffle ? 'rgba(29,185,84,0.15)' : 'transparent', color: shuffle ? 'var(--accent)' : 'var(--text-secondary)', cursor: 'pointer', fontWeight: 600, fontSize: '13px', transition: 'all 0.2s' }}>
            <FaRandom size={12}/> Shuffle {shuffle ? 'On' : 'Off'}
          </button>
          {queue.length > 0 && (
            <button onClick={clearQueue} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 18px', borderRadius: '100px', border: '1px solid #ff444440', background: 'rgba(255,68,68,0.08)', color: '#ff6666', cursor: 'pointer', fontWeight: 600, fontSize: '13px', transition: 'all 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#ff4444'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#ff444440'}>
              <FaTrash size={11}/> Clear All
            </button>
          )}
        </div>
      </div>

      {!currentSong && queue.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 40px', color: 'var(--text-secondary)' }}>
          <div style={{ fontSize: '60px', marginBottom: '20px', opacity: 0.3 }}>🎵</div>
          <p style={{ fontSize: '20px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>Your queue is empty</p>
          <p style={{ marginBottom: '24px' }}>Add songs to your queue by playing them</p>
          <Link to="/discover" style={{ background: 'var(--accent)', color: '#000', padding: '12px 28px', borderRadius: '100px', textDecoration: 'none', fontWeight: 700 }}>Discover Music</Link>
        </div>
      ) : (
        <>
          {/* Now playing */}
          {currentSong && (
            <div style={{ marginBottom: '32px' }}>
              <p style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--accent)', marginBottom: '12px' }}>Now Playing</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '16px', background: 'rgba(29,185,84,0.08)', border: '1px solid rgba(29,185,84,0.2)', borderRadius: '12px' }}>
                <img src={currentSong.coverImage || `https://picsum.photos/seed/${currentSong._id}/56`} alt="" style={{ width: '56px', height: '56px', borderRadius: '8px', objectFit: 'cover' }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 700, fontSize: '15px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--accent)' }}>{currentSong.title}</p>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{currentSong.artistName}</p>
                </div>
                <div style={{ display: 'flex', gap: '3px', alignItems: 'flex-end', height: '20px' }}>
                  <div className="eq-bar"/><div className="eq-bar"/><div className="eq-bar"/>
                </div>
              </div>
            </div>
          )}

          {/* Up next */}
          {upNext.length > 0 && (
            <div style={{ marginBottom: '32px' }}>
              <p style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--text-muted)', marginBottom: '12px' }}>Up Next ({upNext.length})</p>
              <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', overflow: 'hidden' }}>
                {upNext.slice(0, 20).map((song, i) => (
                  <div key={`${song._id}-${i}`} onClick={() => playSong(song, queue)}
                    style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '12px 16px', borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <span style={{ color: 'var(--text-muted)', fontSize: '13px', minWidth: '20px', textAlign: 'center' }}>{i + 1}</span>
                    <img src={song.coverImage || `https://picsum.photos/seed/${song._id}/40`} alt="" style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover' }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 600, fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.title}</p>
                      <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{song.artistName}</p>
                    </div>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{fmt(song.duration)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* History */}
          {history.length > 0 && (
            <div>
              <p style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--text-muted)', marginBottom: '12px' }}>History</p>
              <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', overflow: 'hidden', opacity: 0.6 }}>
                {history.slice(-5).reverse().map((song, i) => (
                  <div key={`h-${song._id}-${i}`} onClick={() => playSong(song, queue)}
                    style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '12px 16px', borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.15s' }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.parentElement.style.opacity = '0.8'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.parentElement.style.opacity = '0.6'; }}>
                    <img src={song.coverImage || `https://picsum.photos/seed/${song._id}/40`} alt="" style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover', filter: 'grayscale(30%)' }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 600, fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{song.title}</p>
                      <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{song.artistName}</p>
                    </div>
                    <FaPlay size={11} color="var(--text-muted)" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
