import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaPlay, FaFire, FaMusic, FaStar, FaHeadphones, FaChartLine } from 'react-icons/fa';
import { MdNewReleases } from 'react-icons/md';
import api from '../utils/api';
import usePlayerStore from '../store/playerStore';
import useAuthStore from '../store/authStore';
import { SongCard, SongRow } from '../components/ui/SongComponents';

const Section = ({ title, icon, children, link }) => (
  <div style={{ marginBottom: '32px' }}>
    <div style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      marginBottom: '16px',
      flexWrap: 'wrap',
      gap: '12px'
    }}>
      <h2 style={{ 
        fontSize: 'clamp(18px, 5vw, 22px)', 
        fontWeight: 900, 
        display: 'flex', 
        alignItems: 'center', 
        gap: '10px' 
      }}>
        {icon} {title}
      </h2>
      {link && (
        <Link 
          to={link} 
          style={{ 
            fontSize: '12px', 
            fontWeight: 600, 
            color: 'var(--text-secondary, #b3b3b3)', 
            textDecoration: 'none', 
            letterSpacing: '0.5px', 
            textTransform: 'uppercase',
            transition: 'color 0.2s'
          }}
          onMouseEnter={e => e.currentTarget.style.color = '#fff'} 
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary, #b3b3b3)'}
        >
          Show all
        </Link>
      )}
    </div>
    {children}
  </div>
);

const SkeletonCard = () => (
  <div style={{ 
    background: 'var(--bg-secondary, #1a1a1a)', 
    borderRadius: '8px', 
    padding: '12px',
    animation: 'pulse 1.5s ease-in-out infinite'
  }}>
    <div style={{ 
      width: '100%', 
      aspectRatio: '1', 
      borderRadius: '6px', 
      marginBottom: '12px',
      background: 'linear-gradient(90deg, #2a2a2a 25%, #333 50%, #2a2a2a 75%)',
      backgroundSize: '200% 100%',
      animation: 'shimmer 1.5s infinite'
    }} />
    <div style={{ 
      height: '14px', 
      marginBottom: '8px', 
      borderRadius: '4px',
      background: 'linear-gradient(90deg, #2a2a2a 25%, #333 50%, #2a2a2a 75%)',
      backgroundSize: '200% 100%',
      animation: 'shimmer 1.5s infinite'
    }} />
    <div style={{ 
      height: '12px', 
      width: '70%', 
      borderRadius: '4px',
      background: 'linear-gradient(90deg, #2a2a2a 25%, #333 50%, #2a2a2a 75%)',
      backgroundSize: '200% 100%',
      animation: 'shimmer 1.5s infinite'
    }} />
  </div>
);

const SkeletonRow = () => (
  <div style={{ 
    display: 'grid', 
    gridTemplateColumns: '40px 1fr auto', 
    gap: '12px', 
    padding: '12px 16px', 
    alignItems: 'center',
    animation: 'pulse 1.5s ease-in-out infinite'
  }}>
    <div style={{ 
      width: '40px', 
      height: '40px', 
      borderRadius: '4px',
      background: 'linear-gradient(90deg, #2a2a2a 25%, #333 50%, #2a2a2a 75%)',
      backgroundSize: '200% 100%',
      animation: 'shimmer 1.5s infinite'
    }} />
    <div>
      <div style={{ 
        height: '14px', 
        marginBottom: '6px', 
        borderRadius: '4px',
        background: 'linear-gradient(90deg, #2a2a2a 25%, #333 50%, #2a2a2a 75%)',
        backgroundSize: '200% 100%',
        animation: 'shimmer 1.5s infinite'
      }} />
      <div style={{ 
        height: '12px', 
        width: '60%', 
        borderRadius: '4px',
        background: 'linear-gradient(90deg, #2a2a2a 25%, #333 50%, #2a2a2a 75%)',
        backgroundSize: '200% 100%',
        animation: 'shimmer 1.5s infinite'
      }} />
    </div>
    <div style={{ 
      width: '40px', 
      height: '12px', 
      borderRadius: '4px',
      background: 'linear-gradient(90deg, #2a2a2a 25%, #333 50%, #2a2a2a 75%)',
      backgroundSize: '200% 100%',
      animation: 'shimmer 1.5s infinite'
    }} />
  </div>
);

