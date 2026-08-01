/* app.js — bootstrap and event wiring.
 *
 * Every mutation funnels through commit(): mutate state -> persist -> re-render. That
 * single path is what guarantees streaks, weekly counts and the summary are correct
 * immediately after any toggle, and that what is on screen matches what is on disk.
 */
(function (HT) {
  'use strict';

  var state = HT.storage.load();

  /* Live validation messages per form, so typing in one field can clear only that
   * field's error instead of wiping the whole set. */
  var formErrors = { add: {}, edit: {} };
  var editingId = null;
  var pendingDeleteId = null;
  var todayKey = HT.dates.todayKey();

  function $(id) {
    return document.getElementById(id);
  }

  function commit() {
    HT.storage.save(state);
    HT.render.renderAll(state);
  }

  /* A commit rebuilds the grid, which throws away the element that was focused. Put
   * focus back on the equivalent element in the new DOM so keyboard users aren't
   * dumped back to <body> after every toggle. Silently does nothing if the row is no
   * longer visible (e.g. the toggle just satisfied the "behind target" filter). */
  function refocusInGrid(selector) {
    var node = document.querySelector('#habit-rows ' + selector);
    if (node) node.focus();
  }

  /* ---------- validation helpers ---------- */

  function setErrors(prefix, errors) {
    formErrors[prefix] = errors || {};
    HT.render.showErrors(prefix, formErrors[prefix]);
  }

  function clearFieldError(prefix, key) {
    if (formErrors[prefix][key]) {
      delete formErrors[prefix][key];
      HT.render.showErrors(prefix, formErrors[prefix]);
    }
  }

  function readForm(prefix, id) {
    return {
      id: id || undefined,
      name: $(prefix + '-name').value,
      target: $(prefix + '-target').value,
      color: HT.render.getSwatchValue(prefix + '-colour')
    };
  }

  /* ---------- dialogs (with a fallback for browsers without <dialog>) ---------- */

  function openDialog(dialog) {
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function closeDialog(dialog) {
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else dialog.removeAttribute('open');
  }

  /* ---------- add habit ---------- */

  function onAddSubmit(event) {
    event.preventDefault();

    var input = readForm('add');
    var result = HT.habits.validate(state, input);

    if (!result.ok) {
      setErrors('add', result.errors);
      HT.render.focusFirstError('add', result.errors);
      return;
    }

    HT.habits.add(state, input);
    commit();

    setErrors('add', {});
    $('add-name').value = '';
    $('add-target').value = '3';
    HT.render.setSwatchValue('add-colour', HT.palette.defaultId());
    $('add-name').focus();
  }

  /* ---------- edit habit ---------- */

  function openEdit(id) {
    var habit = HT.habits.find(state, id);
    if (!habit) return;

    editingId = id;
    $('edit-name').value = habit.name;
    $('edit-target').value = String(habit.target);
    HT.render.setSwatchValue('edit-colour', habit.color);
    setErrors('edit', {});

    openDialog($('edit-dialog'));
    $('edit-name').focus();
    $('edit-name').select();
  }

  function onEditSubmit(event) {
    event.preventDefault();
    if (!editingId) return;

    var input = readForm('edit', editingId);
    var result = HT.habits.validate(state, input);

    if (!result.ok) {
      setErrors('edit', result.errors);
      HT.render.focusFirstError('edit', result.errors);
      return;
    }

    var savedId = editingId;
    HT.habits.update(state, editingId, input);
    closeDialog($('edit-dialog'));
    commit();
    refocusInGrid('[data-action="edit"][data-habit-id="' + savedId + '"]');
  }

  /* ---------- delete habit ---------- */

  function openDelete(id) {
    var habit = HT.habits.find(state, id);
    if (!habit) return;

    pendingDeleteId = id;
    $('delete-name').textContent = habit.name;

    var ticks = Object.keys(habit.log).length;
    $('delete-count').textContent = ticks
      ? 'Its ' + ticks + ' recorded day' + (ticks === 1 ? '' : 's') + ' will be erased too.'
      : 'It has no recorded days yet.';

    openDialog($('delete-dialog'));
    $('delete-cancel').focus();
  }

  function onDeleteConfirm() {
    if (pendingDeleteId) {
      HT.habits.remove(state, pendingDeleteId);
      pendingDeleteId = null;
      commit();
      closeDialog($('delete-dialog'));
      // The row that had focus is gone; land somewhere useful rather than on <body>.
      $('add-name').focus();
      return;
    }
    closeDialog($('delete-dialog'));
  }

  /* ---------- grid interaction (event delegation) ---------- */

  function onGridClick(event) {
    var button = event.target.closest('[data-action]');
    if (!button) return;

    var id = button.dataset.habitId;

    if (button.dataset.action === 'toggle') {
      // habits.toggleDay independently rejects future dates, so blocking them does
      // not rely on the cell's disabled attribute alone.
      var date = button.dataset.date;
      if (HT.habits.toggleDay(state, id, date)) {
        commit();
        refocusInGrid('[data-habit-id="' + id + '"][data-date="' + date + '"]');
      }
    } else if (button.dataset.action === 'edit') {
      openEdit(id);
    } else if (button.dataset.action === 'delete') {
      openDelete(id);
    }
  }

  /* ---------- filters ---------- */

  function clearFilters() {
    HT.filters.reset();
    HT.render.renderAll(state);
    $('filter-colour').focus();
  }

  /* ---------- theme ---------- */

  function activeTheme() {
    return state.theme || document.documentElement.dataset.theme || 'light';
  }

  function toggleTheme() {
    // Writes an explicit value, so the choice sticks even if the OS preference changes.
    state.theme = activeTheme() === 'dark' ? 'light' : 'dark';
    HT.render.renderTheme(state.theme);
    HT.storage.save(state);
  }

  /* ---------- day rollover ---------- */

  /* If the page is left open past midnight the 14-day window, "today" column and
   * weekly counts all move. Cheap poll rather than a precisely-timed setTimeout,
   * which also covers the machine waking from sleep. */
  function watchForNewDay() {
    window.setInterval(function () {
      var current = HT.dates.todayKey();
      if (current !== todayKey) {
        todayKey = current;
        HT.render.renderAll(state);
      }
    }, 30 * 1000);
  }

  /* ---------- wiring ---------- */

  function wire() {
    $('add-form').addEventListener('submit', onAddSubmit);
    $('add-name').addEventListener('input', function () { clearFieldError('add', 'name'); });
    $('add-target').addEventListener('input', function () { clearFieldError('add', 'target'); });
    $('add-colours').addEventListener('change', function () { clearFieldError('add', 'color'); });

    $('edit-form').addEventListener('submit', onEditSubmit);
    $('edit-name').addEventListener('input', function () { clearFieldError('edit', 'name'); });
    $('edit-target').addEventListener('input', function () { clearFieldError('edit', 'target'); });
    $('edit-colours').addEventListener('change', function () { clearFieldError('edit', 'color'); });
    $('edit-cancel').addEventListener('click', function () { closeDialog($('edit-dialog')); });
    // Fires for Cancel, Esc and programmatic close alike.
    $('edit-dialog').addEventListener('close', function () { editingId = null; });

    $('delete-confirm').addEventListener('click', onDeleteConfirm);
    $('delete-cancel').addEventListener('click', function () { closeDialog($('delete-dialog')); });
    $('delete-dialog').addEventListener('close', function () { pendingDeleteId = null; });

    $('habit-rows').addEventListener('click', onGridClick);

    $('filter-colour').addEventListener('change', function (event) {
      HT.filters.setColor(event.target.value);
      HT.render.renderAll(state);
    });
    $('filter-behind').addEventListener('change', function (event) {
      HT.filters.setBehindOnly(event.target.checked);
      HT.render.renderAll(state);
    });
    $('clear-filters').addEventListener('click', clearFilters);
    $('clear-filters-empty').addEventListener('click', clearFilters);

    $('theme-toggle').addEventListener('click', toggleTheme);
  }

  function init() {
    HT.render.buildSwatches('add-colours', 'add-colour');
    HT.render.buildSwatches('edit-colours', 'edit-colour');
    HT.render.buildColourFilterOptions();

    HT.render.renderTheme(activeTheme());
    $('storage-warning').hidden = HT.storage.available;

    wire();
    HT.render.renderAll(state);
    watchForNewDay();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window.HT = window.HT || {});
