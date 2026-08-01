/* storage.js — the only module that touches localStorage.
 *
 * The whole app state lives under one key as a single JSON document. Everything read
 * back is run through sanitise() so a hand-edited, truncated or older localStorage
 * value degrades to sensible defaults instead of white-screening the app.
 */
(function (HT) {
  'use strict';

  var KEY = 'habit-tracker:v1';   // NOTE: also referenced by the inline theme script in index.html
  var VERSION = 1;
  var DAY_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

  /* localStorage can throw on access (disabled cookies, some private modes, a few
   * file:// configurations). Probe once and fall back to a memory-only store so the
   * app still runs; app.js surfaces a banner when this happens. */
  var backing = null;
  var available = false;
  try {
    var probe = '__ht_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    backing = window.localStorage;
    available = true;
  } catch (err) {
    var memory = {};
    backing = {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(memory, k) ? memory[k] : null; },
      setItem: function (k, v) { memory[k] = String(v); },
      removeItem: function (k) { delete memory[k]; }
    };
  }

  function defaults() {
    return { version: VERSION, theme: null, habits: [] };
  }

  function sanitiseLog(raw) {
    var log = {};
    if (!raw || typeof raw !== 'object') return log;
    Object.keys(raw).forEach(function (k) {
      // Only well-formed day keys marked done are kept; "not done" is simply absence.
      if (DAY_KEY_RE.test(k) && raw[k]) log[k] = true;
    });
    return log;
  }

  function sanitiseHabit(raw, seenIds) {
    if (!raw || typeof raw !== 'object') return null;

    var name = typeof raw.name === 'string' ? raw.name.trim() : '';
    if (!name) return null;

    var id = typeof raw.id === 'string' && raw.id && !seenIds[raw.id] ? raw.id : newId(seenIds);
    seenIds[id] = true;

    var target = Number.parseInt(raw.target, 10);
    if (!Number.isFinite(target)) target = 1;
    target = Math.min(7, Math.max(1, target));

    return {
      id: id,
      name: name,
      color: HT.palette.has(raw.color) ? raw.color : HT.palette.defaultId(),
      target: target,
      createdAt: DAY_KEY_RE.test(raw.createdAt) ? raw.createdAt : HT.dates.todayKey(),
      log: sanitiseLog(raw.log)
    };
  }

  function sanitise(raw) {
    var state = defaults();
    if (!raw || typeof raw !== 'object') return state;

    if (raw.theme === 'light' || raw.theme === 'dark') state.theme = raw.theme;

    if (Array.isArray(raw.habits)) {
      var seenIds = {};
      raw.habits.forEach(function (h) {
        var habit = sanitiseHabit(h, seenIds);
        if (habit) state.habits.push(habit);
      });
    }
    return state;
  }

  function newId(seenIds) {
    var id;
    do {
      id = 'h_' + Math.random().toString(36).slice(2, 9);
    } while (seenIds && seenIds[id]);
    return id;
  }

  function load() {
    var raw = null;
    try {
      raw = JSON.parse(backing.getItem(KEY));
    } catch (err) {
      raw = null;   // corrupt JSON -> start from defaults rather than crashing
    }
    return sanitise(raw);
  }

  function save(state) {
    try {
      backing.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      return false;   // e.g. quota exceeded; the in-memory state stays usable
    }
  }

  HT.storage = {
    KEY: KEY,
    available: available,
    defaults: defaults,
    load: load,
    save: save,
    newId: newId
  };
})(window.HT = window.HT || {});
