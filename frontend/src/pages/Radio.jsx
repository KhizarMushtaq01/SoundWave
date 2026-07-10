import { useState, useEffect } from 'react';
// Radio.jsx - Update line 2
import { FaPlay, FaPause, FaHeart } from 'react-icons/fa';
import api from '../utils/api';
import usePlayerStore from '../store/playerStore';

const STATIONS = [
  { id: 'chill', name: 'Chill Vibes', desc: 'Relaxing beats for focused minds', emoji: '🌊', gradient: 'linear-gradient(135deg,#0f3443,#34e89e)', genre: 'electronic' },
  { id: 'hiphop', name: 'Hip-Hop Heat', desc: 'The hottest hip-hop right now', emoji: '🎤', gradient: 'linear-gradient(135deg,#fc4a1a,#f7b733)', genre: 'hip-hop' },
  { id: 'pop', name: 'Pop Hits', desc: 'Today\'s biggest pop anthems', emoji: '⭐', gradient: 'linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045)', genre: 'pop' },
  { id: 'rock', name: 'Rock Radio', desc: 'Classic and modern rock', emoji: '🎸', gradient: 'linear-gradient(135deg,#1a1a2e,#e94560)', genre: 'rock' },
  { id: 'jazz', name: 'Jazz Café', desc: 'Smooth jazz & soul', emoji: '🎷', gradient: 'linear-gradient(135deg,#2c3e50,#e67e22)', genre: 'jazz' },
  { id: 'electronic', name: 'Electronic Pulse', desc: 'Electronic, EDM & dance', emoji: '⚡', gradient: 'linear-gradient(135deg,#0f0c29,#302b63,#24243e)', genre: 'electronic' },
  { id: 'rb', name: 'R&B Soul', desc: 'Smooth R&B and soul music', emoji: '💜', gradient: 'linear-gradient(135deg,#4a0072,#ba68c8)', genre: 'r&b' },
  { id: 'classical', name: 'Classical Focus', desc: 'Timeless classical compositions', emoji: '🎻', gradient: 'linear-gradient(135deg,#1e3c72,#2a5298)', genre: 'classical' },
  { id: 'country', name: 'Country Roads', desc: 'Country & Americana sounds', emoji: '🤠', gradient: 'linear-gradient(135deg,#8B4513,#DEB887)', genre: 'country' },
];

export default function Radio() {
  const [activeStation, setActiveStation] = useState(null);
  const [stationSongs, setStationSongs] = useState({});
  const [loading, setLoading] = useState('');
  const { playSong, currentSong, isPlaying, togglePlay } = usePlayerStore();

  const playStation = async (station) => {
    if (activeStation?.id === station.id) { togglePlay(); return; }
    setLoading(station.id);
    try {
      if (!stationSongs[station.id]) {
        const { data } = await api.get(`/songs?genre=${station.genre}&sort=-plays&limit=30`);
        setStationSongs(s => ({ ...s, [station.id]: data.songs || [] }));
        if (data.songs?.length) { playSong(data.songs[0], data.songs); setActiveStation(station); }
      } else {
        playSong(stationSongs[station.id][0], stationSongs[station.id]); setActiveStation(station);
      }
    } catch (_) {}
    setLoading('');
  };

  const isStationActive = (station) => activeStation?.id === station.id && isPlaying;

  return (
    <div className="fade-in" style={{ padding: '0 0 32px' }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, #0d0d2b 0%, #121212 100%)', padding: '48px 32px 40px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(29,185,84,0.08) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(187,134,252,0.08) 0%, transparent 50%)' }} />
        <div style={{ position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
            <div style={{ fontSize: '48px', animation: 'float 3s ease-in-out infinite' }}>📻</div>
            <div>
              <h1 style={{ fontSize: 'clamp(28px,5vw,52px)', fontWeight: 900, marginBottom: '6px' }}>SoundWave Radio</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>Curated stations for every mood — always on, always fresh</p>
            </div>
          </div>
          {activeStation && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', background: 'rgba(29,185,84,0.15)', border: '1px solid rgba(29,185,84,0.3)', padding: '10px 16px', borderRadius: '100px' }}>
              <div style={{ display: 'flex', gap: '2px', alignItems: 'flex-end', height: '14px' }}>
                <div className="eq-bar"/><div className="eq-bar"/><div className="eq-bar"/>
              </div>
              <span style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '14px' }}>Now on: {activeStation.name}</span>
              {currentSong && <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>· {currentSong.title}</span>}
            </div>
          )}
        </div>
      </div>

      <div style={{ padding: '32px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
        {STATIONS.map(station => {
          const active = isStationActive(station);
          const isLoading = loading === station.id;
          return (
            <div key={station.id} onClick={() => playStation(station)}
              style={{ background: station.gradient, borderRadius: '16px', padding: '24px', cursor: 'pointer', position: 'relative', overflow: 'hidden', transition: 'transform 0.2s, box-shadow 0.2s', border: active ? '2px solid var(--accent)' : '2px solid transparent' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 16px 40px rgba(0,0,0,0.4)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}>
              {/* Decorative circles */}
              <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '100px', height: '100px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%' }} />
              <div style={{ position: 'absolute', bottom: '-20px', left: '-20px', width: '80px', height: '80px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%' }} />
              <div style={{ position: 'relative' }}>
                <div style={{ fontSize: '40px', marginBottom: '16px', display: 'block' }}>{station.emoji}</div>
                <h3 style={{ fontSize: '20px', fontWeight: 900, color: '#fff', marginBottom: '6px', textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>{station.name}</h3>
                <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '13px', lineHeight: 1.5, marginBottom: '20px' }}>{station.desc}</p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.5)', textTransform: 'capitalize', background: 'rgba(0,0,0,0.2)', padding: '4px 10px', borderRadius: '100px' }}>{station.genre}</span>
                  <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: active ? 'var(--accent)' : 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', boxShadow: active ? '0 4px 16px rgba(29,185,84,0.4)' : 'none' }}>
                    {isLoading ? (
                      <div style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.5)', borderTop: '2px solid #fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                    ) : active ? (
                      <FaPause color={active ? '#000' : '#fff'} size={16} />
                    ) : (
                      <FaPlay color="#fff" size={14} style={{ marginLeft: '2px' }} />
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
