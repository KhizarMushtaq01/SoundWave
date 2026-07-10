import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaUserPlus, FaUserCheck, FaMusic, FaUsers } from 'react-icons/fa';
import api from '../../utils/api';
import useAuthStore from '../../store/authStore';
import { SongRow } from '../../components/ui/SongComponents';
import toast from 'react-hot-toast';

export default function Profile() {
  const { username } = useParams();
  const { user: me } = useAuthStore();
  const [profile, setProfile] = useState(null);
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);

  useEffect(() => {
    api.get(`/users/profile/${username}`).then(r => {
      setProfile(r.data.user);
      setSongs(r.data.songs || []);
      setFollowing(r.data.user.followers?.some(f => f._id === me?._id || f === me?._id));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [username]);

  const handleFollow = async () => {
    if (!me) return toast.error('Log in to follow users');
    await api.post(`/users/follow/${profile._id}`);
    setFollowing(f => !f);
    setProfile(p => ({ ...p, followers: following ? p.followers.filter(f=>f._id!==me._id) : [...(p.followers||[]), { _id: me._id }] }));
  };

  if (loading) return <div style={{ padding:'32px', color:'var(--text-secondary)' }}>Loading...</div>;
  if (!profile) return <div style={{ padding:'32px' }}>User not found</div>;

  const isMe = me?._id === profile._id;

  return (
    <div className="fade-in">
      <div style={{ background:'linear-gradient(180deg, #1a2a3a 0%, var(--bg-primary) 100%)', padding:'48px 32px 32px' }}>
        <div style={{ display:'flex', gap:'24px', alignItems:'flex-end' }}>
          <img src={profile.avatar||`https://api.dicebear.com/7.x/initials/svg?seed=${profile.username}`} alt="" style={{ width:'160px', height:'160px', borderRadius:'50%', objectFit:'cover', border:'4px solid rgba(255,255,255,0.15)', flexShrink:0, boxShadow:'0 8px 32px rgba(0,0,0,0.4)' }} />
          <div>
            <p style={{ fontSize:'12px', textTransform:'uppercase', letterSpacing:'2px', color:'var(--text-secondary)', marginBottom:'8px' }}>{profile.role === 'artist' ? 'Verified Artist' : 'User'}</p>
            <h1 style={{ fontSize:'clamp(28px,5vw,56px)', fontWeight:900, lineHeight:1.1, marginBottom:'12px' }}>{profile.displayName||profile.username}</h1>
            <p style={{ color:'var(--text-secondary)', fontSize:'14px' }}>
              @{profile.username} · {profile.followers?.length||0} followers · {profile.following?.length||0} following
            </p>
            {profile.bio && <p style={{ color:'var(--text-secondary)', fontSize:'14px', marginTop:'8px', maxWidth:'500px' }}>{profile.bio}</p>}
          </div>
        </div>
      </div>
      <div style={{ padding:'24px 32px', display:'flex', gap:'12px' }}>
        {!isMe && (
          <button onClick={handleFollow} style={{ display:'flex', alignItems:'center', gap:'8px', padding:'10px 24px', borderRadius:'100px', border:`1px solid ${following?'var(--accent)':'var(--border)'}`, background:'none', color:following?'var(--accent)':'#fff', cursor:'pointer', fontWeight:700, fontSize:'14px', transition:'all 0.15s' }}>
            {following ? <><FaUserCheck/> Following</> : <><FaUserPlus/> Follow</>}
          </button>
        )}
        {isMe && <Link to="/settings" style={{ padding:'10px 24px', borderRadius:'100px', border:'1px solid var(--border)', color:'#fff', textDecoration:'none', fontWeight:700, fontSize:'14px' }}>Edit Profile</Link>}
      </div>
      {songs.length > 0 && (
        <div style={{ padding:'0 32px 32px' }}>
          <h2 style={{ fontWeight:900, fontSize:'20px', marginBottom:'16px' }}>Popular Tracks</h2>
          <div style={{ background:'var(--bg-secondary)', borderRadius:'8px' }}>
            {songs.map((s,i) => <SongRow key={s._id} song={s} index={i} queue={songs}/>)}
          </div>
        </div>
      )}
    </div>
  );
}
