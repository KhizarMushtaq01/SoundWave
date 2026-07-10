import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { FaHome, FaSearch, FaBook, FaHeart, FaClock, FaMusic, FaChartBar, FaUsers, FaCog, FaCrown, FaUpload, FaMicrophoneAlt, FaBell, FaList, FaCalendarAlt, FaLayerGroup, FaUserFriends, FaChartLine, FaBars, FaTimes } from 'react-icons/fa';
import { RiRadioLine } from 'react-icons/ri';
import { MdExplore, MdDashboard, MdQueueMusic, MdLeaderboard } from 'react-icons/md';
import { HiSparkles } from 'react-icons/hi';
import useAuthStore from '../../store/authStore';
import usePlayerStore from '../../store/playerStore';
import api from '../../utils/api';

const NavItem = ({ to, icon, label, badge, collapsed, onClick }) => (
  <NavLink 
    to={to} 
    onClick={onClick}
    style={({ isActive }) => ({
      display: 'flex',
      alignItems: 'center',
      gap: collapsed ? '0' : '12px',
      justifyContent: collapsed ? 'center' : 'flex-start',
      padding: collapsed ? '12px' : '9px 14px',
      borderRadius: '8px',
      textDecoration: 'none',
      fontWeight: 600,
      fontSize: '13px',
      transition: 'all 0.15s',
      position: 'relative',
      color: isActive ? '#fff' : '#b3b3b3',
      background: isActive ? 'rgba(255,255,255,0.12)' : 'transparent',
      whiteSpace: 'nowrap'
    })}
    onMouseEnter={e => { 
      if (!e.currentTarget.classList.contains('active')) {
        e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
        e.currentTarget.style.color = '#fff';
      }
    }}
    onMouseLeave={e => { 
      const isActive = e.currentTarget.getAttribute('aria-current');
      if (!isActive) { 
        e.currentTarget.style.background = 'transparent'; 
        e.currentTarget.style.color = '#b3b3b3'; 
      }
    }}
  >
    <span style={{ fontSize: '18px', flexShrink: 0 }}>{icon}</span>
    {!collapsed && <span style={{ flex: 1 }}>{label}</span>}
    {badge && !collapsed && <span style={{ background: 'var(--accent, #1DB954)', color: '#000', borderRadius: '100px', padding: '1px 7px', fontSize: '10px', fontWeight: 900 }}>{badge}</span>}
  </NavLink>
);

const SectionTitle = ({ label, color, collapsed }) => (
  !collapsed && (
    <p style={{ 
      fontSize: '10px', 
      fontWeight: 800, 
      color: color || '#535353', 
      padding: '0 14px', 
      letterSpacing: '1.5px', 
      textTransform: 'uppercase', 
      marginBottom: '4px', 
      marginTop: '4px' 
    }}>
      {label}
    </p>
  )
);

