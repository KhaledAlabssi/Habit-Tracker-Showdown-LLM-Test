/* render.js — everything that writes to the DOM.
 *
 * The dataset is small (a handful of habits x 14 cells), so rendering is a full rebuild
 * of the grid from state on every change. That keeps a single, obviously-correct data
 * flow: mutate state -> save -> renderAll(). No incremental patching to get out of sync,
 * and every displayed number is recomputed from the stored log each time.
 *
 * Habit names are always written with textContent / createTextNode, never innerHTML.
 */
(function (HT) {
  'use strict';

  var DAYS = 14;
  var D = HT.dates;

  function $(id) {
    return document.getElementById(id);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  /* ---------- one-time control building ---------- */

  /* Radio swatches for the add form and the edit dialog. Real <input type="radio">
   * elements so keyboard and screen-reader behaviour comes for free. */
  function buildSwatches(containerId, radioName) {
    var container = $(containerId);
    container.textContent = '';

    HT.palette.all().forEach(function (colour, index) {
      var id = radioName + '-' + colour.id;

      var label = el('label', 'swatch');
      label.setAttribute('for', id);
      label.title = colour.label;
      label.style.setProperty('--swatch', colour.hex);

      var input = document.createElement('input');
      input.type = 'radio';
      input.name = radioName;
      input.id = id;
      input.value = colour.id;
      if (index === 0) input.checked = true;

      label.appendChild(input);
      label.appendChild(el('span', 'swatch-dot'));
      label.appendChild(el('span', 'sr-only', colour.label));
      container.appendChild(label);
    });
  }

  function getSwatchValue(radioName) {
    var checked = document.querySelector('input[name="' + radioName + '"]:checked');
    return checked ? checked.value : null;
  }

  function setSwatchValue(radioName, colourId) {
    var input = document.querySelector(
      'input[name="' + radioName + '"][value="' + colourId + '"]'
    );
    if (input) input.checked = true;
  }

  function buildColourFilterOptions() {
    var select = $('filter-colour');
    select.textContent = '';

    var all = document.createElement('option');
    all.value = 'all';
    all.textContent = 'All colours';
    select.appendChild(all);

    HT.palette.all().forEach(function (colour) {
      var option = document.createElement('option');
      option.value = colour.id;
      option.textContent = colour.label;
      select.appendChild(option);
    });
  }

  /* ---------- form errors ---------- */

  var ERROR_FIELDS = [
    { key: 'name', input: 'name', error: 'name-error' },
    { key: 'target', input: 'target', error: 'target-error' },
    { key: 'color', input: null, error: 'colour-error' }
  ];

  function showErrors(prefix, errors) {
    ERROR_FIELDS.forEach(function (field) {
      var message = errors && errors[field.key] ? errors[field.key] : '';
      var slot = $(prefix + '-' + field.error);
      if (slot) slot.textContent = message;

      if (field.input) {
        var input = $(prefix + '-' + field.input);
        if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
      }
    });
  }

  function clearErrors(prefix) {
    showErrors(prefix, {});
  }

  /* Move focus to the first field with a problem so the error isn't just visual. */
  function focusFirstError(prefix, errors) {
    if (errors.name) {
      $(prefix + '-name').focus();
    } else if (errors.target) {
      $(prefix + '-target').focus();
    } else if (errors.color) {
      var first = document.querySelector('#' + prefix + '-colours input');
      if (first) first.focus();
    }
  }

  /* ---------- grid ---------- */

  function renderHead(days, todayKey) {
    var head = $('grid-head');
    head.textContent = '';
    head.appendChild(el('div', 'cell-label head-label', 'Habit'));

    days.forEach(function (key) {
      var cell = el('div', 'day-head' + (D.isToday(key, todayKey) ? ' is-today' : ''));
      cell.setAttribute('aria-hidden', 'true');   // cell buttons carry the full date label
      cell.appendChild(el('span', 'day-head-weekday', D.weekdayShort(key).charAt(0)));
      cell.appendChild(el('span', 'day-head-date', String(D.dayOfMonth(key))));
      head.appendChild(cell);
    });
  }

  function buildLabelCell(habit, stats) {
    var wrap = el('div', 'cell-label');

    var nameLine = el('div', 'habit-name-line');
    var dot = el('span', 'habit-dot');
    dot.style.background = HT.palette.get(habit.color).hex;
    nameLine.appendChild(dot);
    nameLine.appendChild(el('span', 'habit-name', habit.name));
    wrap.appendChild(nameLine);

    var meta = el('div', 'habit-meta');

    var streak = el('span', 'badge badge-streak' + (stats.streak ? '' : ' is-zero'));
    streak.textContent = stats.streak
      ? '🔥 ' + stats.streak + '-day streak'
      : 'No streak';
    streak.title = stats.streak
      ? stats.streak + ' consecutive day' + (stats.streak === 1 ? '' : 's')
      : 'Tick today or yesterday to start a streak';
    meta.appendChild(streak);

    var week = el('span', 'badge badge-week' + (stats.behind ? ' is-behind' : ' is-onpace'));
    week.textContent = stats.weekly + '/' + stats.target + ' this week';
    week.title = stats.behind
      ? 'Behind pace: ' + stats.expected + ' expected by now'
      : 'On pace: ' + stats.expected + ' expected by now';
    meta.appendChild(week);

    wrap.appendChild(meta);

    var actions = el('div', 'habit-actions');

    var edit = el('button', 'btn btn-tiny', 'Edit');
    edit.type = 'button';
    edit.dataset.action = 'edit';
    edit.dataset.habitId = habit.id;
    edit.setAttribute('aria-label', 'Edit ' + habit.name);
    actions.appendChild(edit);

    var del = el('button', 'btn btn-tiny btn-danger-ghost', 'Delete');
    del.type = 'button';
    del.dataset.action = 'delete';
    del.dataset.habitId = habit.id;
    del.setAttribute('aria-label', 'Delete ' + habit.name);
    actions.appendChild(del);

    wrap.appendChild(actions);
    return wrap;
  }

  function buildDayCell(habit, dayKey, todayKey) {
    var done = HT.stats.isDone(habit, dayKey);
    var future = D.isFuture(dayKey, todayKey);
    var today = D.isToday(dayKey, todayKey);

    var cell = el('button', 'cell'
      + (done ? ' is-done' : '')
      + (future ? ' is-future' : '')
      + (today ? ' is-today' : ''));
    cell.type = 'button';
    cell.style.setProperty('--habit-colour', HT.palette.get(habit.color).hex);
    cell.dataset.action = 'toggle';
    cell.dataset.habitId = habit.id;
    cell.dataset.date = dayKey;

    // The window ends at today, so in practice this branch never fires. It is kept as
    // a guard: if the window is ever widened, future cells stay visibly untickable
    // instead of silently looking clickable. habits.toggleDay enforces the actual rule.
    if (future) {
      cell.disabled = true;
      cell.setAttribute('aria-label', habit.name + ' — ' + D.longLabel(dayKey)
        + ' — not yet');
      cell.title = 'You cannot tick a day that has not happened yet.';
    } else {
      cell.setAttribute('aria-pressed', done ? 'true' : 'false');
      cell.setAttribute('aria-label', habit.name + ' — ' + D.longLabel(dayKey)
        + (today ? ' (today)' : '') + ' — ' + (done ? 'done' : 'not done'));
      cell.title = D.longLabel(dayKey) + (done ? ' — done' : ' — not done');
    }
    return cell;
  }

  function renderRows(habits, days, todayKey) {
    var container = $('habit-rows');
    container.textContent = '';

    habits.forEach(function (habit) {
      var stats = HT.stats.forHabit(habit, todayKey);
      var row = el('div', 'grid-row habit-row');
      row.dataset.habitId = habit.id;

      row.appendChild(buildLabelCell(habit, stats));
      days.forEach(function (dayKey) {
        row.appendChild(buildDayCell(habit, dayKey, todayKey));
      });

      container.appendChild(row);
    });
  }

  /* ---------- summary, filters, theme ---------- */

  function renderSummary(state, todayKey) {
    var summary = HT.stats.weekSummary(state.habits, todayKey);
    var node = $('summary');

    if (!summary.habitCount) {
      node.textContent = 'No habits yet.';
      return;
    }

    var checkWord = summary.total === 1 ? 'check-off' : 'check-offs';
    var habitWord = summary.habitCount === 1 ? 'habit' : 'habits';
    node.textContent = summary.total + ' ' + checkWord + ' this week across '
      + summary.habitCount + ' ' + habitWord
      + ' · target ' + summary.targetTotal
      + ' · week of ' + D.longLabel(summary.weekStart);
  }

  function renderFilterControls() {
    var current = HT.filters.get();
    $('filter-colour').value = current.color;
    $('filter-behind').checked = current.behindOnly;
    $('clear-filters').hidden = !HT.filters.isActive();
  }

  function renderTheme(theme) {
    document.documentElement.dataset.theme = theme;

    var button = $('theme-toggle');
    var dark = theme === 'dark';
    button.setAttribute('aria-pressed', dark ? 'true' : 'false');
    $('theme-toggle-icon').textContent = dark ? '☀' : '☽';
    $('theme-toggle-label').textContent = dark ? 'Light mode' : 'Dark mode';
  }

  /* ---------- top level ---------- */

  function renderAll(state) {
    var todayKey = D.todayKey();
    var days = D.lastNDays(DAYS, todayKey);
    var visible = HT.filters.apply(state.habits, todayKey);

    var hasHabits = state.habits.length > 0;
    var hasVisible = visible.length > 0;

    $('empty-state').hidden = hasHabits;
    $('no-matches').hidden = !hasHabits || hasVisible;
    $('grid-scroll').hidden = !hasVisible;

    renderFilterControls();
    renderSummary(state, todayKey);

    if (hasVisible) {
      renderHead(days, todayKey);
      renderRows(visible, days, todayKey);
    } else {
      $('habit-rows').textContent = '';
    }
  }

  HT.render = {
    DAYS: DAYS,
    buildSwatches: buildSwatches,
    buildColourFilterOptions: buildColourFilterOptions,
    getSwatchValue: getSwatchValue,
    setSwatchValue: setSwatchValue,
    showErrors: showErrors,
    clearErrors: clearErrors,
    focusFirstError: focusFirstError,
    renderTheme: renderTheme,
    renderAll: renderAll
  };
})(window.HT = window.HT || {});
