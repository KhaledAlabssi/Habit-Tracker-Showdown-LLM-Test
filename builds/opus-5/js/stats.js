/* stats.js — every number shown in the UI is derived here from habit.log.
 *
 * Nothing is cached and nothing is stored: the stats are a pure function of the saved
 * data, so a toggle plus a re-render is always enough to make the display correct.
 */
(function (HT) {
  'use strict';

  var D = HT.dates;

  function isDone(habit, dayKey) {
    return Boolean(habit.log[dayKey]);
  }

  /* Current streak: consecutive done days walking backwards.
   *
   * Rule: start at today if today is done; otherwise start at yesterday. Stop at the
   * first day without a check-off. If neither today nor yesterday is done the streak
   * is 0. The one-day grace exists so a day that simply hasn't happened yet doesn't
   * make an intact streak read as broken all morning. */
  function currentStreak(habit, todayKey) {
    var today = todayKey || D.todayKey();
    var cursor = isDone(habit, today) ? today : D.addDays(today, -1);
    var count = 0;

    while (isDone(habit, cursor)) {
      count++;
      cursor = D.addDays(cursor, -1);
    }
    return count;
  }

  /* Check-offs inside the current Monday–Sunday week. */
  function weeklyCount(habit, todayKey) {
    var today = todayKey || D.todayKey();
    return D.weekKeys(today).reduce(function (sum, key) {
      return sum + (isDone(habit, key) ? 1 : 0);
    }, 0);
  }

  /* How many check-offs the habit should have by now to be on pace, prorated over the
   * days of the week that have started (Monday -> 1/7 of target, Sunday -> the full
   * target). Without proration every habit would read as "behind" on Monday morning. */
  function expectedByNow(habit, todayKey) {
    var today = todayKey || D.todayKey();
    return Math.ceil(habit.target * D.dayOfWeekIndex(today) / 7);
  }

  function isBehind(habit, todayKey) {
    var today = todayKey || D.todayKey();
    return weeklyCount(habit, today) < expectedByNow(habit, today);
  }

  /* One object per habit, so render.js doesn't recompute anything per cell. */
  function forHabit(habit, todayKey) {
    var today = todayKey || D.todayKey();
    return {
      streak: currentStreak(habit, today),
      weekly: weeklyCount(habit, today),
      target: habit.target,
      expected: expectedByNow(habit, today),
      behind: isBehind(habit, today)
    };
  }

  /* Overall summary: total check-offs this week across ALL habits, independent of the
   * active filters (the filters are a view of the list, not of the week's totals). */
  function weekSummary(habits, todayKey) {
    var today = todayKey || D.todayKey();
    var total = 0;
    var targetTotal = 0;
    habits.forEach(function (h) {
      total += weeklyCount(h, today);
      targetTotal += h.target;
    });
    return {
      total: total,
      targetTotal: targetTotal,
      habitCount: habits.length,
      weekStart: D.startOfWeek(today)
    };
  }

  HT.stats = {
    isDone: isDone,
    currentStreak: currentStreak,
    weeklyCount: weeklyCount,
    expectedByNow: expectedByNow,
    isBehind: isBehind,
    forHabit: forHabit,
    weekSummary: weekSummary
  };
})(window.HT = window.HT || {});
