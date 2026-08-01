/* habits.js — habit CRUD and the validation rules.
 *
 * validate() is shared by the "add habit" form and the edit dialog, so both surfaces
 * enforce identical rules and produce identical messages. Every mutator returns the
 * state it was given (mutated in place); app.js is responsible for saving + re-rendering.
 */
(function (HT) {
  'use strict';

  var MIN_TARGET = 1;
  var MAX_TARGET = 7;

  function normaliseName(name) {
    return String(name == null ? '' : name).trim();
  }

  function find(state, id) {
    for (var i = 0; i < state.habits.length; i++) {
      if (state.habits[i].id === id) return state.habits[i];
    }
    return null;
  }

  /* Duplicate detection is case-insensitive on the trimmed name. `ignoreId` is the
   * habit currently being edited, so saving it unchanged isn't a clash with itself. */
  function nameTaken(state, name, ignoreId) {
    var needle = normaliseName(name).toLowerCase();
    return state.habits.some(function (h) {
      return h.id !== ignoreId && h.name.toLowerCase() === needle;
    });
  }

  /* Returns { ok, errors: { name?, target?, color? } }. Callers must not write to
   * state unless ok === true. */
  function validate(state, input) {
    var errors = {};
    var name = normaliseName(input.name);

    if (!name) {
      errors.name = 'Name is required.';
    } else if (name.length > 60) {
      errors.name = 'Name must be 60 characters or fewer.';
    } else if (nameTaken(state, name, input.id)) {
      errors.name = 'You already have a habit called "' + name + '".';
    }

    var rawTarget = String(input.target == null ? '' : input.target).trim();
    if (!rawTarget) {
      errors.target = 'Target days per week is required.';
    } else if (!/^\d+$/.test(rawTarget)) {
      errors.target = 'Target must be a whole number from 1 to 7.';
    } else {
      var target = Number.parseInt(rawTarget, 10);
      if (target < MIN_TARGET || target > MAX_TARGET) {
        errors.target = 'Target must be between ' + MIN_TARGET + ' and ' + MAX_TARGET + ' days.';
      }
    }

    if (!HT.palette.has(input.color)) {
      errors.color = 'Pick a colour.';
    }

    return { ok: Object.keys(errors).length === 0, errors: errors };
  }

  function add(state, input) {
    var taken = {};
    state.habits.forEach(function (h) { taken[h.id] = true; });

    var habit = {
      id: HT.storage.newId(taken),
      name: normaliseName(input.name),
      color: input.color,
      target: Number.parseInt(input.target, 10),
      createdAt: HT.dates.todayKey(),
      log: {}
    };
    state.habits.push(habit);
    return habit;
  }

  /* Edits name/colour/target only — the log is deliberately untouched, so renaming
   * or recolouring a habit keeps its whole history. */
  function update(state, id, input) {
    var habit = find(state, id);
    if (!habit) return null;
    habit.name = normaliseName(input.name);
    habit.color = input.color;
    habit.target = Number.parseInt(input.target, 10);
    return habit;
  }

  /* Removing the habit object removes its log with it — deletion drops all history. */
  function remove(state, id) {
    var before = state.habits.length;
    state.habits = state.habits.filter(function (h) { return h.id !== id; });
    return state.habits.length !== before;
  }

  /* Toggle one day. Refuses future days: the disabled attribute on the cell is a UI
   * affordance, this is the actual rule. Returns true if anything changed. */
  function toggleDay(state, id, dayKey) {
    var habit = find(state, id);
    if (!habit) return false;
    if (HT.dates.isFuture(dayKey)) return false;

    if (habit.log[dayKey]) {
      delete habit.log[dayKey];   // absence == not done, keeps the document small
    } else {
      habit.log[dayKey] = true;
    }
    return true;
  }

  HT.habits = {
    MIN_TARGET: MIN_TARGET,
    MAX_TARGET: MAX_TARGET,
    normaliseName: normaliseName,
    find: find,
    validate: validate,
    add: add,
    update: update,
    remove: remove,
    toggleDay: toggleDay
  };
})(window.HT = window.HT || {});
