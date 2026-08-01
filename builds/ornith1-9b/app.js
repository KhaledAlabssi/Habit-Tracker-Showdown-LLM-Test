/* ===== Constants ===== */
const STORAGE_KEY = 'habit-tracker-data';
const THEME_KEY = 'habit-tracker-theme';
const DATES_14_DAYS = 14;
const WEEK_START_DAY = 0; // Monday

// Colour palette
const COLOUR_PALETTE = [
  '#e74c3c', '#e67e22', '#f1c40f', '#2ecc71',
  '#1abc9c', '#3498db', '#9b59b6', '#e91e63'
];

// ===== Storage Module =====
const Storage = {
  getHabits() {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  },

  saveHabits(habits) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  },

  getTheme() {
    return localStorage.getItem(THEME_KEY) || 'light';
  },

  setTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
  },

  clear() {
    localStorage.removeItem(STORAGE_KEY);
  }
};

// ===== Date Utilities =====
function getToday() {
  return new Date().toISOString().slice(0, 10);
}

function getDayName(dateStr) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const date = new Date(dateStr);
  return days[date.getDay()];
}

function getDatesInRange(days = DATES_14_DAYS) {
  const dates = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    dates.push(d.toISOString().slice(0, 10));
  }
  return dates;
}

function isFuture(dateStr) {
  return dateStr > getToday();
}

function getDaysInWeek(dateStr) {
  const dayMap = {};
  const today = new Date(dateStr);
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    dayMap[d.toISOString().slice(0, 10)] = true;
  }
  return dayMap;
}

// ===== Streak Logic =====
/**
 * Streak rule: A streak is a run of consecutive days where each day is done.
 * The streak ends when a done day is followed (going backwards) by a not-done day.
 * A streak of 1 means today (or yesterday) is done but yesterday (or the day before) was not done.
 * We count streaks that end on today or yesterday.
 */
function calculateStreak(doneDays) {
  // doneDays is an array of date strings that are marked done
  // Sort them in descending order (newest first)
  const sorted = [...doneDays].sort((a, b) => new Date(b) - new Date(a));
  if (sorted.length === 0) return 0;

  const today = getToday();
  let streak = 0;
  let prevDate = null;

  for (const dateStr of sorted) {
    if (prevDate === null) {
      // First date (newest) — check if it's today or yesterday
      if (dateStr === today || dateStr === getYesterday()) {
        streak = 1;
      }
      prevDate = dateStr;
      continue;
    }

    // Check if this date is consecutive with the previous one
    const prevDateObj = new Date(prevDate);
    const currentDateObj = new Date(dateStr);
    const diffDays = (prevDateObj - currentDateObj) / (1000 * 60 * 60 * 24);

    if (diffDays === 1) {
      streak++;
    } else if (diffDays === 0) {
      // Same date — skip
    } else {
      // Gap found — streak broken
      // But if we already have a streak of 1, we keep it
      // (a single done day counts as a streak of 1)
      if (streak > 1) {
        streak = 0;
      }
      // If streak was 1, we keep it (single done day)
    }

    prevDate = dateStr;
  }

  return streak;
}

function getYesterday() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function calculateWeeklyCount(doneDays, weekStart, weekEnd) {
  return doneDays.filter(d => d >= weekStart && d <= weekEnd).length;
}

function getWeekRange() {
  const today = new Date(getToday());
  const dayOfWeek = today.getDay(); // 0 = Sunday
  // Monday = 1, so adjust: if Sunday (0), week start is yesterday
  let weekStart = today;
  if (dayOfWeek === 0) {
    weekStart.setDate(today.getDate() - 1);
  } else {
    weekStart.setDate(today.getDate() - dayOfWeek + 1);
  }
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  return [weekStart.toISOString().slice(0, 10), weekEnd.toISOString().slice(0, 10)];
}

// ===== Filters =====
function applyFilters(habits, filters) {
  let filtered = [...habits];

  if (filters.colour && filters.colour !== 'all') {
    filtered = filtered.filter(h => h.colour === filters.colour);
  }

  if (filters.behindTarget) {
    filtered = filtered.filter(h => {
      const week = getWeekRange();
      const count = calculateWeeklyCount(h.doneDays, week[0], week[1]);
      return count < h.target;
    });
  }

  return filtered;
}

