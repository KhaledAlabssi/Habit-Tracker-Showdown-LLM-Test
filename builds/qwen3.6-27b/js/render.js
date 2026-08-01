const DAYS_TO_SHOW = 14;

function renderColourPalette(containerId, selectedColour, onChange) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  COLOUR_PALETTE.forEach((c) => {
    const swatch = document.createElement('div');
    swatch.className = 'colour-swatch' + (c.value === selectedColour ? ' selected' : '');
    swatch.style.backgroundColor = c.value;
    swatch.title = c.name;
    swatch.addEventListener('click', () => {
      container.querySelectorAll('.colour-swatch').forEach((s) => s.classList.remove('selected'));
      swatch.classList.add('selected');
      onChange(c.value);
    });
    container.appendChild(swatch);
  });
}

function renderColourFilters(habits) {
  const container = document.getElementById('colour-filters');
  container.innerHTML = '';
  const usedColours = [...new Set(habits.map((h) => h.colour))];

  usedColours.forEach((colour) => {
    const swatch = document.createElement('div');
    const info = COLOUR_PALETTE.find((c) => c.value === colour);
    swatch.className = 'colour-filter-swatch' +
      (activeFilters.colour === colour ? ' active' : '');
    swatch.style.backgroundColor = colour;
    swatch.title = info ? info.name : colour;
    swatch.addEventListener('click', () => {
      const newFilter = activeFilters.colour === colour ? null : colour;
      setActiveFilters({ colour: newFilter });
      renderAll();
    });
    container.appendChild(swatch);
  });
}

function renderSummary(habits) {
  const container = document.getElementById('summary-content');
  const totalCheckoffs = getTotalWeeklyCheckoffs(habits);
  const totalTarget = habits.reduce((sum, h) => sum + h.target, 0);
  const behindCount = habits.filter((h) => isBehindTarget(h)).length;

  container.innerHTML = `
    <div class="summary-card">
      <div class="label">Check-offs this week</div>
      <div class="value">${totalCheckoffs} / ${totalTarget}</div>
    </div>
    <div class="summary-card">
      <div class="label">Behind target</div>
      <div class="value">${behindCount}</div>
    </div>
  `;
}

function renderGrid(habits) {
  const gridEl = document.getElementById('habits-grid');
  const emptyState = document.getElementById('empty-state');
  const filteredEmptyState = document.getElementById('filtered-empty-state');
  const headerEl = document.getElementById('grid-header');
  const rowsEl = document.getElementById('habit-rows');

  if (habits.length === 0) {
    gridEl.style.display = 'none';
    emptyState.style.display = 'block';
    filteredEmptyState.style.display = 'none';
    return;
  }

  const filtered = getFilteredHabits(habits);

  if (filtered.length === 0) {
    gridEl.style.display = 'none';
    emptyState.style.display = 'none';
    filteredEmptyState.style.display = 'block';
    return;
  }

  gridEl.style.display = 'block';
  emptyState.style.display = 'none';
  filteredEmptyState.style.display = 'none';

  const days = getLastNDays(DAYS_TO_SHOW);
  const today = getTodayStr();

  const nameColWidth = '180px';
  const dayColWidth = '42px';
  const statsColWidth = '100px';
  const gridTemplate = `${nameColWidth} repeat(${DAYS_TO_SHOW}, ${dayColWidth}) ${statsColWidth}`;

  headerEl.style.gridTemplateColumns = gridTemplate;
  headerEl.innerHTML = '';

  const nameHeader = document.createElement('div');
  nameHeader.className = 'habit-name-header';
  nameHeader.textContent = 'Habit';
  headerEl.appendChild(nameHeader);

  days.forEach((day) => {
    const dayHeader = document.createElement('div');
    dayHeader.className = 'day-header' + (day === today ? ' today-header' : '');
    dayHeader.textContent = day === today ? 'Today' : formatDateShort(day);
    headerEl.appendChild(dayHeader);
  });

  const statsHeader = document.createElement('div');
  statsHeader.className = 'stats-header';
  statsHeader.textContent = 'Stats';
  headerEl.appendChild(statsHeader);

  rowsEl.innerHTML = '';

  filtered.forEach((habit) => {
    const row = document.createElement('div');
    row.className = 'habit-row';
    row.style.gridTemplateColumns = gridTemplate;

    const nameCell = document.createElement('div');
    nameCell.className = 'habit-name';
    nameCell.innerHTML = `
      <span class="habit-colour-dot" style="background-color: ${habit.colour}"></span>
      <span>${escapeHtml(habit.name)}</span>
      <span class="habit-actions">
        <button class="edit-btn" data-id="${habit.id}" title="Edit">✏️</button>
        <button class="delete-btn" data-id="${habit.id}" title="Delete">🗑️</button>
      </span>
    `;
    row.appendChild(nameCell);

    days.forEach((day) => {
      const cell = document.createElement('div');
      const isFuture = day > today;
      const isToday = day === today;
      cell.className = 'check-cell' +
        (isToday ? ' today-cell' : '') +
        (isFuture ? ' future-cell' : '');

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = !!habit.completions[day];
      cb.disabled = isFuture;
      cb.dataset.habitId = habit.id;
      cb.dataset.date = day;
      cb.style.accentColor = habit.colour;

      cell.appendChild(cb);
      row.appendChild(cell);
    });

    const statsCell = document.createElement('div');
    statsCell.className = 'habit-stats';
    const streak = getCurrentStreak(habit);
    const weeklyCount = getWeeklyCount(habit);
    const behind = isBehindTarget(habit);

    statsCell.innerHTML = `
      <span class="streak-badge">${streak}🔥</span>
      <span class="weekly-count">${weeklyCount}/${habit.target} this week</span>
      ${behind ? '<span class="behind-indicator">⚠ behind</span>' : ''}
    `;
    row.appendChild(statsCell);

    rowsEl.appendChild(row);
  });
}

function renderThemeToggle() {
  const theme = loadTheme();
  document.documentElement.setAttribute('data-theme', theme);
  const btn = document.getElementById('theme-toggle');
  btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

function renderAll() {
  const habits = loadHabits();
  renderSummary(habits);
  renderColourFilters(habits);
  renderGrid(habits);
  renderThemeToggle();
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
