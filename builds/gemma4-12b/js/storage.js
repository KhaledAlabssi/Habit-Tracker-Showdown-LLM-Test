const STORAGE_KEY = 'habit_tracker_data';

export function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function loadData() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : { habits: [], theme: 'light' };
}

export function setHabitData(habits) {
    const data = loadData();
    data.habits = habits;
    saveData(data);
}

export function setTheme(theme) {
    const data = loadData();
    data.theme = theme;
    saveData(data);
}

export function getTheme() {
    const data = loadData();
    return data.theme;
}
