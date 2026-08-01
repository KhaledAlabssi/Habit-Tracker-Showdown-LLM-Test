import { STORAGE_KEY, THEME_KEY } from './constants.js';

export const storage = {
  saveHabits(habits) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  },

  getHabits() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
  },

  getTheme() {
    return localStorage.getItem(THEME_KEY) || 'light';
  }
};
