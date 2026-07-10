import { Outlet, Link } from 'react-router-dom';
import { FaMusic } from 'react-icons/fa';

export default function AuthLayout() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <Link to="/home" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', marginBottom: '40px' }}>
        <div style={{ width: '44px', height: '44px', background: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <FaMusic color="#000" size={20} />
        </div>
        <span style={{ fontSize: '28px', fontWeight: 900, color: '#fff' }}>Sound<span style={{ color: 'var(--accent)' }}>Wave</span></span>
      </Link>
      <div style={{ width: '100%', maxWidth: '440px' }}>
        <Outlet />
      </div>
    </div>
  );
}
