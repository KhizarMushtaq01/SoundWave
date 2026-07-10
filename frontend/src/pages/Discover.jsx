import { useEffect, useState } from 'react';
import api from '../utils/api';
import { SongCard } from '../components/ui/SongComponents';

const GENRES = ['pop','rock','hip-hop','r&b','electronic','jazz','classical','country','latin','indie','metal','folk'];

export default function Discover() {
  const [songs, setSongs] = useState([]);
  const [genre, setGenre] = useState('');
  const [sort, setSort] = useState('-plays');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ sort, page, limit: 24 });
        if (genre) params.set('genre', genre);
        const { data } = await api.get(`/songs?${params}`);
        setSongs(data.songs || []);
        setTotal(data.total || 0);
      } catch (_) {}
      setLoading(false);
    };
    load();
  }, [genre, sort, page]);

  return (
    <div className="fade-in" style={{ padding:'24px 32px', maxWidth:'1400px' }}>
      <h1 style={{ fontSize:'32px', fontWeight:900, marginBottom:'24px' }}>Discover</h1>

      {/* Filters */}
      <div style={{ display:'flex', gap:'12px', marginBottom:'28px', flexWrap:'wrap', alignItems:'center' }}>
        <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
          <button onClick={()=>{setGenre('');setPage(1);}} style={{ padding:'8px 18px', borderRadius:'100px', border:'none', cursor:'pointer', fontWeight:600, fontSize:'13px', background: genre==='' ? '#fff' : 'var(--bg-secondary)', color: genre==='' ? '#000' : 'var(--text-secondary)', transition:'all 0.15s' }}>All</button>
          {GENRES.map(g=>(
            <button key={g} onClick={()=>{setGenre(g);setPage(1);}} style={{ padding:'8px 18px', borderRadius:'100px', border:'none', cursor:'pointer', fontWeight:600, fontSize:'13px', textTransform:'capitalize', background: genre===g ? 'var(--accent)' : 'var(--bg-secondary)', color: genre===g ? '#000' : 'var(--text-secondary)', transition:'all 0.15s' }}>{g}</button>
          ))}
        </div>
        <div style={{ marginLeft:'auto' }}>
          <select value={sort} onChange={e=>{setSort(e.target.value);setPage(1);}} style={{ background:'var(--bg-secondary)', border:'1px solid var(--border)', color:'var(--text-primary)', padding:'8px 16px', borderRadius:'8px', fontSize:'13px', outline:'none', cursor:'pointer' }}>
            <option value="-plays">Most Popular</option>
            <option value="-createdAt">Newest First</option>
            <option value="-likes">Most Liked</option>
            <option value="title">A-Z</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(160px,1fr))', gap:'16px' }}>
          {Array(24).fill(0).map((_,i)=>(
            <div key={i} style={{ background:'var(--bg-secondary)', borderRadius:'8px', padding:'16px' }}>
              <div className="skeleton" style={{ width:'100%', aspectRatio:'1', borderRadius:'6px', marginBottom:'12px' }} />
              <div className="skeleton" style={{ height:'14px', marginBottom:'8px' }} />
              <div className="skeleton" style={{ height:'12px', width:'70%' }} />
            </div>
          ))}
        </div>
      ) : songs.length === 0 ? (
        <div style={{ textAlign:'center', padding:'60px', color:'var(--text-secondary)' }}>
          <p style={{ fontSize:'20px', fontWeight:700, marginBottom:'8px' }}>No songs found</p>
          <p>Try a different genre or sort</p>
        </div>
      ) : (
        <>
          <p style={{ color:'var(--text-secondary)', fontSize:'14px', marginBottom:'16px' }}>{total} songs</p>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(160px,1fr))', gap:'16px' }}>
            {songs.map(s => <SongCard key={s._id} song={s} queue={songs} />)}
          </div>
          {/* Pagination */}
          <div style={{ display:'flex', justifyContent:'center', gap:'8px', marginTop:'32px' }}>
            {page > 1 && <button onClick={()=>setPage(p=>p-1)} style={{ padding:'8px 20px', background:'var(--bg-secondary)', border:'none', color:'#fff', borderRadius:'8px', cursor:'pointer', fontWeight:600 }}>Previous</button>}
            <span style={{ padding:'8px 16px', color:'var(--text-secondary)', fontSize:'14px' }}>Page {page}</span>
            {songs.length === 24 && <button onClick={()=>setPage(p=>p+1)} style={{ padding:'8px 20px', background:'var(--bg-secondary)', border:'none', color:'#fff', borderRadius:'8px', cursor:'pointer', fontWeight:600 }}>Next</button>}
          </div>
        </>
      )}
    </div>
  );
}
