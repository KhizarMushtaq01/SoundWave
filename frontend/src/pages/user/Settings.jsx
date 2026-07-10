import { useState, useRef } from 'react';
import { FaUser, FaLock, FaCamera, FaTrash } from 'react-icons/fa';
import useAuthStore from '../../store/authStore';
import useThemeStore from '../../store/themeStore';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const Tab = ({ label, active, onClick }) => (
  <button onClick={onClick} style={{ padding:'10px 20px', background:'none', border:'none', color: active ? '#fff' : 'var(--text-secondary)', borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent', cursor:'pointer', fontWeight:600, fontSize:'14px', transition:'all 0.15s' }}>
    {label}
  </button>
);

export default function Settings() {
  const { user, updateUser, refreshUser } = useAuthStore();
  const { isDark, toggle } = useThemeStore();
  const [tab, setTab] = useState('profile');
  const [profile, setProfile] = useState({ displayName: user?.displayName||'', bio: user?.bio||'', country: user?.country||'' });
  const [passwords, setPasswords] = useState({ currentPassword:'', newPassword:'', confirm:'' });
  const [saving, setSaving] = useState(false);
  const avatarRef = useRef();

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', profile);
      updateUser(data.user);
      toast.success('Profile updated! A confirmation email has been sent.');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to update profile'); }
    finally { setSaving(false); }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirm) return toast.error('Passwords do not match');
    setSaving(true);
    try {
      await api.post('/auth/change-password', { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      toast.success('Password changed! A confirmation email has been sent.');
      setPasswords({ currentPassword:'', newPassword:'', confirm:'' });
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to change password'); }
    finally { setSaving(false); }
  };

  const uploadAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const form = new FormData();
    form.append('avatar', file);
    try {
      const { data } = await api.put('/users/avatar', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser({ avatar: data.avatar });
      toast.success('Avatar updated! A confirmation email has been sent.');
    } catch (err) { toast.error('Failed to upload avatar'); }
  };

  const inp = { width:'100%', background:'var(--bg-primary)', border:'1px solid var(--border)', color:'var(--text-primary)', padding:'12px 14px', borderRadius:'8px', fontSize:'14px', outline:'none', transition:'border 0.2s' };
  const focus = (e) => e.target.style.borderColor='var(--accent)';
  const blur = (e) => e.target.style.borderColor='var(--border)';

  return (
    <div className="fade-in" style={{ padding:'32px', maxWidth:'700px' }}>
      <h1 style={{ fontSize:'28px', fontWeight:900, marginBottom:'28px' }}>Settings</h1>

      <div style={{ borderBottom:'1px solid var(--border)', marginBottom:'28px', display:'flex', gap:'4px' }}>
        <Tab label="Profile" active={tab==='profile'} onClick={()=>setTab('profile')}/>
        <Tab label="Security" active={tab==='security'} onClick={()=>setTab('security')}/>
        <Tab label="Preferences" active={tab==='prefs'} onClick={()=>setTab('prefs')}/>
      </div>

      {tab === 'profile' && (
        <div className="slide-up">
          {/* Avatar */}
          <div style={{ display:'flex', alignItems:'center', gap:'20px', marginBottom:'32px' }}>
            <div style={{ position:'relative' }}>
              <img src={user?.avatar||`https://api.dicebear.com/7.x/initials/svg?seed=${user?.username}`} alt="" style={{ width:'96px', height:'96px', borderRadius:'50%', objectFit:'cover', border:'3px solid var(--border)' }} />
              <button onClick={()=>avatarRef.current?.click()} style={{ position:'absolute', bottom:0, right:0, width:'32px', height:'32px', borderRadius:'50%', background:'var(--accent)', border:'3px solid var(--bg-primary)', color:'#000', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <FaCamera size={12}/>
              </button>
              <input ref={avatarRef} type="file" accept="image/*" onChange={uploadAvatar} style={{ display:'none' }}/>
            </div>
            <div>
              <p style={{ fontWeight:700, fontSize:'16px', marginBottom:'4px' }}>{user?.displayName||user?.username}</p>
              <p style={{ color:'var(--text-secondary)', fontSize:'13px' }}>{user?.email}</p>
              <p style={{ color:'var(--text-muted)', fontSize:'12px', marginTop:'4px' }}>Click the camera icon to change your photo</p>
            </div>
          </div>

          <form onSubmit={saveProfile} style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
            <div>
              <label style={{ fontSize:'13px', fontWeight:600, display:'block', marginBottom:'6px', color:'var(--text-secondary)' }}>Display Name</label>
              <input style={inp} value={profile.displayName} onChange={e=>setProfile({...profile, displayName:e.target.value})} onFocus={focus} onBlur={blur} placeholder="Your display name" />
            </div>
            <div>
              <label style={{ fontSize:'13px', fontWeight:600, display:'block', marginBottom:'6px', color:'var(--text-secondary)' }}>Bio</label>
              <textarea style={{...inp, resize:'vertical', minHeight:'80px'}} value={profile.bio} onChange={e=>setProfile({...profile, bio:e.target.value})} onFocus={focus} onBlur={blur} placeholder="Tell the world about yourself..." />
            </div>
            <div>
              <label style={{ fontSize:'13px', fontWeight:600, display:'block', marginBottom:'6px', color:'var(--text-secondary)' }}>Country</label>
              <input style={inp} value={profile.country} onChange={e=>setProfile({...profile, country:e.target.value})} onFocus={focus} onBlur={blur} placeholder="Your country" />
            </div>
            <div>
              <label style={{ fontSize:'13px', fontWeight:600, display:'block', marginBottom:'6px', color:'var(--text-secondary)' }}>Username</label>
              <input style={{...inp, opacity:0.6}} value={user?.username} disabled title="Username cannot be changed" />
              <p style={{ fontSize:'12px', color:'var(--text-muted)', marginTop:'4px' }}>Username cannot be changed</p>
            </div>
            <button type="submit" disabled={saving} style={{ background:'var(--accent)', color:'#000', border:'none', padding:'12px', borderRadius:'100px', fontWeight:700, cursor:'pointer', alignSelf:'flex-start', padding:'12px 32px' }}>
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>
      )}

      {tab === 'security' && (
        <div className="slide-up">
          <h2 style={{ fontSize:'18px', fontWeight:700, marginBottom:'20px' }}>Change Password</h2>
          <p style={{ color:'var(--text-secondary)', fontSize:'14px', marginBottom:'24px' }}>You'll receive a confirmation email when your password is changed.</p>
          <form onSubmit={changePassword} style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
            {[['currentPassword','Current Password','Your current password'],['newPassword','New Password','At least 6 characters'],['confirm','Confirm New Password','Repeat new password']].map(([key,label,ph])=>(
              <div key={key}>
                <label style={{ fontSize:'13px', fontWeight:600, display:'block', marginBottom:'6px', color:'var(--text-secondary)' }}>{label}</label>
                <input type="password" style={inp} value={passwords[key]} onChange={e=>setPasswords({...passwords,[key]:e.target.value})} placeholder={ph} onFocus={focus} onBlur={blur} required />
              </div>
            ))}
            <button type="submit" disabled={saving} style={{ background:'var(--accent)', color:'#000', border:'none', padding:'12px 32px', borderRadius:'100px', fontWeight:700, cursor:'pointer', alignSelf:'flex-start' }}>
              {saving ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </div>
      )}

      {tab === 'prefs' && (
        <div className="slide-up" style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'20px', background:'var(--bg-secondary)', borderRadius:'10px' }}>
            <div>
              <p style={{ fontWeight:600, marginBottom:'4px' }}>Dark Mode</p>
              <p style={{ fontSize:'13px', color:'var(--text-secondary)' }}>Switch between dark and light theme</p>
            </div>
            <button onClick={toggle} style={{ width:'48px', height:'26px', borderRadius:'13px', background: isDark ? 'var(--accent)' : 'var(--border)', border:'none', cursor:'pointer', position:'relative', transition:'background 0.3s' }}>
              <span style={{ position:'absolute', top:'3px', left: isDark ? '25px' : '3px', width:'20px', height:'20px', borderRadius:'50%', background:'#fff', transition:'left 0.3s', display:'block' }} />
            </button>
          </div>
          <div style={{ padding:'20px', background:'var(--bg-secondary)', borderRadius:'10px' }}>
            <p style={{ fontWeight:600, marginBottom:'4px' }}>Account Info</p>
            <p style={{ fontSize:'13px', color:'var(--text-secondary)', marginBottom:'12px' }}>Your account details</p>
            {[['Email', user?.email], ['Role', user?.role], ['Member since', new Date(user?.createdAt).toLocaleDateString()], ['Premium', user?.isPremium ? 'Active' : 'Free']].map(([k,v])=>(
              <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
                <span style={{ color:'var(--text-secondary)', fontSize:'13px' }}>{k}</span>
                <span style={{ fontSize:'13px', fontWeight:500, color: k==='Premium'&&user?.isPremium ? 'var(--accent)' : 'var(--text-primary)' }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
