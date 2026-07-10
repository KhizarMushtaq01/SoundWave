import { create } from 'zustand';
import api from '../utils/api';

const usePlayerStore = create((set, get) => ({
  currentSong: null,
  queue: [],
  queueIndex: 0,
  isPlaying: false,
  volume: 0.8,
  muted: false,
  progress: 0,
  duration: 0,
  shuffle: false,
  repeat: 'none', // 'none' | 'one' | 'all'
  audioRef: null,

  setAudioRef: (ref) => set({ audioRef: ref }),

  playSong: async (song, queue = null) => {
    const { currentSong } = get();
    if (currentSong?._id === song._id) {
      get().togglePlay();
      return;
    }
    set({ currentSong: song, isPlaying: true, progress: 0 });
    if (queue) {
      const idx = queue.findIndex(s => s._id === song._id);
      set({ queue, queueIndex: idx >= 0 ? idx : 0 });
    }
    // Track play count
    try { await api.post(`/songs/${song._id}/play`); } catch (_) {}
  },

  togglePlay: () => {
    const { isPlaying, audioRef } = get();
    if (audioRef?.current) {
      isPlaying ? audioRef.current.pause() : audioRef.current.play();
    }
    set({ isPlaying: !isPlaying });
  },

  nextSong: () => {
    const { queue, queueIndex, shuffle, repeat } = get();
    if (!queue.length) return;
    let nextIdx;
    if (shuffle) {
      nextIdx = Math.floor(Math.random() * queue.length);
    } else if (queueIndex < queue.length - 1) {
      nextIdx = queueIndex + 1;
    } else if (repeat === 'all') {
      nextIdx = 0;
    } else return;
    const song = queue[nextIdx];
    set({ currentSong: song, queueIndex: nextIdx, isPlaying: true, progress: 0 });
    api.post(`/songs/${song._id}/play`).catch(() => {});
  },

  prevSong: () => {
    const { queue, queueIndex, progress, audioRef } = get();
    if (progress > 3) {
      if (audioRef?.current) audioRef.current.currentTime = 0;
      set({ progress: 0 });
      return;
    }
    if (queueIndex > 0) {
      const nextIdx = queueIndex - 1;
      set({ currentSong: queue[nextIdx], queueIndex: nextIdx, isPlaying: true, progress: 0 });
    }
  },

  setVolume: (vol) => {
    const { audioRef } = get();
    if (audioRef?.current) audioRef.current.volume = vol;
    set({ volume: vol, muted: vol === 0 });
  },

  toggleMute: () => {
    const { muted, volume, audioRef } = get();
    const newMuted = !muted;
    if (audioRef?.current) audioRef.current.volume = newMuted ? 0 : volume;
    set({ muted: newMuted });
  },

  setProgress: (val) => {
    const { audioRef } = get();
    if (audioRef?.current) audioRef.current.currentTime = val;
    set({ progress: val });
  },

  setDuration: (dur) => set({ duration: dur }),
  setCurrentProgress: (val) => set({ progress: val }),

  toggleShuffle: () => set(s => ({ shuffle: !s.shuffle })),

  toggleRepeat: () => set(s => ({
    repeat: s.repeat === 'none' ? 'all' : s.repeat === 'all' ? 'one' : 'none'
  })),

  addToQueue: (song) => set(s => ({ queue: [...s.queue, song] })),

  clearQueue: () => set({ queue: [], queueIndex: 0 }),

  formatTime: (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  },
}));

export default usePlayerStore;
