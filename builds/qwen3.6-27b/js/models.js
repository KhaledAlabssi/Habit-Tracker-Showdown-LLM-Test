const COLOUR_PALETTE = [
  { name: 'Red',    value: '#e74c3c' },
  { name: 'Orange', value: '#e67e22' },
  { name: 'Yellow', value: '#f1c40f' },
  { name: 'Green',  value: '#2ecc71' },
  { name: 'Teal',   value: '#1abc9c' },
  { name: 'Blue',   value: '#3498db' },
  { name: 'Purple', value: '#9b59b6' },
  { name: 'Pink',   value: '#e84393' },
];

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

function createHabit(name, colour, target) {
  return {
    id: generateId(),
    name: name.trim(),
    colour: colour,
    target: target,
    createdAt: new Date().toISOString().slice(0, 10),
    completions: {},
  };
}

function getTodayStr() {
  return new Date().toISOString().slice(0, 10);
}

function getLastNDays(n) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

function formatDateShort(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${dayNames[d.getDay()]} ${monthNames[d.getMonth()]} ${d.getDate()}`;
}

function getMonday() {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now);
  monday.setDate(diff);
  return monday.toISOString().slice(0, 10);
}

function getCurrentWeekDates() {
  const monday = getMonday();
  const dates = [];
  const d = new Date(monday + 'T00:00:00');
  for (let i = 0; i < 7; i++) {
    dates.push(d.toISOString().slice(0, 10));
    d.setDate(d.getDate() + 1);
  }
  return dates;
}

function getCurrentStreak(habit) {
  const today = getTodayStr();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  /*
   * Streak rule: the current streak is the number of consecutive days
   * the habit was completed, counting backwards from today (if today
   * is done) or yesterday (if today is not done). The streak breaks
   * if there is a gap of one or more uncompleted days.
   */
  let streak = 0;

  if (habit.completions[today]) {
    let checkDate = new Date(today + 'T00:00:00');
    while (true) {
      const checkStr = checkDate.toISOString().slice(0, 10);
      if (habit.completions[checkStr]) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
  } else if (habit.completions[yesterdayStr]) {
    let checkDate = new Date(yesterdayStr + 'T00:00:00');
    while (true) {
      const checkStr = checkDate.toISOString().slice(0, 10);
      if (habit.completions[checkStr]) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
  }

  return streak;
}

function getWeeklyCount(habit) {
  const weekDates = getCurrentWeekDates();
  let count = 0;
  for (const date of weekDates) {
    if (habit.completions[date]) {
      count++;
    }
  }
  return count;
}

function isBehindTarget(habit) {
  const mondayStr = getMonday();
  const today = new Date();
  const monday = new Date(mondayStr + 'T00:00:00');
  const daysElapsed = Math.floor((today - monday) / (1000 * 60 * 60 * 24)) + 1;
  const targetPerDay = habit.target / 7;
  const expectedByNow = Math.min(targetPerDay * daysElapsed, habit.target);
  const actual = getWeeklyCount(habit);
  return actual < Math.floor(expectedByNow);
}

function getTotalWeeklyCheckoffs(habits) {
  let total = 0;
  for (const habit of habits) {
    total += getWeeklyCount(habit);
  }
  return total;
}

function toggleCompletion(habit, dateStr) {
  if (habit.completions[dateStr]) {
    delete habit.completions[dateStr];
  } else {
    habit.completions[dateStr] = true;
  }
  return habit;
}
