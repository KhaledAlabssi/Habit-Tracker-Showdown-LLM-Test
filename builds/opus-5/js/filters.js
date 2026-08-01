/* filters.js — view-state for the filter bar.
 *
 * Filters are session-scoped on purpose: they are a temporary view of the list, not
 * part of the user's data, so they are not written to localStorage.
 *
 * Both conditions are ANDed inside a single predicate, which is what makes them
 * combine — "green" + "behind" shows green habits that are behind, not their union.
 */
(function (HT) {
  'use strict';

  var state = { color: 'all', behindOnly: false };

  function get() {
    return { color: state.color, behindOnly: state.behindOnly };
  }

  function setColor(colorId) {
    state.color = (colorId === 'all' || HT.palette.has(colorId)) ? colorId : 'all';
  }

  function setBehindOnly(on) {
    state.behindOnly = Boolean(on);
  }

  function reset() {
    state.color = 'all';
    state.behindOnly = false;
  }

  function isActive() {
    return state.color !== 'all' || state.behindOnly;
  }

  function matches(habit, todayKey) {
    if (state.color !== 'all' && habit.color !== state.color) return false;
    if (state.behindOnly && !HT.stats.isBehind(habit, todayKey)) return false;
    return true;
  }

  function apply(habits, todayKey) {
    var today = todayKey || HT.dates.todayKey();
    return habits.filter(function (h) { return matches(h, today); });
  }

  HT.filters = {
    get: get,
    setColor: setColor,
    setBehindOnly: setBehindOnly,
    reset: reset,
    isActive: isActive,
    matches: matches,
    apply: apply
  };
})(window.HT = window.HT || {});
