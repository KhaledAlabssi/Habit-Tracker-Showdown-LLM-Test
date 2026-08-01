export const logic = {
  // streak rule: consecutive days done, ending today or yesterday
  calculateStreak(history) {
    let streak = 0;
    let currentDate = new Date();
    
    const todayStr = currentDate.toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    let checkDate;
    if (history[todayStr]) {
      checkDate = new Date(todayStr);
    } else if (history[yesterdayStr]) {
      checkDate = new Date(yesterdayStr);
    } else {
      return 0;
    }

    while (true) {
      const dateStr = checkDate.toISOString().split('T')[0];
      if (history[dateStr]) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  },

  getWeeklyCount(history) {
    const now = new Date();
    const startOfWeek = new Date(now);
    // Set to Sunday of current week
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    let count = 0;
    for (const dateStr in history) {
      const date = new Date(dateStr);
      if (date >= startOfWeek && history[dateStr]) {
        count++;
      }
    }
    return count;
  },

  getOverallSummary(habits) {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    let totalCheckOffs = 0;
    habits.forEach(habit => {
      for (const dateStr in habit.history) {
        const date = new Date(dateStr);
        if (date >= startOfWeek && habit.history[dateStr]) {
          totalCheckOffs++;
        }
      }
    });
    return totalCheckOffs;
  },

  filterHabits(habits, { color, onlyBehind }) {
    return habits.filter(habit => {
      const matchesColor = !color || habit.color === color;
      
      let matchesBehind = true;
      if (onlyBehind) {
        const count = this.getWeeklyCount(habit.history);
        matchesBehind = count < habit.targetDaysPerWeek;
      }

      return matchesColor && matchesBehind;
    });
  },

  validateHabit(name, targetDaysPerWeek, existingHabits) {
    if (!name || name.trim() === '') {
      return { valid: false, error: 'Name is required.' };
    }
    if (existingHabits.some(h => h.name.toLowerCase() === name.trim().toLowerCase())) {
      return { valid: false, error: 'A habit with this name already exists.' };
    }
    const target = parseInt(targetDaysPerWeek, 10);
    if (isNaN(target) || target < 1 || target > 7) {
      return { valid: false, error: 'Target days must be between 1 and 7.' };
    }
    return { valid: true, target };
  }
};
