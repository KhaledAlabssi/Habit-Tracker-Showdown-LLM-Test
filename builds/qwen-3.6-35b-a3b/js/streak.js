const Streak = (() => {
  /**
   * Get today's date as a YYYY-MM-DD string (local time).
   */
  function todayStr() {
    return formatDate(new Date());
  }

  /**
   * Format a Date as YYYY-MM-DD using local time.
   */
  function formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  /**
   * Get an array of the last 14 dates ending today (inclusive), oldest first.
   */
  function getLast14Days() {
    const dates = [];
    const today = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      dates.push(formatDate(d));
    }
    return dates;
  }

  /**
   * Get the date N days ago.
   */
  function daysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return formatDate(d);
  }

  /**
   * Calculate the current streak for a habit.
   *
   * Rule: The streak counts consecutive days done, ending on today or yesterday.
   * If today is not done and yesterday is not done, the streak is 0.
   * If today is done, we count backwards from today.
   * If today is not done but yesterday is done, we count backwards from yesterday.
   * If neither today nor yesterday is done, streak is 0.
   */
  function currentStreak(doneDates) {
    const today = todayStr();
    const yesterday = daysAgo(1);

    if (!doneDates.has(today) && !doneDates.has(yesterday)) {
      return 0;
    }

    let streak = 0;
    let checkDate = today;

    // If today isn't done, start from yesterday
    if (!doneDates.has(checkDate)) {
      checkDate = yesterday;
      if (!doneDates.has(checkDate)) {
        return 0;
      }
    }

    // Count consecutive days going backwards
    while (doneDates.has(checkDate)) {
      streak++;
      const d = new Date(checkDate);
      d.setDate(d.getDate() - 1);
      checkDate = formatDate(d);
    }

    return streak;
  }

  /**
   * Get the Monday-based ISO week identifier for a date.
   * Returns { year, week } where week is 1-indexed.
   */
  function getWeekInfo(date) {
    const d = new Date(date);
    // Set to nearest Thursday: current date + 4 - current day number, then make first day of week
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 4 - (d.getDay() || 7));
    const yearStart = new Date(d.getFullYear(), 0, 1);
    const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    return { year: d.getFullYear(), week: weekNo };
  }

  /**
   * Get all dates belonging to the current ISO week (Monday to Sunday).
   */
  function getCurrentWeekDates() {
    const today = new Date();
    const { year, week } = getWeekInfo(today);

    // Find the Monday of this week
    const monday = new Date(today);
    monday.setDate(today.getDate() - (today.getDay() || 7) + 1);
    monday.setHours(0, 0, 0, 0);

    const dates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(d.getDate() + i);
      dates.push(formatDate(d));
    }
    return dates;
  }

  /**
   * Count how many days in the current week are done for a habit.
   */
  function weeklyCompletion(doneDates) {
    const weekDates = getCurrentWeekDates();
    return weekDates.filter(d => doneDates.has(d)).length;
  }

  /**
   * Get the last 14 day labels for display (abbreviated day names).
   */
  function getLast14Labels() {
    const labels = [];
    const today = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      labels.push({
        date: formatDate(d),
        label: dayNames[d.getDay()] + ' ' + d.getDate(),
        isToday: i === 0
      });
    }
    return labels;
  }

  return {
    todayStr,
    daysAgo,
    getLast14Days,
    currentStreak,
    weeklyCompletion,
    getCurrentWeekDates,
    getLast14Labels,
    formatDate
  };
})();
