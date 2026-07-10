import { create } from 'zustand';

const useThemeStore = create((set) => ({
  isDark: localStorage.getItem('sw_theme') !== 'light',
  toggle: () => set(s => {
    const isDark = !s.isDark;
    localStorage.setItem('sw_theme', isDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('light', !isDark);
    return { isDark };
  }),
  init: () => {
    const isDark = localStorage.getItem('sw_theme') !== 'light';
    if (!isDark) document.documentElement.classList.add('light');
  }
}));

export default useThemeStore;
