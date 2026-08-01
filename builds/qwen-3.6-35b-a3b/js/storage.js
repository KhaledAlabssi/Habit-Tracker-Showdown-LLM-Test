const Storage = (() => {
  const HABITS_KEY = 'habit-tracker-habits';
  const THEME_KEY = 'habit-tracker-theme';

  function getHabits() {
    try {
      const data = localStorage.getItem(HABITS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to parse habits from localStorage:', e);
      return [];
    }
  }

  function saveHabits(habits) {
    try {
      localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
    } catch (e) {
      console.error('Failed to save habits to localStorage:', e);
    }
  }

  function getTheme() {
    try {
      return localStorage.getItem(THEME_KEY) || 'light';
    } catch (e) {
      return 'light';
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      console.error('Failed to save theme:', e);
    }
  }

  function toggleTheme() {
    const current = getTheme();
    const next = current === 'dark' ? 'light' : 'dark';
    saveTheme(next);
    return next;
  }

  return {
    getHabits,
    saveHabits,
    getTheme,
    saveTheme,
    toggleTheme
  };
})();
