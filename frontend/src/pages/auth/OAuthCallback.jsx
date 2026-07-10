import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';
import { FaMusic } from 'react-icons/fa';

export default function OAuthCallback() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { updateUser } = useAuthStore();

  useEffect(() => {
    const token = params.get('token');
    const userStr = params.get('user');
    const error = params.get('error');

    if (error) {
      toast.error('Authentication failed. Please try again.');
      navigate('/login');
      return;
    }

    if (token && userStr) {
      try {
        const user = JSON.parse(decodeURIComponent(userStr));
        localStorage.setItem('sw_token', token);
        localStorage.setItem('sw_user', JSON.stringify(user));
        updateUser(user);
        toast.success(`Welcome, ${user.displayName || user.username}! 🎵`);
        navigate('/home');
      } catch (e) {
        toast.error('Authentication error');
        navigate('/login');
      }
    } else {
      navigate('/login');
    }
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', gap: '20px' }}>
      <div style={{ width: '56px', height: '56px', background: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'float 1.5s ease-in-out infinite' }}>
        <FaMusic color="#000" size={24} />
      </div>
      <div>
        <p style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '18px', textAlign: 'center' }}>Signing you in...</p>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', textAlign: 'center', marginTop: '6px' }}>Just a moment</p>
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent)', animation: `equalizer 0.8s ease-in-out infinite`, animationDelay: `${i * 0.2}s` }} />
        ))}
      </div>
    </div>
  );
}
