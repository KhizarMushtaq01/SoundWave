import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import useAuthStore from '../../store/authStore';
import { FaUserMinus } from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function Following() {
  const { user } = useAuthStore();
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.following?.length) {
      setFollowing(user.following);
    }
    setLoading(false);
  }, [user]);

  const unfollow = async (userId, name) => {
    try {
      await api.post(`/users/follow/${userId}`);
      setFollowing(f => f.filter(u => (u._id || u) !== userId));
      toast.success(`Unfollowed ${name}`);
    } catch (_) {}
  };

  return (
    <div className="fade-in" style={{ padding: '32px', maxWidth: '900px' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 900, marginBottom: '8px' }}>Following</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '28px', fontSize: '14px' }}>{following.length} artists & users you follow</p>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px,1fr))', gap: '16px' }}>
          {Array(8).fill(0).map((_,i) => <div key={i} className="skeleton" style={{ height: '180px', borderRadius: '12px' }} />)}
        </div>
      ) : following.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.3 }}>👥</div>
          <p style={{ fontWeight: 700, fontSize: '18px', marginBottom: '8px', color: 'var(--text-primary)' }}>Not following anyone yet</p>
          <p style={{ marginBottom: '24px' }}>Follow artists to see their updates</p>
          <Link to="/discover" style={{ background: 'var(--accent)', color: '#000', padding: '12px 24px', borderRadius: '100px', textDecoration: 'none', fontWeight: 700 }}>Discover Artists</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px,1fr))', gap: '16px' }}>
          {following.map(u => {
            const id = u._id || u;
            const name = u.displayName || u.username || 'Artist';
            const avatar = u.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${name}`;
            return (
              <div key={id} style={{ background: 'var(--bg-secondary)', borderRadius: '12px', padding: '20px', textAlign: 'center', border: '1px solid var(--border)', transition: 'border 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                <Link to={`/profile/${u.username||id}`} style={{ textDecoration: 'none' }}>
                  <img src={avatar} alt={name} style={{ width: '72px', height: '72px', borderRadius: '50%', objectFit: 'cover', marginBottom: '12px', border: '2px solid var(--border)' }} />
                  <p style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: '4px' }}>{name}</p>
                  {u.role && <p style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'capitalize', marginBottom: '12px' }}>{u.role}</p>}
                </Link>
                <button onClick={() => unfollow(id, name)} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: '1px solid var(--border)', color: 'var(--text-secondary)', padding: '7px 14px', borderRadius: '100px', cursor: 'pointer', fontSize: '12px', fontWeight: 600, margin: '0 auto', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor='#ff4444'; e.currentTarget.style.color='#ff4444'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--text-secondary)'; }}>
                  <FaUserMinus size={10}/> Unfollow
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