// ===== Habit Data Management =====
function createHabit(name, colour, target) {
  const today = getToday();
  const dates = getDatesInRange(DATES_14_DAYS);
  const doneDays = dates
    .filter(d => d === today)
    .map(d => ({ date: d, done: false }));

  return {
    id: Date.now().toString() + Math.random().toString(36).slice(2, 9),
    name,
    colour,
    target: parseInt(target, 10),
    doneDays,
    createdAt: getToday()
  };
}

function updateHabit(done) {
  const habits = Storage.getHabits();
  const today = getToday();
  habits.forEach(habit => {
    const cell = habit.doneDays.find(d => d.date === today);
    if (cell) {
      cell.done = done;
    }
  });
  Storage.saveHabits(habits);
}

function toggleHabit(id, done) {
  const habits = Storage.getHabits();
  const habit = habits.find(h => h.id === id);
  if (habit) {
    const today = getToday();
    const cell = habit.doneDays.find(d => d.date === today);
    if (cell) {
      cell.done = done;
    }
    Storage.saveHabits(habits);
  }
}

function deleteHabit(id) {
  const habits = Storage.getHabits();
  const idx = habits.findIndex(h => h.id === id);
  if (idx !== -1) {
    const deletedName = habits[idx].name;
    habits.splice(idx, 1);
    Storage.saveHabits(habits);
    return deletedName;
  }
  return null;
}

function editHabit(id, updates) {
  const habits = Storage.getHabits();
  const habit = habits.find(h => h.id === id);
  if (habit) {
    Object.assign(habit, updates);
    Storage.saveHabits(habits);
  }
}

// ===== Render Module =====
function renderHeader() {
  const theme = Storage.getTheme();
  const btn = document.getElementById('theme-toggle');
  btn.textContent = theme === 'dark' ? '&#9788;' : '&#9790;';
  btn.setAttribute('data-theme', theme);
}

function renderThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  btn.addEventListener('click', () => {
    const current = Storage.getTheme();
    const next = current === 'dark' ? 'light' : 'dark';
    Storage.setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    btn.textContent = next === 'dark' ? '&#9788;' : '&#9790;';
  });
}

function renderFilters(habits, filters) {
  const select = document.getElementById('color-filter');
  select.innerHTML = '<option value="all">All colours</option>';
  const colours = [...new Set(habits.map(h => h.colour))];
  colours.forEach(col => {
    const option = document.createElement('option');
    option.value = col;
    option.textContent = formatColour(col);
    if (filters.colour === col) option.selected = true;
    select.appendChild(option);
  });

  const behindBtn = document.getElementById('show-behind-btn');
  behindBtn.textContent = filters.behindTarget ? 'Hide behind target' : 'Show only behind target';
}

function formatColour(colour) {
  return colour.slice(0, 7); // #e74c3c -> #e74c3
}

function renderSummary(habits, filters) {
  const container = document.getElementById('summary-content');

  if (habits.length === 0 || habits.filter(h => shouldShow(habits, filters)).length === 0) {
    container.innerHTML = '<p class="empty-state">No habits to show.</p>';
    return;
  }

  const week = getWeekRange();
  const visibleHabits = habits.filter(h => shouldShow(habits, filters));
  let totalCheckOffs = 0;

  visibleHabits.forEach(h => {
    totalCheckOffs += calculateWeeklyCount(h.doneDays, week[0], week[1]);
  });

  container.innerHTML = `
    <div class="summary-stat">
      <div class="label">This Week</div>
      <div class="value">${totalCheckOffs}</div>
    </div>
    <div class="summary-stat">
      <div class="label">Total Habits</div>
      <div class="value">${visibleHabits.length}</div>
    </div>
    <div class="summary-stat">
      <div class="label">Target Days</div>
      <div class="value">${visibleHabits.reduce((sum, h) => sum + h.target, 0)}</div>
    </div>
  `;
}

function shouldShow(habits, filters) {
  if (filters.colour && filters.colour !== 'all') {
    return habits.some(h => h.colour === filters.colour);
  }
  if (filters.behindTarget) {
    const week = getWeekRange();
    return habits.some(h => calculateWeeklyCount(h.doneDays, week[0], week[1]) < h.target);
  }
  return true;
}

