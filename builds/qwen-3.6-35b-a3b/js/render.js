const Render = (() => {
  // Colour palette
  const COLOURS = [
    '#007aff', '#34c759', '#ff9500', '#ff3b30',
    '#af52de', '#ff2d55', '#5ac8fa', '#4cd964',
    '#ffcc00', '#8e8e93'
  ];

  function getColourPalette() {
    return COLOURS;
  }

  function renderColourPalette(containerId, selectedColour, onSelect) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    COLOURS.forEach(color => {
      const swatch = document.createElement('div');
      swatch.className = 'colour-swatch' + (color === selectedColour ? ' selected' : '');
      swatch.style.backgroundColor = color;
      swatch.dataset.colour = color;
      swatch.addEventListener('click', () => onSelect(color));
      container.appendChild(swatch);
    });
  }

  function renderAddForm(onSubmit) {
    const form = document.getElementById('add-habit-form');
    const nameInput = document.getElementById('habit-name');
    const targetInput = document.getElementById('habit-target');

    // Build colour palette for add form
    renderColourPalette('colour-palette', null, colour => {
      // Remove previous selection
      document.querySelectorAll('#colour-palette .colour-swatch').forEach(s => {
        s.classList.remove('selected');
      });
      // Mark selected
      const selected = document.querySelector(`#colour-palette .colour-swatch[data-colour="${colour}"]`);
      if (selected) selected.classList.add('selected');
      document.getElementById('colour-error').textContent = '';
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = nameInput.value.trim();
      const target = parseInt(targetInput.value, 10);
      const selectedSwatch = document.querySelector('#colour-palette .colour-swatch.selected');
      const colour = selectedSwatch ? selectedSwatch.dataset.colour : null;

      onSubmit(name, colour, target);
    });
  }

  function renderFilters(onColourFilter, onBehindFilter) {
    const colourFilterContainer = document.getElementById('colour-filter');
    const behindCheckbox = document.getElementById('behind-filter');

    // Colour filter swatches (with an "all" option)
    const allSwatch = document.createElement('div');
    allSwatch.className = 'colour-swatch selected';
    allSwatch.style.border = '2px solid var(--text-muted)';
    allSwatch.style.background = 'repeating-conic-gradient(#888 0% 25%, transparent 0% 50%) 50% / 8px 8px';
    allSwatch.title = 'All colours';
    allSwatch.addEventListener('click', () => {
      colourFilterContainer.querySelectorAll('.colour-swatch').forEach(s => s.classList.remove('selected'));
      allSwatch.classList.add('selected');
      onColourFilter(null);
    });
    colourFilterContainer.appendChild(allSwatch);

    COLOURS.forEach(color => {
      const swatch = document.createElement('div');
      swatch.className = 'colour-swatch';
      swatch.style.backgroundColor = color;
      swatch.dataset.colour = color;
      swatch.title = color;
      swatch.addEventListener('click', () => {
        colourFilterContainer.querySelectorAll('.colour-swatch').forEach(s => s.classList.remove('selected'));
        swatch.classList.add('selected');
        onColourFilter(color);
      });
      colourFilterContainer.appendChild(swatch);
    });

    behindCheckbox.addEventListener('change', () => {
      onBehindFilter(behindCheckbox.checked);
    });
  }

  function renderSummary(habits) {
    const summaryText = document.getElementById('summary-text');
    if (!habits || habits.length === 0) {
      summaryText.textContent = 'No habits yet. Add your first habit to see your weekly summary.';
      return;
    }

    let totalDone = 0;
    let totalTarget = 0;

    habits.forEach(habit => {
      const doneDates = new Set(habit.doneDates || []);
      const weeklyDone = Streak.weeklyCompletion(doneDates);
      totalDone += weeklyDone;
      totalTarget += habit.target;
    });

    summaryText.textContent = `Total check-offs this week: ${totalDone} / ${totalTarget} across ${habits.length} habit${habits.length !== 1 ? 's' : ''}.`;
  }

  function renderHabits(habits, onToggle, onEdit, onDelete) {
    const container = document.getElementById('habits-container');
    const emptyState = document.getElementById('empty-state');
    const habitsSection = document.getElementById('habits-section');
    const filtersSection = document.getElementById('filters-section');

    container.innerHTML = '';

    if (habits.length === 0) {
      container.classList.add('hidden');
      emptyState.classList.remove('hidden');
      habitsSection.classList.add('hidden');
      filtersSection.classList.add('hidden');
      return;
    }

    container.classList.remove('hidden');
    emptyState.classList.add('hidden');
    habitsSection.classList.remove('hidden');
    filtersSection.classList.remove('hidden');

    const dayLabels = Streak.getLast14Labels();
    const todayStr = Streak.todayStr();

    // Day headers
    const headersDiv = document.createElement('div');
    headersDiv.className = 'day-headers';
    headersDiv.style.marginRight = '200px'; // align with grid starting point
    headersDiv.style.minWidth = '476px';

    dayLabels.forEach(day => {
      const header = document.createElement('div');
      header.className = 'day-header' + (day.isToday ? ' today-header' : '');
      header.textContent = day.label;
      headersDiv.appendChild(header);
    });
    container.appendChild(headersDiv);

    // Habit rows
    habits.forEach(habit => {
      const row = document.createElement('div');
      row.className = 'habit-row';

      const doneDates = new Set(habit.doneDates || []);
      const streak = Streak.currentStreak(doneDates);
      const weeklyDone = Streak.weeklyCompletion(doneDates);

      // Habit info column
      const infoDiv = document.createElement('div');
      infoDiv.className = 'habit-info';

      const nameDiv = document.createElement('div');
      nameDiv.className = 'habit-name';
      const dot = document.createElement('span');
      dot.className = 'habit-dot';
      dot.style.backgroundColor = habit.colour;
      const nameSpan = document.createElement('span');
      nameSpan.textContent = habit.name;
      nameDiv.appendChild(dot);
      nameDiv.appendChild(nameSpan);

      const statsDiv = document.createElement('div');
      statsDiv.className = 'habit-stats';
      const parts = [];
      if (streak > 0) parts.push(`🔥 ${streak} day${streak !== 1 ? 's' : ''} streak`);
      parts.push(`${weeklyDone}/${habit.target} this week`);
      statsDiv.textContent = parts.join(' · ');

      infoDiv.appendChild(nameDiv);
      infoDiv.appendChild(statsDiv);

      // Grid cells
      const gridDiv = document.createElement('div');
      gridDiv.className = 'habit-grid';

      dayLabels.forEach(day => {
        const cell = document.createElement('div');
        cell.className = 'habit-cell';
        if (doneDates.has(day.date)) {
          cell.classList.add('done');
          const check = document.createElement('span');
          check.className = 'cell-check';
          check.textContent = '✓';
          cell.appendChild(check);
        }
        if (day.date === todayStr) {
          cell.classList.add('today');
        }
        // Future days cannot be toggled
        if (day.date > todayStr) {
          cell.classList.add('future');
        } else {
          cell.addEventListener('click', () => onToggle(habit.id, day.date));
        }
        gridDiv.appendChild(cell);
      });

      // Action buttons
      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'habit-actions';

      const editBtn = document.createElement('button');
      editBtn.className = 'btn btn-secondary';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => onEdit(habit));

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn btn-danger';
      deleteBtn.textContent = 'Delete';
      deleteBtn.addEventListener('click', () => onDelete(habit.id));

      actionsDiv.appendChild(editBtn);
      actionsDiv.appendChild(deleteBtn);

      row.appendChild(infoDiv);
      row.appendChild(gridDiv);
      row.appendChild(actionsDiv);

      container.appendChild(row);
    });
  }

  function updateThemeIcon(theme) {
    const icon = document.querySelector('.theme-icon');
    icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  return {
    getColourPalette,
    renderColourPalette,
    renderAddForm,
    renderFilters,
    renderSummary,
    renderHabits,
    updateThemeIcon
  };
})();
