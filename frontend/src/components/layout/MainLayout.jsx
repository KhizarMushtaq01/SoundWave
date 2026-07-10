import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import Player from '../player/Player';

export default function MainLayout({ audioRef }) {
  const location = useLocation();
  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', flex: 1, paddingBottom: '90px' }}>
        <Sidebar />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <TopBar />
          <main style={{ flex: 1, overflowY: 'auto', padding: '0 0 24px 0' }}>
            <Outlet />
          </main>
        </div>
      </div>
      <Player audioRef={audioRef} />
    </div>
  );
}
