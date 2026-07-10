import { useNavigate, Link } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaBell, FaSun, FaMoon, FaSearch } from 'react-icons/fa';
import { useState, useEffect, useRef } from 'react';
import useAuthStore from '../../store/authStore';
import useThemeStore from '../../store/themeStore';

export default function TopBar() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { isDark, toggle } = useThemeStore();
  const [query, setQuery] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [searchExpanded, setSearchExpanded] = useState(false);
  const menuRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query)}`);
      if (isMobile) {
        setSearchExpanded(false);
        setQuery('');
      }
    }
  };

  const toggleSearch = () => {
    setSearchExpanded(!searchExpanded);
    if (!searchExpanded) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    } else {
      setQuery('');
    }
  };

  return (
    <div className="topbar-container">
      <style jsx>{`
        .topbar-container {
          position: sticky;
          top: 0;
          z-index: 100;
          background: var(--bg-primary, rgba(0,0,0,0.95));
          backdrop-filter: blur(10px);
          border-bottom: 1px solid var(--border, rgba(255,255,255,0.1));
          transition: all 0.3s ease;
        }
        
        .topbar-inner {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          max-width: 100%;
          margin: 0 auto;
        }
        
        @media (min-width: 768px) {
          .topbar-inner {
            padding: 12px 24px;
            gap: 16px;
          }
        }
        
        @media (min-width: 1024px) {
          .topbar-inner {
            padding: 12px 32px;
          }
        }
        
        /* Navigation Arrows */
        .nav-arrows {
          display: flex;
          gap: 8px;
          flex-shrink: 0;
        }
        
        .nav-button {
          background: rgba(255,255,255,0.1);
          border: none;
          color: #fff;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }
        
        .nav-button:hover {
          background: rgba(255,255,255,0.2);
          transform: scale(1.05);
        }
        
        @media (max-width: 640px) {
          .nav-button {
            width: 28px;
            height: 28px;
          }
        }
        
        /* Search Container */
        .search-container {
          flex: 1;
          max-width: 480px;
          transition: all 0.3s ease;
        }
        
        .search-form {
          width: 100%;
          position: relative;
        }
        
        .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #9ca3af;
          pointer-events: none;
          z-index: 1;
        }
        
        .search-input {
          width: 100%;
          background: rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.2);
          color: #fff;
          padding: 8px 16px 8px 36px;
          border-radius: 100px;
          font-size: 14px;
          outline: none;
          transition: all 0.2s ease;
        }
        
        .search-input:focus {
          border-color: #fff;
          background: rgba(255,255,255,0.15);
        }
        
        .search-input::placeholder {
          color: #9ca3af;
        }
        
        /* Mobile Search */
        .mobile-search-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: var(--bg-primary, #000);
          z-index: 1000;
          padding: 60px 20px 20px;
          animation: slideDown 0.3s ease;
        }
        
        @keyframes slideDown {
          from {
            transform: translateY(-100%);
          }
          to {
            transform: translateY(0);
          }
        }
        
        .mobile-search-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }
        
        .mobile-search-input {
          flex: 1;
          background: rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.2);
          color: #fff;
          padding: 12px 16px 12px 40px;
          border-radius: 100px;
          font-size: 16px;
          outline: none;
        }
        
        /* Right Section */
        .right-section {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        
        @media (min-width: 768px) {
          .right-section {
            gap: 12px;
          }
        }
        
        /* Icon Buttons */
        .icon-button {
          background: rgba(255,255,255,0.1);
          border: none;
          color: #fff;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }
        
        .icon-button:hover {
          background: rgba(255,255,255,0.2);
          transform: scale(1.05);
        }
        
        @media (max-width: 640px) {
          .icon-button {
            width: 32px;
            height: 32px;
          }
        }
        
        /* User Menu */
        .user-menu-container {
          position: relative;
          flex-shrink: 0;
        }
        
        .user-button {
          background: none;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 0;
        }
        
        .user-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid rgba(255,255,255,0.2);
          transition: all 0.2s ease;
        }
        
        .user-avatar:hover {
          border-color: rgba(255,255,255,0.4);
          transform: scale(1.05);
        }
        
        @media (max-width: 640px) {
          .user-avatar {
            width: 32px;
            height: 32px;
          }
        }
        
        .dropdown-menu {
          position: absolute;
          right: 0;
          top: 48px;
          background: #282828;
          border: 1px solid #444;
          border-radius: 8px;
          min-width: 180px;
          z-index: 999;
          box-shadow: 0 8px 24px rgba(0,0,0,0.5);
          overflow: hidden;
          animation: fadeIn 0.2s ease;
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @media (max-width: 640px) {
          .dropdown-menu {
            position: fixed;
            top: auto;
            bottom: 20px;
            left: 20px;
            right: 20px;
            width: auto;
            max-width: none;
          }
        }
        
        .dropdown-item {
          display: block;
          padding: 12px 16px;
          color: #fff;
          text-decoration: none;
          font-size: 14px;
          transition: background 0.15s;
        }
        
        .dropdown-item:hover {
          background: rgba(255,255,255,0.1);
        }
        
        .dropdown-divider {
          border-top: 1px solid #444;
        }
        
        .logout-button {
          display: block;
          width: 100%;
          padding: 12px 16px;
          color: #ff4444;
          background: none;
          border: none;
          text-align: left;
          font-size: 14px;
          cursor: pointer;
          transition: background 0.15s;
        }
        
        .logout-button:hover {
          background: rgba(255,255,255,0.1);
        }
        
        /* Auth Buttons */
        .auth-buttons {
          display: flex;
          gap: 8px;
        }
        
        .login-link {
          padding: 8px 16px;
          color: #fff;
          text-decoration: none;
          font-weight: 600;
          font-size: 14px;
          white-space: nowrap;
          transition: opacity 0.2s;
        }
        
        .login-link:hover {
          opacity: 0.8;
        }
        
        .signup-link {
          padding: 8px 20px;
          background: #fff;
          color: #000;
          border-radius: 100px;
          text-decoration: none;
          font-weight: 700;
          font-size: 14px;
          white-space: nowrap;
          transition: all 0.2s;
        }
        
        .signup-link:hover {
          transform: scale(1.05);
          background: #f0f0f0;
        }
        
        @media (max-width: 640px) {
          .login-link {
            padding: 6px 12px;
            font-size: 13px;
          }
          .signup-link {
            padding: 6px 16px;
            font-size: 13px;
          }
        }
        
        /* Hide on mobile */
        @media (max-width: 768px) {
          .desktop-only {
            display: none;
          }
        }
        
        /* Show on desktop */
        @media (min-width: 769px) {
          .mobile-only {
            display: none;
          }
        }
        
        .flex-grow {
          flex: 1;
        }
      `}</style>

      <div className="topbar-inner">
        {/* Navigation Arrows - Always visible */}
        <div className="nav-arrows">
          <button onClick={() => navigate(-1)} className="nav-button" aria-label="Go back">
            <FaChevronLeft size={12} />
          </button>
          <button onClick={() => navigate(1)} className="nav-button" aria-label="Go forward">
            <FaChevronRight size={12} />
          </button>
        </div>

        {/* Desktop Search */}
        <div className="search-container desktop-only">
          <form onSubmit={handleSearch} className="search-form">
            <FaSearch className="search-icon" size={14} />
            <input
              ref={searchInputRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search songs, artists, playlists..."
              className="search-input"
            />
          </form>
        </div>

        {/* Mobile Search Button & Expanded Search */}
        <div className="mobile-only">
          {!searchExpanded ? (
            <button onClick={toggleSearch} className="icon-button" aria-label="Search">
              <FaSearch size={14} />
            </button>
          ) : (
            <div className="mobile-search-overlay">
              <div className="mobile-search-header">
                <form onSubmit={handleSearch} style={{ flex: 1 }}>
                  <div style={{ position: 'relative' }}>
                    <FaSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} size={14} />
                    <input
                      autoFocus
                      value={query}
                      onChange={e => setQuery(e.target.value)}
                      placeholder="Search songs, artists, playlists..."
                      className="mobile-search-input"
                    />
                  </div>
                </form>
                <button onClick={toggleSearch} className="icon-button" aria-label="Close search">
                  ✕
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex-grow" />

        {/* Right Section */}
        <div className="right-section">
          {/* Theme Toggle */}
          <button 
            onClick={toggle} 
            className="icon-button"
            aria-label="Toggle theme"
          >
            {isDark ? <FaSun size={14} /> : <FaMoon size={14} />}
          </button>

          {/* User Menu */}
          {user ? (
            <div className="user-menu-container" ref={menuRef}>
              <button onClick={() => setShowMenu(!showMenu)} className="user-button">
                <img 
                  src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user.username || user.email}`} 
                  alt={user.username || 'User'} 
                  className="user-avatar"
                />
              </button>
              
              {showMenu && (
                <div className="dropdown-menu">
                  {[
                    { label: 'Profile', path: `/profile/${user.username || user.id}` },
                    { label: 'Settings', path: '/settings' },
                    ...(user.role === 'admin' ? [{ label: 'Admin Dashboard', path: '/admin' }] : []),
                    ...(['artist', 'admin'].includes(user.role) ? [{ label: 'Artist Dashboard', path: '/artist-dashboard' }] : []),
                  ].map(item => (
                    <Link 
                      key={item.path} 
                      to={item.path} 
                      onClick={() => setShowMenu(false)} 
                      className="dropdown-item"
                    >
                      {item.label}
                    </Link>
                  ))}
                  <div className="dropdown-divider" />
                  <button 
                    onClick={() => { 
                      logout(); 
                      setShowMenu(false); 
                      navigate('/login'); 
                    }} 
                    className="logout-button"
                  >
                    Log Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="login-link">Log In</Link>
              <Link to="/register" className="signup-link">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}