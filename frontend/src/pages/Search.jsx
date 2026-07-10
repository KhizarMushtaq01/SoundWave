import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FaSearch, FaMusic, FaUser, FaList, FaCompactDisc } from 'react-icons/fa';
import api from '../utils/api';
import { SongRow } from '../components/ui/SongComponents';
import usePlayerStore from '../store/playerStore';

const GENRES = ['pop','rock','hip-hop','r&b','electronic','jazz','classical','country','latin','indie','metal','folk'];
const GENRE_COLORS = ['#e040fb','#ef5350','#ff9800','#26a69a','#42a5f5','#ffee58','#ab47bc','#66bb6a','#ec407a','#5c6bc0','#78909c','#8d6e63'];

export default function Search() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [results, setResults] = useState({ songs:[], artists:[], playlists:[], albums:[] });
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('all');
  const { playSong } = usePlayerStore();

  useEffect(() => {
    const q = params.get('q');
    if (q) { setQuery(q); doSearch(q); }
  }, [params]);

  const doSearch = async (q) => {
    if (!q?.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/search?q=${encodeURIComponent(q)}`);
      setResults(data);
    } catch (_) {}
    setLoading(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) setParams({ q: query });
  };

  const hasResults = query && (results.songs?.length || results.artists?.length || results.playlists?.length || results.albums?.length);

  return (
    <div className="fade-in" style={{ padding:'24px 32px', maxWidth:'1400px' }}>
      <h1 style={{ fontSize:'32px', fontWeight:900, marginBottom:'24px' }}>Search</h1>

      <form onSubmit={handleSubmit} style={{ marginBottom:'32px', maxWidth:'600px' }}>
        <div style={{ position:'relative' }}>
          <FaSearch style={{ position:'absolute', left:'16px', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} size={16} />
          <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="What do you want to listen to?"
            style={{ width:'100%', background:'#fff', color:'#000', padding:'16px 16px 16px 46px', borderRadius:'100px', fontSize:'16px', border:'none', outline:'none', fontWeight:500 }}
            autoFocus />
        </div>
      </form>

      {!query ? (
        <>
          <h2 style={{ fontSize:'22px', fontWeight:900, marginBottom:'20px' }}>Browse all</h2>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(160px, 1fr))', gap:'16px' }}>
            {GENRES.map((g, i) => (
              <div key={g} onClick={()=>{ setQuery(g); setParams({q:g}); }}
                style={{ background:GENRE_COLORS[i], borderRadius:'8px', padding:'24px 16px', cursor:'pointer', position:'relative', overflow:'hidden', minHeight:'100px', transition:'transform 0.15s' }}
                onMouseEnter={e=>e.currentTarget.style.transform='scale(1.03)'}
                onMouseLeave={e=>e.currentTarget.style.transform='scale(1)'}>
                <p style={{ fontWeight:900, fontSize:'18px', color:'#fff', textTransform:'capitalize', textShadow:'0 2px 4px rgba(0,0,0,0.3)' }}>{g}</p>
                <div style={{ position:'absolute', bottom:'-8px', right:'-8px', fontSize:'60px', opacity:0.3, transform:'rotate(-20deg)' }}>🎵</div>
              </div>
            ))}
          </div>
        </>
      ) : loading ? (
        <div style={{ textAlign:'center', padding:'60px', color:'var(--text-secondary)' }}>Searching...</div>
      ) : !hasResults ? (
        <div style={{ textAlign:'center', padding:'60px' }}>
          <div style={{ fontSize:'48px', marginBottom:'16px' }}>🔍</div>
          <p style={{ fontSize:'20px', fontWeight:700, marginBottom:'8px' }}>No results for "{query}"</p>
          <p style={{ color:'var(--text-secondary)' }}>Try different keywords or check spelling</p>
        </div>
      ) : (
        <>
          {/* Tabs */}
          <div style={{ display:'flex', gap:'8px', marginBottom:'28px', flexWrap:'wrap' }}>
            {['all','songs','artists','playlists','albums'].map(t => (
              <button key={t} onClick={()=>setTab(t)} style={{ padding:'8px 20px', borderRadius:'100px', border:'none', cursor:'pointer', fontWeight:600, fontSize:'14px', textTransform:'capitalize', transition:'all 0.15s', background: tab===t ? '#fff' : 'var(--bg-secondary)', color: tab===t ? '#000' : 'var(--text-secondary)' }}>
                {t}
              </button>
            ))}
          </div>

          {/* Songs */}
          {(tab==='all'||tab==='songs') && results.songs?.length > 0 && (
            <div style={{ marginBottom:'32px' }}>
              <h3 style={{ fontSize:'18px', fontWeight:900, marginBottom:'12px' }}>Songs</h3>
              <div style={{ background:'var(--bg-secondary)', borderRadius:'8px' }}>
                {results.songs.map((s,i)=><SongRow key={s._id} song={s} index={i} queue={results.songs}/>)}
              </div>
            </div>
          )}

          {/* Artists */}
          {(tab==='all'||tab==='artists') && results.artists?.length > 0 && (
            <div style={{ marginBottom:'32px' }}>
              <h3 style={{ fontSize:'18px', fontWeight:900, marginBottom:'12px' }}>Artists</h3>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(150px, 1fr))', gap:'16px' }}>
                {results.artists.map(a=>(
                  <Link key={a._id} to={`/artist/${a._id}`} style={{ textDecoration:'none', textAlign:'center', padding:'20px 12px', background:'var(--bg-secondary)', borderRadius:'8px', display:'block', transition:'background 0.15s' }}
                    onMouseEnter={e=>e.currentTarget.style.background='var(--bg-hover)'}
                    onMouseLeave={e=>e.currentTarget.style.background='var(--bg-secondary)'}>
                    <img src={a.avatar||`https://api.dicebear.com/7.x/initials/svg?seed=${a.username}`} alt="" style={{ width:'80px', height:'80px', borderRadius:'50%', objectFit:'cover', marginBottom:'12px' }} />
                    <p style={{ fontWeight:700, fontSize:'14px', color:'var(--text-primary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{a.displayName||a.username}</p>
                    <p style={{ fontSize:'12px', color:'var(--text-secondary)', marginTop:'4px' }}>Artist</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Playlists */}
          {(tab==='all'||tab==='playlists') && results.playlists?.length > 0 && (
            <div style={{ marginBottom:'32px' }}>
              <h3 style={{ fontSize:'18px', fontWeight:900, marginBottom:'12px' }}>Playlists</h3>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(160px, 1fr))', gap:'16px' }}>
                {results.playlists.map(pl=>(
                  <Link key={pl._id} to={`/playlist/${pl._id}`} style={{ textDecoration:'none', background:'var(--bg-secondary)', borderRadius:'8px', padding:'16px', display:'block' }}
                    onMouseEnter={e=>e.currentTarget.style.background='var(--bg-hover)'}
                    onMouseLeave={e=>e.currentTarget.style.background='var(--bg-secondary)'}>
                    <img src={pl.coverImage||`https://picsum.photos/seed/${pl._id}/160/160`} alt="" style={{ width:'100%', aspectRatio:'1', borderRadius:'6px', objectFit:'cover', marginBottom:'10px' }} />
                    <p style={{ fontWeight:600, fontSize:'13px', color:'var(--text-primary)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{pl.name}</p>
                    <p style={{ fontSize:'12px', color:'var(--text-secondary)', marginTop:'4px' }}>By {pl.ownerName}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
