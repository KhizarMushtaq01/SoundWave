import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaSearch, FaCrown, FaTrash, FaBan, FaCheck, FaShieldAlt, FaMicrophoneAlt, FaUser } from 'react-icons/fa';
import api from '../../utils/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

const ROLES = ['all', 'user', 'artist', 'admin'];
const ROLE_COLORS = { user: '#42a5f5', artist: '#1DB954', admin: '#BB86FC' };
const ROLE_ICONS = { user: <FaUser size={11} />, artist: <FaMicrophoneAlt size={11} />, admin: <FaShieldAlt size={11} /> };

export default function AdminUsers() {
  const { user: me } = useAuthStore();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 20 });
      if (search) params.set('search', search);
      if (role !== 'all') params.set('role', role);
      const { data } = await api.get(`/admin/users?${params}`);
      setUsers(data.users || []);
      setTotal(data.total || 0);
    } catch (_) { }
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, [page, role]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const updateUser = async (id, updates, successMsg) => {
    try {
      const { data } = await api.put(`/admin/users/${id}`, updates);
      setUsers(u => u.map(x => x._id === id ? data.user : x));
      toast.success(successMsg);
    } catch (err) { toast.error(err.response?.data?.error || 'Update failed'); }
  };

  const deleteUser = async (id, username) => {
    if (!window.confirm(`Permanently delete @${username}? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(u => u.filter(x => x._id !== id));
      setTotal(t => t - 1);
      toast.success('User deleted');
    } catch (err) { toast.error(err.response?.data?.error || 'Delete failed'); }
  };

  return (
    <div className="fade-in" style={{ padding: '32px', maxWidth: '1300px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 900, marginBottom: '4px' }}>User Management</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{total.toLocaleString()} registered users</p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <form onSubmit={handleSearch} style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
          <FaSearch style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={13} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, username, or email..."
            style={{ width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '10px 12px 10px 34px', borderRadius: '8px', fontSize: '14px', outline: 'none' }}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'} />
        </form>
        <div style={{ display: 'flex', gap: '6px' }}>
          {ROLES.map(r => (
            <button key={r} onClick={() => { setRole(r); setPage(1); }} style={{ padding: '8px 16px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '13px', textTransform: 'capitalize', transition: 'all 0.15s', background: role === r ? (r === 'all' ? '#fff' : ROLE_COLORS[r]) : 'var(--bg-secondary)', color: role === r ? '#000' : 'var(--text-secondary)' }}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 100px 80px 120px', gap: '12px', padding: '12px 20px', borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
          <span>User</span><span>Role</span><span>Status</span><span style={{ textAlign: 'center' }}>Premium</span><span style={{ textAlign: 'center' }}>Joined</span><span style={{ textAlign: 'right' }}>Actions</span>
        </div>

        {loading ? (
          Array(10).fill(0).map((_, i) => (
            <div key={i} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
              <div className="skeleton" style={{ height: '36px', borderRadius: '8px' }} />
            </div>
          ))
        ) : users.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <p style={{ fontWeight: 600 }}>No users found</p>
          </div>
        ) : users.map(u => (
          <div key={u._id} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 100px 80px 120px', gap: '12px', padding: '12px 20px', borderBottom: '1px solid var(--border)', alignItems: 'center', transition: 'background 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            {/* User info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
              <img src={u.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${u.username}`} alt="" style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <p style={{ fontWeight: 600, fontSize: '14px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.displayName || u.username}</p>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</p>
              </div>
            </div>
            {/* Role */}
            <div>
              <select value={u.role} onChange={e => updateUser(u._id, { role: e.target.value }, `Role updated to ${e.target.value}`)}
                disabled={u._id === me._id}
                style={{ background: `${ROLE_COLORS[u.role]}20`, border: `1px solid ${ROLE_COLORS[u.role]}`, color: ROLE_COLORS[u.role], padding: '4px 8px', borderRadius: '100px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', outline: 'none' }}>
                {['user', 'artist', 'admin'].map(r => <option key={r} value={r} style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>{r}</option>)}
              </select>
            </div>
            {/* Active status */}
            <div>
              <span style={{ padding: '4px 10px', borderRadius: '100px', fontSize: '11px', fontWeight: 700, background: u.isActive ? 'rgba(29,185,84,0.15)' : 'rgba(255,68,68,0.15)', color: u.isActive ? 'var(--accent)' : '#ff4444' }}>
                {u.isActive ? 'Active' : 'Banned'}
              </span>
            </div>
            {/* Premium toggle */}
            <div style={{ textAlign: 'center' }}>
              <button onClick={() => updateUser(u._id, { isPremium: !u.isPremium }, u.isPremium ? 'Premium removed' : 'Premium granted')}
                style={{ background: u.isPremium ? 'rgba(255,215,0,0.15)' : 'var(--bg-hover)', border: `1px solid ${u.isPremium ? '#FFD700' : 'var(--border)'}`, color: u.isPremium ? '#FFD700' : 'var(--text-muted)', padding: '4px 10px', borderRadius: '100px', fontSize: '11px', cursor: 'pointer', fontWeight: 700, transition: 'all 0.15s' }}>
                {u.isPremium ? '★ Premium' : '○ Free'}
              </button>
            </div>
            {/* Joined */}
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{new Date(u.createdAt).toLocaleDateString()}</p>
            </div>
            {/* Actions */}
            <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
              <Link to={`/profile/${u.username}`} title="View profile" style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '6px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', transition: 'color 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
                <FaUser size={12} />
              </Link>
              {u._id !== me._id && (
                <>
                  <button onClick={() => updateUser(u._id, { isActive: !u.isActive }, u.isActive ? 'User banned' : 'User unbanned')} title={u.isActive ? 'Ban user' : 'Unban user'}
                    style={{ background: 'none', border: 'none', color: u.isActive ? 'var(--text-secondary)' : 'var(--accent)', cursor: 'pointer', padding: '6px', borderRadius: '50%', transition: 'color 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.color = u.isActive ? '#ffa500' : 'var(--accent)'}
                    onMouseLeave={e => e.currentTarget.style.color = u.isActive ? 'var(--text-secondary)' : 'var(--accent)'}>
                    {u.isActive ? <FaBan size={12} /> : <FaCheck size={12} />}
                  </button>
                  <button onClick={() => deleteUser(u._id, u.username)} title="Delete user"
                    style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '6px', borderRadius: '50%', transition: 'color 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.color = '#ff4444'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}>
                    <FaTrash size={12} />
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {total > 20 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
          {page > 1 && <button onClick={() => setPage(p => p - 1)} style={{ padding: '8px 20px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: '#fff', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>Previous</button>}
          <span style={{ padding: '8px 16px', color: 'var(--text-secondary)', fontSize: '14px', alignSelf: 'center' }}>Page {page} of {Math.ceil(total / 20)}</span>
          {page < Math.ceil(total / 20) && <button onClick={() => setPage(p => p + 1)} style={{ padding: '8px 20px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: '#fff', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>Next</button>}
        </div>
      )}
    </div>
  );
}
