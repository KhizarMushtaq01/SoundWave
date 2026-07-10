import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaMusic, FaPlay, FaHeart, FaUsers, FaUpload, FaChartLine } from 'react-icons/fa';
import api from '../../utils/api';
import useAuthStore from '../../store/authStore';

const StatCard = ({ icon, label, value, color }) => (
  <div style={{ background:'var(--bg-secondary)', borderRadius:'12px', padding:'24px', display:'flex', alignItems:'center', gap:'16px', border:'1px solid var(--border)' }}>
    <div style={{ width:'52px', height:'52px', borderRadius:'12px', background:`${color}20`, display:'flex', alignItems:'center', justifyContent:'center', color, fontSize:'22px' }}>
      {icon}
    </div>
    <div>
      <p style={{ fontSize:'28px', fontWeight:900, color:'var(--text-primary)' }}>{typeof value==='number'?value.toLocaleString():value}</p>
      <p style={{ color:'var(--text-secondary)', fontSize:'13px' }}>{label}</p>
    </div>
  </div>
);

export default function ArtistDashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/stats/artist').then(r => { setStats(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  return (
    <div className="fade-in" style={{ padding:'32px', maxWidth:'1200px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'32px' }}>
        <div>
          <h1 style={{ fontSize:'28px', fontWeight:900, marginBottom:'4px' }}>Artist Dashboard</h1>
          <p style={{ color:'var(--text-secondary)', fontSize:'14px' }}>Welcome back, {user?.displayName||user?.username}</p>
        </div>
        <Link to="/upload" style={{ display:'flex', alignItems:'center', gap:'8px', background:'var(--accent)', color:'#000', padding:'12px 24px', borderRadius:'100px', textDecoration:'none', fontWeight:700, fontSize:'14px', transition:'transform 0.15s' }}
          onMouseEnter={e=>e.currentTarget.style.transform='scale(1.03)'}
          onMouseLeave={e=>e.currentTarget.style.transform='scale(1)'}>
          <FaUpload size={14}/> Upload Song
        </Link>
      </div>

      {loading ? (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px,1fr))', gap:'16px' }}>
          {Array(4).fill(0).map((_,i) => <div key={i} className="skeleton" style={{ height:'100px', borderRadius:'12px' }}/>)}
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px,1fr))', gap:'16px', marginBottom:'32px' }}>
          <StatCard icon={<FaMusic/>} label="Total Songs" value={stats?.totalSongs||0} color="#1DB954"/>
          <StatCard icon={<FaPlay/>} label="Total Plays" value={stats?.totalPlays||0} color="#42a5f5"/>
          <StatCard icon={<FaHeart/>} label="Total Likes" value={stats?.totalLikes||0} color="#ef5350"/>
          <StatCard icon={<FaUsers/>} label="Followers" value={stats?.followers||0} color="#BB86FC"/>
        </div>
      )}

      {/* Top Songs */}
      {stats?.topSongs?.length > 0 && (
        <div>
          <h2 style={{ fontSize:'20px', fontWeight:900, marginBottom:'16px', display:'flex', alignItems:'center', gap:'10px' }}>
            <FaChartLine color="var(--accent)"/> Top Performing Songs
          </h2>
          <div style={{ background:'var(--bg-secondary)', borderRadius:'12px', overflow:'hidden' }}>
            {stats.topSongs.map((song, i) => (
              <div key={song._id} style={{ display:'flex', alignItems:'center', gap:'16px', padding:'16px 20px', borderBottom:'1px solid var(--border)', transition:'background 0.15s' }}
                onMouseEnter={e=>e.currentTarget.style.background='var(--bg-hover)'}
                onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
                <span style={{ color:'var(--text-muted)', fontSize:'14px', minWidth:'24px', textAlign:'center' }}>{i+1}</span>
                <img src={song.coverImage||`https://picsum.photos/seed/${song._id}/40/40`} alt="" style={{ width:'40px', height:'40px', borderRadius:'4px', objectFit:'cover' }} />
                <div style={{ flex:1 }}>
                  <p style={{ fontWeight:600, fontSize:'14px', color:'var(--text-primary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{song.title}</p>
                  <p style={{ fontSize:'12px', color:'var(--text-secondary)' }}>{song.plays?.toLocaleString()} plays · {song.likes} likes</p>
                </div>
                <div style={{ display:'flex', gap:'8px' }}>
                  {song.isApproved ? <span style={{ background:'rgba(29,185,84,0.15)', color:'var(--accent)', padding:'4px 10px', borderRadius:'100px', fontSize:'11px', fontWeight:700 }}>Live</span>
                  : <span style={{ background:'rgba(255,165,0,0.15)', color:'#ffa500', padding:'4px 10px', borderRadius:'100px', fontSize:'11px', fontWeight:700 }}>Pending</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(180px,1fr))', gap:'16px', marginTop:'32px' }}>
        {[
          { label:'Upload New Song', icon:'🎵', to:'/upload', bg:'linear-gradient(135deg,#1a3a2a,#0d1f17)' },
          { label:'Manage My Music', icon:'📋', to:'/my-music', bg:'linear-gradient(135deg,#1a1a3a,#0d0d1f)' },
          { label:'View Profile', icon:'👤', to:`/profile/${user?.username}`, bg:'linear-gradient(135deg,#2a1a3a,#1a0d1f)' },
        ].map(item => (
          <Link key={item.to} to={item.to} style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'28px', background:item.bg, borderRadius:'12px', textDecoration:'none', border:'1px solid var(--border)', transition:'transform 0.15s, border 0.15s', textAlign:'center' }}
            onMouseEnter={e=>{ e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.borderColor='var(--accent)'; }}
            onMouseLeave={e=>{ e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.borderColor='var(--border)'; }}>
            <span style={{ fontSize:'32px', marginBottom:'10px' }}>{item.icon}</span>
            <span style={{ color:'#fff', fontWeight:700, fontSize:'14px' }}>{item.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