function renderHabits(habits, filters) {
  const container = document.getElementById('habits-list');

  if (habits.length === 0 || habits.filter(h => shouldShow(habits, filters)).length === 0) {
    container.innerHTML = '<p class="empty-state">No habits yet. Add one to get started!</p>';
    return;
  }

  const week = getWeekRange();
  const visibleHabits = habits.filter(h => shouldShow(habits, filters));

  let html = '';
  visibleHabits.forEach(habit => {
    const dates = getDatesInRange(DATES_14_DAYS);
    const today = getToday();

    let doneCount = 0;
    let weekDone = 0;
    dates.forEach(d => {
      if (d === today) doneCount++;
      if (d >= week[0] && d <= week[1] && habit.doneDays.find(dd => dd.date === d).done) {
        weekDone++;
      }
    });

    const streak = calculateStreak(habit.doneDays.filter(d => d.done));

    html += `
      <div class="habit-row" data-habit-id="${habit.id}">
        <div class="habit-info">
          <span class="habit-colour-dot" style="background: ${habit.colour}"></span>
          <div class="habit-details">
            <span class="habit-name">${escapeHtml(habit.name)}</span>
            <span class="habit-target">🎯 ${habit.target} days/week</span>
          </div>
        </div>
        <div class="habit-stats">
          <span class="streak">🔥 ${streak}</span>
          <span class="weekly">${weekDone}/${habit.target} this week</span>
        </div>
        <div class="habit-days">
          ${dates.map(d => {
            const cellDone = habit.doneDays.find(dd => dd.date === d).done;
            const isToday = d === today;
            const isFuture = isFuture(d);
            return `<div class="day-cell ${cellDone ? 'done' : ''} ${isToday ? 'today' : ''} ${isFuture ? 'future' : ''}" data-date="${d}" data-habit-id="${habit.id}" data-done="${cellDone}">${getDayName(d)}</div>`;
          }).join('')}
        </div>
        <div class="habit-actions">
          <button class="btn-edit" data-action="edit" data-habit-id="${habit.id}">Edit</button>
          <button class="btn-delete" data-action="delete" data-habit-id="${habit.id}">Delete</button>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ===== Toast =====
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ===== Form Validation =====
function validateName(name) {
  const name = name.trim();
  if (!name) return 'Name is required';
  return '';
}

function validateTarget(target) {
  const val = parseInt(target, 10);
  if (isNaN(val) || val < 1 || val > 7) return 'Target must be between 1 and 7';
  return '';
}

function showError(formGroup, errorId, message) {
  const errorEl = document.getElementById(errorId);
  const inputEl = formGroup.querySelector('input, select');
  errorEl.textContent = message;
  if (message) {
    inputEl.classList.add('error');
  } else {
    inputEl.classList.remove('error');
  }
}

function clearError(formGroup, errorId) {
  const errorEl = document.getElementById(errorId);
  const inputEl = formGroup.querySelector('input, select');
  errorEl.textContent = '';
  inputEl.classList.remove('error');
}

// ===== Modal Functions =====
function showModal(id) {
  document.getElementById(id).classList.add('show');
}

function hideModal(id) {
  document.getElementById(id).classList.remove('show');
}

function populateAddForm(habit) {
  document.getElementById('modal-habit-name').value = habit.name;
  document.getElementById('modal-habit-colour').value = habit.colour;
  document.getElementById('modal-habit-target').value = habit.target;
}

function populateEditForm(habit) {
  document.getElementById('edit-habit-id').value = habit.id;
  document.getElementById('edit-habit-name').value = habit.name;
  document.getElementById('edit-habit-colour').value = habit.colour;
  document.getElementById('edit-habit-target').value = habit.target;
}

function deleteHabitName(habit) {
  document.getElementById('delete-habit-name').textContent = `Are you sure you want to delete "${habit.name}"?`;
}

// ===== Event Handlers =====
function setupEventListeners() {
  // Theme toggle
  renderThemeToggle();

  // Add habit form (page)
  document.getElementById('add-habit-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('habit-name').value;
    const colour = document.getElementById('habit-colour').value;
    const target = document.getElementById('habit-target').value;

    clearError('add-habit-form', 'name-error');
    clearError('add-habit-form', 'target-error');

    const nameError = validateName(name);
    if (nameError) {
      showError('add-habit-form', 'name-error', nameError);
      return;
    }

    const targetError = validateTarget(target);
    if (targetError) {
      showError('add-habit-form', 'target-error', targetError);
      return;
    }

    const habits = Storage.getHabits();
    if (habits.find(h => h.name.toLowerCase() === name.toLowerCase())) {
      showToast('A habit with this name already exists');
      return;
    }

    const habit = createHabit(name, colour, target);
    habits.push(habit);
    Storage.saveHabits(habits);

    e.target.reset();
    showToast('Habit added!');
    renderAll();
  });

  // Add habit modal form
  document.getElementById('modal-add-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('modal-habit-name').value;
    const colour = document.getElementById('modal-habit-colour').value;
    const target = document.getElementById('modal-habit-target').value;

    clearError('modal-add-form', 'modal-name-error');
    clearError('modal-add-form', 'modal-target-error');

    const nameError = validateName(name);
    if (nameError) {
      showError('modal-add-form', 'modal-name-error', nameError);
      return;
    }

    const targetError = validateTarget(target);
    if (targetError) {
      showError('modal-add-form', 'modal-target-error', targetError);
      return;
    }

    const habits = Storage.getHabits();
    if (habits.find(h => h.name.toLowerCase() === name.toLowerCase())) {
      showToast('A habit with this name already exists');
      return;
    }

    const habit = createHabit(name, colour, target);
    habits.push(habit);
    Storage.saveHabits(habits);

    hideModal('add-modal');
    e.target.reset();
    showToast('Habit added!');
    renderAll();
  });

  // Cancel add modal
  document.getElementById('modal-cancel').addEventListener('click', () => {
    hideModal('add-modal');
  });

  // Edit habit
  document.addEventListener('click', (e) => {
    if (e.target.matches('.btn-edit')) {
      const habitId = e.target.dataset.habitId;
      const habit = Storage.getHabits().find(h => h.id === habitId);
      if (habit) {
        populateEditForm(habit);
        showModal('edit-modal');
      }
    }
  });

  // Cancel edit modal
  document.getElementById('edit-modal-cancel').addEventListener('click', () => {
    hideModal('edit-modal');
  });

  // Save edit
  document.getElementById('modal-edit-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('edit-habit-id').value;
    const name = document.getElementById('edit-habit-name').value.trim();
    const colour = document.getElementById('edit-habit-colour').value;
    const target = document.getElementById('edit-habit-target').value;

    clearError('modal-edit-form', 'edit-name-error');
    clearError('modal-edit-form', 'edit-target-error');

    const nameError = validateName(name);
    if (nameError) {
      showError('modal-edit-form', 'edit-name-error', nameError);
      return;
    }

    const targetError = validateTarget(target);
    if (targetError) {
      showError('modal-edit-form', 'edit-target-error', targetError);
      return;
    }

    editHabit(id, { name, colour, target: parseInt(target, 10) });
    hideModal('edit-modal');
    showToast('Habit updated!');
    renderAll();
  });

  // Delete habit
  document.addEventListener('click', (e) => {
    if (e.target.matches('.btn-delete')) {
      const habitId = e.target.dataset.habitId;
      const habit = Storage.getHabits().find(h => h.id === habitId);
      if (habit) {
        showModal('delete-modal');
        deleteHabitName(habit);
      }
    }
  });

  document.getElementById('delete-confirm').addEventListener('click', () => {
    const id = document.querySelector('#delete-modal input[type="hidden"]').value;
    const deletedName = deleteHabit(id);
    hideModal('delete-modal');
    if (deletedName) {
      showToast(`"${deletedName}" deleted`);
    }
    renderAll();
  });

  document.getElementById('delete-cancel').addEventListener('click', () => {
    hideModal('delete-modal');
  });

  // Grid cell click
  document.addEventListener('click', (e) => {
    if (e.target.matches('.day-cell')) {
      const habitId = e.target.dataset.habitId;
      const date = e.target.dataset.date;
      const done = e.target.dataset.done === 'true';
      if (isFuture(date)) return; // Future days can't be toggled
      toggleHabit(habitId, !done);
      renderAll();
    }
  });

  // Colour filter
  document.getElementById('color-filter').addEventListener('change', () => {
    renderAll();
  });

  // Behind target toggle
  document.getElementById('show-behind-btn').addEventListener('click', () => {
    renderAll();
  });
}

// ===== Render All =====
function renderAll() {
  const habits = Storage.getHabits();
  const filters = {
    colour: document.getElementById('color-filter').value,
    behindTarget: document.getElementById('show-behind-btn').textContent.includes('behind')
  };

  renderHeader();
  renderFilters(habits, filters);
  renderSummary(habits, filters);
  renderHabits(habits, filters);
}

// ===== Init =====
function init() {
  const theme = Storage.getTheme();
  document.documentElement.setAttribute('data-theme', theme);
  renderHeader();

  setupEventListeners();
  renderAll();
}

// Start
init();