export default function Home() {
  const [trending, setTrending] = useState([]);
  const [newReleases, setNewReleases] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const { playSong } = usePlayerStore();

  useEffect(() => {
    const load = async () => {
      try {
        const [t, n, f] = await Promise.all([
          api.get('/songs/trending'),
          api.get('/songs/new-releases'),
          api.get('/playlists/featured'),
        ]);
        setTrending(t.data.songs || []);
        setNewReleases(n.data.songs || []);
        setFeatured(f.data.playlists || []);
      } catch (_) {}
      setLoading(false);
    };
    load();
  }, []);

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <>
      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        .fade-in {
          animation: fadeIn 0.5s ease-in-out;
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @media (max-width: 640px) {
          .music-card {
            transition: transform 0.2s;
          }
          .music-card:active {
            transform: scale(0.98);
          }
        }
        
        @media (min-width: 641px) {
          .music-card:hover {
            transform: translateY(-4px);
            transition: transform 0.2s;
          }
        }
      `}</style>

      <div className="fade-in" style={{ 
        padding: '16px 16px 80px 16px',
        maxWidth: '1400px',
        margin: '0 auto',
        width: '100%'
      }}>
        {/* Hero Section */}
        <div style={{ 
          background: 'linear-gradient(135deg, #1a472a 0%, #121212 100%)', 
          borderRadius: '12px', 
          padding: 'clamp(24px, 5vw, 48px) clamp(20px, 5vw, 40px)', 
          marginBottom: '32px', 
          position: 'relative', 
          overflow: 'hidden' 
        }}>
          <div style={{ 
            position: 'absolute', 
            top: '-40px', 
            right: '-40px', 
            width: '200px', 
            height: '200px', 
            background: 'rgba(29,185,84,0.08)', 
            borderRadius: '50%', 
            filter: 'blur(60px)' 
          }} />
          <div style={{ 
            position: 'absolute', 
            bottom: '-60px', 
            left: '30%', 
            width: '150px', 
            height: '150px', 
            background: 'rgba(187,134,252,0.06)', 
            borderRadius: '50%', 
            filter: 'blur(40px)' 
          }} />
          
          <h1 style={{ 
            fontSize: 'clamp(24px, 6vw, 48px)', 
            fontWeight: 900, 
            marginBottom: '12px', 
            position: 'relative',
            lineHeight: '1.2'
          }}>
            {getGreeting()}{user ? `, ${user.displayName || user.username}` : ''}
          </h1>
          
          <p style={{ 
            color: 'var(--text-secondary, #b3b3b3)', 
            fontSize: 'clamp(14px, 4vw, 16px)', 
            marginBottom: '24px', 
            position: 'relative', 
            maxWidth: '500px',
            lineHeight: '1.5'
          }}>
            Discover new music, follow your favorite artists, and create the perfect playlist for every moment.
          </p>
          
          <div style={{ 
            display: 'flex', 
            gap: '12px', 
            position: 'relative',
            flexWrap: 'wrap'
          }}>
            <Link 
              to="/discover" 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px', 
                background: 'var(--accent, #1DB954)', 
                color: '#000', 
                padding: 'clamp(10px, 3vw, 12px) clamp(20px, 5vw, 28px)', 
                borderRadius: '100px', 
                textDecoration: 'none', 
                fontWeight: 700, 
                fontSize: 'clamp(13px, 4vw, 15px)', 
                transition: 'all 0.2s',
                whiteSpace: 'nowrap'
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              <FaPlay size={12} /> Start Listening
            </Link>
            
            {!user && (
              <Link 
                to="/register" 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px', 
                  background: 'transparent', 
                  color: '#fff', 
                  padding: 'clamp(10px, 3vw, 12px) clamp(20px, 5vw, 28px)', 
                  borderRadius: '100px', 
                  textDecoration: 'none', 
                  fontWeight: 700, 
                  fontSize: 'clamp(13px, 4vw, 15px)', 
                  border: '1px solid rgba(255,255,255,0.3)', 
                  transition: 'all 0.2s',
                  whiteSpace: 'nowrap'
                }}
                onMouseEnter={e => { 
                  e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; 
                  e.currentTarget.style.borderColor = '#fff'; 
                }}
                onMouseLeave={e => { 
                  e.currentTarget.style.background = 'transparent'; 
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)'; 
                }}
              >
                Sign Up Free
              </Link>
            )}
          </div>
        </div>

        {/* Trending Section */}
        <Section title="Trending Now" icon={<FaFire color="#ff6b35" />} link="/discover">
          {loading ? (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', 
              gap: '12px' 
            }}>
              {Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', 
              gap: '12px' 
            }}>
              {trending.slice(0, 12).map(song => (
                <SongCard key={song._id} song={song} queue={trending} />
              ))}
            </div>
          )}
        </Section>

        {/* Featured Playlists */}
        {(featured.length > 0 || loading) && (
          <Section title="Featured Playlists" icon={<FaStar color="#FFD700" />} link="/discover">
            {loading ? (
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', 
                gap: '12px' 
              }}>
                {Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : (
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', 
                gap: '12px' 
              }}>
                {featured.map(pl => (
                  <Link 
                    key={pl._id} 
                    to={`/playlist/${pl._id}`} 
                    className="music-card"
                    style={{ 
                      textDecoration: 'none', 
                      background: 'var(--bg-secondary, #1a1a1a)', 
                      borderRadius: '8px', 
                      padding: '12px', 
                      display: 'block',
                      transition: 'all 0.2s'
                    }}
                  >
                    <img 
                      src={pl.coverImage || `https://picsum.photos/seed/${pl._id}/200/200`} 
                      alt={pl.name} 
                      style={{ 
                        width: '100%', 
                        aspectRatio: '1', 
                        borderRadius: '6px', 
                        objectFit: 'cover', 
                        marginBottom: '12px' 
                      }} 
                    />
                    <p style={{ 
                      fontWeight: 600, 
                      fontSize: 'clamp(13px, 4vw, 14px)', 
                      color: 'var(--text-primary, #fff)', 
                      overflow: 'hidden', 
                      textOverflow: 'ellipsis', 
                      whiteSpace: 'nowrap',
                      marginBottom: '4px'
                    }}>
                      {pl.name}
                    </p>
                    <p style={{ 
                      fontSize: '11px', 
                      color: 'var(--text-secondary, #b3b3b3)', 
                      overflow: 'hidden', 
                      textOverflow: 'ellipsis', 
                      whiteSpace: 'nowrap' 
                    }}>
                      By {pl.ownerName}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </Section>
        )}

        {/* New Releases */}
        <Section title="New Releases" icon={<MdNewReleases color="#BB86FC" />} link="/discover">
          {loading ? (
            <div style={{ 
              background: 'var(--bg-secondary, #1a1a1a)', 
              borderRadius: '8px', 
              overflow: 'hidden' 
            }}>
              {Array(6).fill(0).map((_, i) => <SkeletonRow key={i} />)}
            </div>
          ) : (
            <div style={{ 
              background: 'var(--bg-secondary, #1a1a1a)', 
              borderRadius: '8px', 
              overflow: 'hidden' 
            }}>
              {newReleases.slice(0, 10).map((song, i) => (
                <SongRow key={song._id} song={song} index={i} queue={newReleases} />
              ))}
            </div>
          )}
        </Section>

        {/* Quick Stats Section - Optional */}
        {!loading && (trending.length > 0 || featured.length > 0) && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '12px',
            marginTop: '32px',
            paddingTop: '32px',
            borderTop: '1px solid rgba(255,255,255,0.1)'
          }}>
            <div style={{
              background: 'var(--bg-secondary, #1a1a1a)',
              borderRadius: '8px',
              padding: '16px',
              textAlign: 'center'
            }}>
              <FaHeadphones size={24} color="#1DB954" style={{ marginBottom: '8px' }} />
              <p style={{ fontSize: '24px', fontWeight: 700, color: '#fff' }}>
                {trending.length + newReleases.length}
              </p>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary, #b3b3b3)' }}>
                Songs Available
              </p>
            </div>
            <div style={{
              background: 'var(--bg-secondary, #1a1a1a)',
              borderRadius: '8px',
              padding: '16px',
              textAlign: 'center'
            }}>
              <FaChartLine size={24} color="#FFD700" style={{ marginBottom: '8px' }} />
              <p style={{ fontSize: '24px', fontWeight: 700, color: '#fff' }}>
                {featured.length}
              </p>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary, #b3b3b3)' }}>
                Featured Playlists
              </p>
            </div>
            <div style={{
              background: 'var(--bg-secondary, #1a1a1a)',
              borderRadius: '8px',
              padding: '16px',
              textAlign: 'center'
            }}>
              <FaMusic size={24} color="#BB86FC" style={{ marginBottom: '8px' }} />
              <p style={{ fontSize: '24px', fontWeight: 700, color: '#fff' }}>
                Top Charts
              </p>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary, #b3b3b3)' }}>
                Updated Daily
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}