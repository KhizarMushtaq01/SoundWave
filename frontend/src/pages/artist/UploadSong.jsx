import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUpload, FaMusic, FaImage, FaTimes } from 'react-icons/fa';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const GENRES = ['pop','rock','hip-hop','r&b','electronic','jazz','classical','country','latin','indie','metal','folk','blues','reggae','soul','dance','alternative','other'];

export default function UploadSong() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title:'', genre:[], tags:'', lyrics:'', isPublic:true, isExplicit:false, language:'English', mood:'', bpm:'' });
  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef();
  const coverRef = useRef();

  const handleCover = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCoverFile(file);
    const url = URL.createObjectURL(file);
    setCoverPreview(url);
  };

  const handleAudio = (e) => {
    const file = e.target.files[0];
    if (file) setAudioFile(file);
  };

  const toggleGenre = (g) => {
    setForm(f => ({ ...f, genre: f.genre.includes(g) ? f.genre.filter(x=>x!==g) : [...f.genre, g] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!audioFile) return toast.error('Please select an audio file');
    if (!form.title.trim()) return toast.error('Please enter a song title');
    setUploading(true);
    const formData = new FormData();
    formData.append('audio', audioFile);
    if (coverFile) formData.append('cover', coverFile);
    Object.entries(form).forEach(([k,v]) => formData.append(k, Array.isArray(v) ? v.join(',') : v));
    try {
      const { data } = await api.post('/songs', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => setProgress(Math.round((e.loaded / e.total) * 100))
      });
      toast.success('Song uploaded! It will be live after review.');
      navigate('/my-music');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally { setUploading(false); setProgress(0); }
  };

  const inp = { width:'100%', background:'var(--bg-primary)', border:'1px solid var(--border)', color:'var(--text-primary)', padding:'12px 14px', borderRadius:'8px', fontSize:'14px', outline:'none', transition:'border 0.2s' };
  const focus = e => e.target.style.borderColor='var(--accent)';
  const blur = e => e.target.style.borderColor='var(--border)';
  const label = (txt) => <label style={{ fontSize:'13px', fontWeight:600, display:'block', marginBottom:'6px', color:'var(--text-secondary)' }}>{txt}</label>;

  return (
    <div className="fade-in" style={{ padding:'32px', maxWidth:'800px' }}>
      <h1 style={{ fontSize:'28px', fontWeight:900, marginBottom:'8px' }}>Upload a Song</h1>
      <p style={{ color:'var(--text-secondary)', marginBottom:'32px', fontSize:'14px' }}>Your song will be reviewed before going live. Make sure it meets our community guidelines.</p>

      <form onSubmit={handleSubmit}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap:'32px', marginBottom:'32px' }}>
          {/* Cover Image */}
          <div>
            {label('Cover Image')}
            <div onClick={()=>coverRef.current?.click()} style={{ width:'100%', aspectRatio:'1', background: coverPreview?'none':'var(--bg-secondary)', borderRadius:'8px', border:`2px dashed ${coverPreview?'transparent':'var(--border)'}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', overflow:'hidden', position:'relative', transition:'border 0.2s' }}
              onMouseEnter={e=>{ if(!coverPreview) e.currentTarget.style.borderColor='var(--accent)'; }}
              onMouseLeave={e=>{ if(!coverPreview) e.currentTarget.style.borderColor='var(--border)'; }}>
              {coverPreview ? (
                <>
                  <img src={coverPreview} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                  <button type="button" onClick={e=>{e.stopPropagation();setCoverFile(null);setCoverPreview('');}} style={{ position:'absolute', top:'8px', right:'8px', background:'rgba(0,0,0,0.7)', border:'none', color:'#fff', width:'28px', height:'28px', borderRadius:'50%', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <FaTimes size={12}/>
                  </button>
                </>
              ) : (
                <div style={{ textAlign:'center', padding:'20px' }}>
                  <FaImage size={32} color="var(--text-muted)" style={{ marginBottom:'8px' }}/>
                  <p style={{ color:'var(--text-muted)', fontSize:'13px' }}>Click to upload cover</p>
                </div>
              )}
            </div>
            <input ref={coverRef} type="file" accept="image/*" onChange={handleCover} style={{ display:'none' }}/>
          </div>

          {/* Song details */}
          <div style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
            <div>
              {label('Song Title *')}
              <input style={inp} value={form.title} onChange={e=>setForm({...form,title:e.target.value})} onFocus={focus} onBlur={blur} placeholder="Enter song title" required />
            </div>
            <div>
              {label('Audio File *')}
              <div onClick={()=>audioRef.current?.click()} style={{ background:'var(--bg-primary)', border:`2px dashed ${audioFile?'var(--accent)':'var(--border)'}`, borderRadius:'8px', padding:'20px', cursor:'pointer', textAlign:'center', transition:'border 0.2s' }}>
                <FaMusic size={20} color={audioFile?'var(--accent)':'var(--text-muted)'} style={{ marginBottom:'8px' }}/>
                <p style={{ color: audioFile?'var(--accent)':'var(--text-muted)', fontSize:'14px', fontWeight:600 }}>
                  {audioFile ? audioFile.name : 'Click to upload MP3, WAV, FLAC...'}
                </p>
                {audioFile && <p style={{ fontSize:'12px', color:'var(--text-secondary)', marginTop:'4px' }}>{(audioFile.size/1024/1024).toFixed(1)} MB</p>}
              </div>
              <input ref={audioRef} type="file" accept="audio/*" onChange={handleAudio} style={{ display:'none' }}/>
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
              <div>
                {label('Language')}
                <input style={inp} value={form.language} onChange={e=>setForm({...form,language:e.target.value})} onFocus={focus} onBlur={blur} placeholder="English"/>
              </div>
              <div>
                {label('Mood')}
                <input style={inp} value={form.mood} onChange={e=>setForm({...form,mood:e.target.value})} onFocus={focus} onBlur={blur} placeholder="Happy, Sad, Energetic..."/>
              </div>
            </div>
          </div>
        </div>

        {/* Genre */}
        <div style={{ marginBottom:'20px' }}>
          {label('Genre (select all that apply)')}
          <div style={{ display:'flex', flexWrap:'wrap', gap:'8px' }}>
            {GENRES.map(g => (
              <button type="button" key={g} onClick={()=>toggleGenre(g)} style={{ padding:'6px 16px', borderRadius:'100px', border:`1px solid ${form.genre.includes(g)?'var(--accent)':'var(--border)'}`, background: form.genre.includes(g)?'rgba(29,185,84,0.15)':'transparent', color: form.genre.includes(g)?'var(--accent)':'var(--text-secondary)', cursor:'pointer', fontSize:'13px', fontWeight:600, textTransform:'capitalize', transition:'all 0.15s' }}>
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div style={{ marginBottom:'20px' }}>
          {label('Tags (comma separated)')}
          <input style={inp} value={form.tags} onChange={e=>setForm({...form,tags:e.target.value})} onFocus={focus} onBlur={blur} placeholder="summer, chill, vibes, workout..." />
        </div>

        {/* Lyrics */}
        <div style={{ marginBottom:'20px' }}>
          {label('Lyrics (optional)')}
          <textarea style={{...inp, resize:'vertical', minHeight:'120px'}} value={form.lyrics} onChange={e=>setForm({...form,lyrics:e.target.value})} onFocus={focus} onBlur={blur} placeholder="Enter song lyrics..." />
        </div>

        {/* Options */}
        <div style={{ display:'flex', gap:'24px', marginBottom:'28px' }}>
          {[['isPublic','Make public'],['isExplicit','Contains explicit content']].map(([key,lbl])=>(
            <label key={key} style={{ display:'flex', alignItems:'center', gap:'8px', cursor:'pointer', fontSize:'14px' }}>
              <input type="checkbox" checked={form[key]} onChange={e=>setForm({...form,[key]:e.target.checked})} style={{ width:'16px', height:'16px', accentColor:'var(--accent)', cursor:'pointer' }}/>
              <span style={{ color:'var(--text-secondary)' }}>{lbl}</span>
            </label>
          ))}
        </div>

        {/* Upload progress */}
        {uploading && progress > 0 && (
          <div style={{ marginBottom:'20px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'6px' }}>
              <span style={{ fontSize:'13px', color:'var(--text-secondary)' }}>Uploading...</span>
              <span style={{ fontSize:'13px', color:'var(--accent)', fontWeight:700 }}>{progress}%</span>
            </div>
            <div style={{ height:'6px', background:'var(--bg-secondary)', borderRadius:'3px' }}>
              <div style={{ height:'100%', background:'var(--accent)', borderRadius:'3px', transition:'width 0.2s', width:`${progress}%` }}/>
            </div>
          </div>
        )}

        <button type="submit" disabled={uploading} style={{ display:'flex', alignItems:'center', gap:'10px', background:'var(--accent)', color:'#000', border:'none', padding:'14px 32px', borderRadius:'100px', fontWeight:700, fontSize:'15px', cursor:uploading?'not-allowed':'pointer', opacity:uploading?0.7:1, transition:'all 0.15s' }}
          onMouseEnter={e=>!uploading&&(e.currentTarget.style.transform='scale(1.03)')}
          onMouseLeave={e=>e.currentTarget.style.transform='scale(1)'}>
          <FaUpload/> {uploading ? 'Uploading...' : 'Upload Song'}
        </button>
      </form>
    </div>
  );
}
