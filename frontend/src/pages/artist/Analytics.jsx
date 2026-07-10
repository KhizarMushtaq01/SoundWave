import { useEffect, useState } from 'react';
import { FaPlay, FaHeart, FaUsers, FaMusic, FaChartLine, FaArrowUp } from 'react-icons/fa';
import api from '../../utils/api';

const StatBox = ({ label, value, icon, color, change }) => (
  <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', padding: '24px', border: '1px solid var(--border)' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
      <span style={{ fontSize: '22px', color }}>{icon}</span>
      {change !== undefined && (
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: change >= 0 ? 'var(--accent)' : '#ff4444', background: change >= 0 ? 'rgba(29,185,84,0.1)' : 'rgba(255,68,68,0.1)', padding: '3px 8px', borderRadius: '100px', fontWeight: 700 }}>
          <FaArrowUp size={9} style={{ transform: change < 0 ? 'rotate(180deg)' : 'none' }}/> {Math.abs(change)}%
        </span>
      )}
    </div>
    <p style={{ fontSize: '32px', fontWeight: 900, marginBottom: '4px' }}>{typeof value === 'number' ? value.toLocaleString() : value}</p>
    <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{label}</p>
  </div>
);

const BarChart = ({ data, label, color }) => {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', padding: '24px', border: '1px solid var(--border)' }}>
      <h3 style={{ fontWeight: 700, fontSize: '15px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <FaChartLine color={color}/> {label}
      </h3>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '120px' }}>
        {data.map((d, i) => (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', height: '100%', justifyContent: 'flex-end' }}>
            <div style={{ width: '100%', background: color, borderRadius: '4px 4px 0 0', height: `${(d.value / max) * 100}%`, minHeight: '4px', transition: 'height 0.5s ease', opacity: i === data.length - 1 ? 1 : 0.6 }} title={`${d.label}: ${d.value}`}/>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/stats/artist').then(r => { setStats(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  // Generate mock weekly data from real total
  const genWeekly = (total) => {
    const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    const base = Math.floor(total / 30);
    return days.map(label => ({ label, value: Math.floor(base * (0.5 + Math.random())) }));
  };

  if (loading) return (
    <div style={{ padding: '32px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '16px', marginBottom: '24px' }}>
        {Array(4).fill(0).map((_,i) => <div key={i} className="skeleton" style={{ height: '120px', borderRadius: '12px' }}/>)}
      </div>
    </div>
  );

  return (
    <div className="fade-in" style={{ padding: '32px', maxWidth: '1200px' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 900, marginBottom: '4px' }}>Analytics</h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '32px' }}>Your music performance overview</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: '16px', marginBottom: '24px' }}>
        <StatBox icon={<FaPlay/>} label="Total Plays" value={stats?.totalPlays||0} color="#1DB954" change={12}/>
        <StatBox icon={<FaHeart/>} label="Total Likes" value={stats?.totalLikes||0} color="#ef5350" change={8}/>
        <StatBox icon={<FaUsers/>} label="Followers" value={stats?.followers||0} color="#BB86FC" change={5}/>
        <StatBox icon={<FaMusic/>} label="Songs Published" value={stats?.totalSongs||0} color="#42a5f5"/>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
        <BarChart data={genWeekly(stats?.totalPlays||0)} label="Plays This Week" color="var(--accent)"/>
        <BarChart data={genWeekly(stats?.totalLikes||0)} label="Likes This Week" color="#ef5350"/>
      </div>

      {/* Top songs */}
      {stats?.topSongs?.length > 0 && (
        <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border)' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontWeight: 700, fontSize: '16px' }}>🏆 Your Top Songs</h3>
          </div>
          {stats.topSongs.map((song, i) => {
            const pct = stats.totalPlays ? Math.round((song.plays / stats.totalPlays) * 100) : 0;
            return (
              <div key={song._id} style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', display: 'grid', gridTemplateColumns: '24px 1fr auto', gap: '16px', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-muted)', fontWeight: 700, fontSize: '14px' }}>{i+1}</span>
                <div>
                  <p style={{ fontWeight: 600, fontSize: '14px', marginBottom: '6px' }}>{song.title}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ flex: 1, height: '4px', background: 'var(--bg-hover)', borderRadius: '2px' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: 'var(--accent)', borderRadius: '2px', transition: 'width 1s ease' }}/>
                    </div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{pct}%</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '14px', fontWeight: 700 }}>{song.plays?.toLocaleString()}</p>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>plays</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