export default function Sidebar() {
  const { user, isAdmin, isArtist, logout } = useAuthStore();
  const { currentSong, isPlaying } = usePlayerStore();
  const navigate = useNavigate();
  const [playlists, setPlaylists] = useState([]);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) {
        setMobileOpen(false);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (user) {
      api.get('/playlists/mine')
        .then(r => setPlaylists(r.data.playlists || []))
        .catch(() => {});
    }
  }, [user]);

  // Close mobile sidebar on navigation
  const handleNavigation = () => {
    if (isMobile) {
      setMobileOpen(false);
    }
  };

  // Toggle sidebar on mobile
  const toggleMobileSidebar = () => {
    setMobileOpen(!mobileOpen);
  };

  // Don't render on mobile when closed
  if (isMobile && !mobileOpen) {
    return (
      <>
        {/* Mobile Toggle Button */}
        <button
          onClick={toggleMobileSidebar}
          style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            zIndex: 1000,
            background: 'var(--accent, #1DB954)',
            border: 'none',
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            transition: 'all 0.2s ease'
          }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          <FaBars size={24} color="#000" />
        </button>

        {/* Overlay */}
        {mobileOpen && (
          <div
            onClick={toggleMobileSidebar}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.7)',
              zIndex: 999,
              animation: 'fadeIn 0.3s ease'
            }}
          />
        )}
      </>
    );
  }

  const sidebarStyles = {
    position: isMobile ? 'fixed' : 'sticky',
    top: 0,
    left: isMobile ? (mobileOpen ? 0 : '-100%') : 0,
    width: isMobile ? '280px' : (collapsed ? '72px' : '260px'),
    minWidth: isMobile ? '280px' : (collapsed ? '72px' : '260px'),
    background: '#000',
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 1000,
    transition: 'all 0.3s ease',
    overflow: 'hidden',
    boxShadow: isMobile ? '2px 0 8px rgba(0,0,0,0.3)' : 'none'
  };

  return (
    <>
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slideIn {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }
        
        .eq-bar {
          width: 2px;
          height: 8px;
          background: var(--accent, #1DB954);
          animation: equalize 1s infinite;
        }
        
        .eq-bar:nth-child(2) { animation-delay: 0.2s; height: 12px; }
        .eq-bar:nth-child(3) { animation-delay: 0.4s; height: 6px; }
        
        @keyframes equalize {
          0%, 100% { height: 4px; }
          50% { height: 12px; }
        }
        
        .scrollable-nav {
          flex: 1;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 0 8px;
        }
        
        .scrollable-nav::-webkit-scrollbar {
          width: 4px;
        }
        
        .scrollable-nav::-webkit-scrollbar-track {
          background: #1a1a1a;
        }
        
        .scrollable-nav::-webkit-scrollbar-thumb {
          background: #535353;
          border-radius: 4px;
        }
        
        .scrollable-nav::-webkit-scrollbar-thumb:hover {
          background: #7a7a7a;
        }
        
        @media (max-width: 768px) {
          .scrollable-nav {
            padding: 0 12px;
          }
        }
      `}</style>

      <div style={sidebarStyles}>
        {/* Header with Logo */}
        <div style={{ 
          padding: isMobile ? '16px' : '20px 16px 16px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          flexShrink: 0,
          borderBottom: isMobile ? '1px solid #1a1a1a' : 'none'
        }}>
          {(!collapsed || isMobile) && (
            <Link to="/home" onClick={handleNavigation} style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
              <div style={{ 
                width: '32px', 
                height: '32px', 
                background: 'var(--accent, #1DB954)', 
                borderRadius: '8px', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                flexShrink: 0 
              }}>
                <FaMusic color="#000" size={14} />
              </div>
              <span style={{ fontSize: '18px', fontWeight: 900, color: '#fff', letterSpacing: '-0.5px', whiteSpace: 'nowrap' }}>
                Sound<span style={{ color: 'var(--accent, #1DB954)' }}>Wave</span>
              </span>
            </Link>
          )}
          
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {/* Close button for mobile */}
            {isMobile && (
              <button
                onClick={toggleMobileSidebar}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#fff',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '6px',
                  display: 'flex'
                }}
              >
                <FaTimes size={20} />
              </button>
            )}
            
            {/* Collapse button for desktop */}
            {!isMobile && (
              <button 
                onClick={() => setCollapsed(!collapsed)} 
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  color: '#535353', 
                  cursor: 'pointer', 
                  padding: '4px', 
                  borderRadius: '6px', 
                  display: 'flex',
                  marginLeft: collapsed ? 'auto' : '0'
                }}
                onMouseEnter={e => e.currentTarget.style.color = '#fff'} 
                onMouseLeave={e => e.currentTarget.style.color = '#535353'}
              >
                <FaLayerGroup size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Navigation */}
        <div className="scrollable-nav">
          {/* Main Section */}
          <SectionTitle label="Discover" collapsed={collapsed && !isMobile} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', marginBottom: '12px' }}>
            <NavItem to="/home" icon={<FaHome />} label="Home" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
            <NavItem to="/discover" icon={<MdExplore />} label="Discover" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
            <NavItem to="/search" icon={<FaSearch />} label="Search" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
            <NavItem to="/charts" icon={<MdLeaderboard />} label="Charts" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
            <NavItem to="/radio" icon={<RiRadioLine />} label="Radio" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
            <NavItem to="/genres" icon={<HiSparkles />} label="Genres" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
            <NavItem to="/events" icon={<FaCalendarAlt />} label="Events" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
          </div>

          {/* Library Section */}
          {user && (
            <>
              <SectionTitle label="Your Library" collapsed={collapsed && !isMobile} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', marginBottom: '12px' }}>
                <NavItem to="/library" icon={<FaBook />} label="Library" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
                <NavItem to="/liked" icon={<FaHeart />} label="Liked Songs" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
                <NavItem to="/recent" icon={<FaClock />} label="Recently Played" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
                <NavItem to="/queue" icon={<MdQueueMusic />} label="Queue" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
                <NavItem to="/following" icon={<FaUserFriends />} label="Following" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
                <NavItem to="/notifications" icon={<FaBell />} label="Notifications" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
              </div>
            </>
          )}

          {/* Artist Section */}
          {isArtist() && (
            <>
              <SectionTitle label="Artist" color="#1DB954" collapsed={collapsed && !isMobile} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', marginBottom: '12px' }}>
                <NavItem to="/artist-dashboard" icon={<MdDashboard />} label="Dashboard" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
                <NavItem to="/upload" icon={<FaUpload />} label="Upload Song" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
                <NavItem to="/my-music" icon={<FaMicrophoneAlt />} label="My Music" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
                <NavItem to="/analytics" icon={<FaChartLine />} label="Analytics" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
              </div>
            </>
          )}

          {/* Admin Section */}
          {isAdmin() && (
            <>
              <SectionTitle label="Admin" color="#BB86FC" collapsed={collapsed && !isMobile} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', marginBottom: '12px' }}>
                <NavItem to="/admin" icon={<MdDashboard />} label="Dashboard" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
                <NavItem to="/admin/users" icon={<FaUsers />} label="Users" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
                <NavItem to="/admin/songs" icon={<FaMusic />} label="Songs" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
                <NavItem to="/admin/activity" icon={<FaChartBar />} label="Activity" collapsed={collapsed && !isMobile} onClick={handleNavigation} />
              </div>
            </>
          )}

          {/* Playlists */}
          {user && playlists.length > 0 && !collapsed && !isMobile && (
            <>
              <SectionTitle label="Playlists" collapsed={false} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', marginBottom: '12px' }}>
                {playlists.slice(0, 10).map(pl => (
                  <NavLink 
                    key={pl._id} 
                    to={`/playlist/${pl._id}`} 
                    onClick={handleNavigation}
                    style={({ isActive }) => ({
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '7px 14px',
                      borderRadius: '6px',
                      textDecoration: 'none',
                      fontSize: '13px',
                      transition: 'all 0.15s',
                      color: isActive ? '#fff' : '#b3b3b3',
                      background: isActive ? 'rgba(255,255,255,0.1)' : 'transparent'
                    })}
                  >
                    <div style={{ 
                      width: '28px', 
                      height: '28px', 
                      borderRadius: '4px', 
                      background: '#2a2a2a', 
                      flexShrink: 0, 
                      overflow: 'hidden' 
                    }}>
                      {pl.coverImage ? 
                        <img src={pl.coverImage} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt={pl.name} /> : 
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <FaMusic size={10} color="#535353" />
                        </div>
                      }
                    </div>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                      {pl.name}
                    </span>
                  </NavLink>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Bottom Section */}
        <div style={{ 
          padding: isMobile ? '12px' : '8px', 
          borderTop: '1px solid #1a1a1a', 
          flexShrink: 0 
        }}>
          {/* Now Playing Mini Player */}
          {currentSong && !collapsed && !isMobile && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              padding: '8px 10px', 
              borderRadius: '8px', 
              background: 'rgba(29,185,84,0.08)', 
              border: '1px solid rgba(29,185,84,0.15)', 
              marginBottom: '8px' 
            }}>
              <img 
                src={currentSong.coverImage || `https://picsum.photos/seed/${currentSong._id}/32`} 
                alt={currentSong.title} 
                style={{ width: '32px', height: '32px', borderRadius: '4px', objectFit: 'cover', flexShrink: 0 }} 
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: '11px', fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {currentSong.title}
                </p>
                <p style={{ fontSize: '10px', color: 'var(--accent, #1DB954)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {currentSong.artistName}
                </p>
              </div>
              {isPlaying && (
                <div style={{ display: 'flex', gap: '2px', alignItems: 'flex-end', height: '14px', flexShrink: 0 }}>
                  <div className="eq-bar" />
                  <div className="eq-bar" />
                  <div className="eq-bar" />
                </div>
              )}
            </div>
          )}

          {/* Premium Upgrade */}
          {user && !user.isPremium && !collapsed && !isMobile && (
            <Link 
              to="/premium" 
              onClick={handleNavigation}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px', 
                padding: '9px 12px', 
                background: 'linear-gradient(135deg,rgba(29,185,84,0.2),rgba(187,134,252,0.2))', 
                border: '1px solid rgba(29,185,84,0.3)', 
                borderRadius: '8px', 
                textDecoration: 'none', 
                marginBottom: '8px', 
                transition: 'all 0.2s' 
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent, #1DB954)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(29,185,84,0.3)'}
            >
              <FaCrown color="#FFD700" size={14} />
              <div style={{ flex: 1 }}>
                <p style={{ color: '#fff', fontWeight: 700, fontSize: '12px' }}>Upgrade to Premium</p>
                <p style={{ color: '#b3b3b3', fontSize: '10px' }}>Unlock all features</p>
              </div>
            </Link>
          )}

          {/* User Profile / Auth */}
          {user ? (
            <div 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px', 
                padding: isMobile ? '10px' : '8px 10px', 
                borderRadius: '8px', 
                cursor: 'pointer', 
                transition: 'background 0.15s' 
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              onClick={() => navigate(`/profile/${user.username}`)}
            >
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <img 
                  src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.username}`} 
                  alt={user.username} 
                  style={{ width: isMobile ? '36px' : '32px', height: isMobile ? '36px' : '32px', borderRadius: '50%', objectFit: 'cover' }} 
                />
                {user.isPremium && (
                  <div style={{ 
                    position: 'absolute', 
                    bottom: '-2px', 
                    right: '-2px', 
                    width: '12px', 
                    height: '12px', 
                    background: '#FFD700', 
                    borderRadius: '50%', 
                    border: '2px solid #000', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center' 
                  }}>
                    <FaCrown size={6} color="#000" />
                  </div>
                )}
              </div>
              {(!collapsed || isMobile) && (
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: isMobile ? '14px' : '13px', fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user.displayName || user.username}
                  </p>
                  <p style={{ fontSize: '10px', color: '#535353', textTransform: 'capitalize' }}>
                    {user.role}
                  </p>
                </div>
              )}
              {(!collapsed || isMobile) && (
                <FaCog 
                  size={12} 
                  color="#535353" 
                  onClick={e => { 
                    e.stopPropagation(); 
                    navigate('/settings'); 
                    handleNavigation();
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = '#fff'} 
                  onMouseLeave={e => e.currentTarget.style.color = '#535353'} 
                  style={{ cursor: 'pointer' }} 
                />
              )}
            </div>
          ) : (!collapsed || isMobile) && (
            <div style={{ display: 'flex', gap: '6px' }}>
              <Link 
                to="/register" 
                onClick={handleNavigation}
                style={{ 
                  flex: 1, 
                  padding: '9px', 
                  background: '#fff', 
                  color: '#000', 
                  textAlign: 'center', 
                  borderRadius: '100px', 
                  textDecoration: 'none', 
                  fontWeight: 800, 
                  fontSize: '12px' 
                }}
              >
                Sign Up
              </Link>
              <Link 
                to="/login" 
                onClick={handleNavigation}
                style={{ 
                  flex: 1, 
                  padding: '9px', 
                  border: '1px solid #535353', 
                  color: '#fff', 
                  textAlign: 'center', 
                  borderRadius: '100px', 
                  textDecoration: 'none', 
                  fontWeight: 700, 
                  fontSize: '12px' 
                }}
              >
                Log In
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Overlay */}
      {isMobile && mobileOpen && (
        <div
          onClick={toggleMobileSidebar}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.7)',
            zIndex: 999,
            animation: 'fadeIn 0.3s ease'
          }}
        />
      )}
    </>
  );
}