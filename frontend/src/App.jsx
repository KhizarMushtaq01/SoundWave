import { useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import useThemeStore from './store/themeStore';
import usePlayerStore from './store/playerStore';
import useAuthStore from './store/authStore';
import MainLayout from './components/layout/MainLayout';
import AuthLayout from './components/layout/AuthLayout';

// Pages
import Home from './pages/Home';
import Discover from './pages/Discover';
import Search from './pages/Search';
import Library from './pages/Library';
import SongPage from './pages/SongPage';
import PlaylistPage from './pages/PlaylistPage';
import AlbumPage from './pages/AlbumPage';
import ArtistPage from './pages/ArtistPage';
import PremiumPage from './pages/PremiumPage';
import Charts from './pages/Charts';
import Radio from './pages/Radio';
import Queue from './pages/Queue';
import Events from './pages/Events';
import Notifications from './pages/Notifications';
import Genres from './pages/Genres';

// Auth
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import OAuthCallback from './pages/auth/OAuthCallback';

// User
import Profile from './pages/user/Profile';
import Settings from './pages/user/Settings';
import LikedSongs from './pages/user/LikedSongs';
import RecentlyPlayed from './pages/user/RecentlyPlayed';
import Following from './pages/user/Following';

// Artist
import ArtistDashboard from './pages/artist/Dashboard';
import UploadSong from './pages/artist/UploadSong';
import MyMusic from './pages/artist/MyMusic';
import Analytics from './pages/artist/Analytics';

// Admin
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminSongs from './pages/admin/Songs';
import AdminActivity from './pages/admin/Activity';

const ProtectedRoute = ({ children, role }) => {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  if (role === 'admin' && user.role !== 'admin') return <Navigate to="/home" replace />;
  if (role === 'artist' && !['artist','admin'].includes(user.role)) return <Navigate to="/home" replace />;
  return children;
};
const GuestRoute = ({ children }) => {
  const { user } = useAuthStore();
  return user ? <Navigate to="/home" replace /> : children;
};

function App() {
  const { init } = useThemeStore();
  const { setAudioRef } = usePlayerStore();
  const audioRef = useRef(null);

  useEffect(() => {
    audioRef.current = new Audio();
    init();
    setAudioRef(audioRef);
  }, []);

  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{
        style: { background: '#1E1E1E', color: '#fff', border: '1px solid #333', borderRadius: '10px', fontSize: '14px' },
        success: { iconTheme: { primary: '#1DB954', secondary: '#000' } },
        error: { iconTheme: { primary: '#ff4444', secondary: '#fff' } },
        duration: 3000,
      }} />
      <Routes>
        {/* OAuth callback — no layout */}
        <Route path="/oauth-callback" element={<OAuthCallback />} />

        {/* Auth routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
          <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
          <Route path="/reset-password/:token" element={<GuestRoute><ResetPassword /></GuestRoute>} />
        </Route>

        {/* Main app */}
        <Route element={<MainLayout audioRef={audioRef} />}>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={<Home />} />
          <Route path="/discover" element={<Discover />} />
          <Route path="/search" element={<Search />} />
          <Route path="/charts" element={<Charts />} />
          <Route path="/radio" element={<Radio />} />
          <Route path="/genres" element={<Genres />} />
          <Route path="/events" element={<Events />} />
          <Route path="/queue" element={<ProtectedRoute><Queue /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
          <Route path="/library" element={<ProtectedRoute><Library /></ProtectedRoute>} />
          <Route path="/premium" element={<PremiumPage />} />
          <Route path="/song/:id" element={<SongPage />} />
          <Route path="/playlist/:id" element={<PlaylistPage />} />
          <Route path="/album/:id" element={<AlbumPage />} />
          <Route path="/artist/:id" element={<ArtistPage />} />
          <Route path="/liked" element={<ProtectedRoute><LikedSongs /></ProtectedRoute>} />
          <Route path="/recent" element={<ProtectedRoute><RecentlyPlayed /></ProtectedRoute>} />
          <Route path="/following" element={<ProtectedRoute><Following /></ProtectedRoute>} />
          <Route path="/profile/:username" element={<Profile />} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          {/* Artist */}
          <Route path="/artist-dashboard" element={<ProtectedRoute role="artist"><ArtistDashboard /></ProtectedRoute>} />
          <Route path="/upload" element={<ProtectedRoute role="artist"><UploadSong /></ProtectedRoute>} />
          <Route path="/my-music" element={<ProtectedRoute role="artist"><MyMusic /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute role="artist"><Analytics /></ProtectedRoute>} />
          {/* Admin */}
          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute role="admin"><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/songs" element={<ProtectedRoute role="admin"><AdminSongs /></ProtectedRoute>} />
          <Route path="/admin/activity" element={<ProtectedRoute role="admin"><AdminActivity /></ProtectedRoute>} />
        </Route>
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
