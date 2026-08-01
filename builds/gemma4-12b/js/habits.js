import { loadData, saveData, setHabitData } from './storage.js';
import { getDateString } from './utils.js';

export function getHabits() {
    const data = loadData();
    return data.habits;
}

export function addHabit(name, color, target) {
    const data = loadData();
    if (data.habits.some(h => h.name === name)) {
        throw new Error('Duplicate habit name');
    }
    const newHabit = {
        id: Date.now().toString(),
        name,
        color,
        target: parseInt(target),
        completions: [] // Array of "YYYY-MM-DD"
    };
    data.habits.push(newHabit);
    saveData(data);
    return newHabit;
}

export function toggleCompletion(habitId, dateStr) {
    const data = loadData();
    const habit = data.habits.find(h => h.id === habitId);
    if (!habit) return;

    const index = habit.completions.indexOf(dateStr);
    if (index > -1) {
        habit.completions.splice(index, 1);
    } else {
        habit.completions.push(dateStr);
    }
    saveData(data);
}

export function deleteHabit(habitId) {
    const data = loadData();
    data.habits = data.habits.filter(h => h.id !== habitId);
    saveData(data);
}

export function updateHabit(habitId, updates) {
    const data = loadData();
    const habit = data.habits.find(h => h.id === habitId);
    if (!habit) return;
    Object.assign(habit, updates);
    saveData(data);
}

export function getStreak(completions) {
    if (completions.length === 0) return 0;
    
    const today = new Date();
    const todayStr = getDateString(today);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = getDateString(yesterday);

    if (!completions.includes(todayStr) && !completions.includes(yesterdayStr)) {
        return 0;
    }
    
    let count = 0;
    let currentCheck = new Date();
    if (!completions.includes(todayStr)) {
        currentCheck.setDate(currentCheck.getDate() - 1);
    }
    
    while (completions.includes(getDateString(currentCheck))) {
        count++;
        currentCheck.setDate(currentCheck.getDate() - 1);
    }
    
    return count;
}

export function getWeeklyProgress(completions, target) {
    const today = new Date();
    const weekAgo = new Date();
    weekAgo.setDate(today.getDate() - 7);
    
    const count = completions.filter(dateStr => {
        const date = new Date(dateStr.replace(/-/g, '/'));
        return date >= weekAgo && date <= today;
    }).length;
    
    return {
        count,
        target,
        isBehind: count < target
    };
}
