import { COLORS } from './constants.js';
import { logic } from './logic.js';

export const ui = {
  renderHabits(container, habits, onToggle, onEdit, onDelete, filters) {
    const { filterByColor, onlyBehind } = filters;
    const filteredHabits = logic.filterHabits(habits, { color: filterByColor, onlyBehind });

    if (filteredHabits.length === 0) {
      container.innerHTML = '';
      return;
    }

    container.innerHTML = '';
    
    const dates = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }

    filteredHabits.forEach(habit => {
      const habitRow = document.createElement('div');
      habitRow.className = 'habit-row';
      habitRow.style.borderLeft = `8px solid ${habit.color}`;

      const infoDiv = document.createElement('div');
      infoDiv.className = 'habit-info';
      
      const streak = logic.calculateStreak(habit.history);
      const weeklyCount = logic.getWeeklyCount(habit.history);
      
      infoDiv.innerHTML = `
        <div class="habit-name-row">
          <span class="habit-name">${habit.name}</span>
          <div class="habit-actions">
            <button class="edit-btn">Edit</button>
            <button class="delete-btn">Delete</button>
          </div>
        </div>
        <div class="habit-stats">
          <span>🔥 ${streak}</span>
          <span>📅 ${weeklyCount}/${habit.targetDaysPerWeek} this week</span>
        </div>
      `;

      infoDiv.querySelector('.edit-btn').onclick = () => onEdit(habit);
      infoDiv.querySelector('.delete-btn').onclick = () => onDelete(habit.id);

      const gridDiv = document.createElement('div');
      gridDiv.className = 'habit-grid';

      dates.forEach(dateStr => {
        const isToday = dateStr === new Date().toISOString().split('T')[0];
        const isFuture = new Date(dateStr) > new Date();
        const isDone = habit.history[dateStr];

        const cell = document.createElement('div');
        cell.className = `grid-cell ${isToday ? 'today' : ''} ${isDone ? 'done' : ''}`;
        cell.title = dateStr;

        if (!isFuture) {
          cell.onclick = () => onToggle(habit.id, dateStr);
        } else {
          cell.classList.add('future');
        }

        gridDiv.appendChild(cell);
      });

      habitRow.appendChild(infoDiv);
      habitRow.appendChild(gridDiv);
      container.appendChild(habitRow);
    });
  },

  renderSummary(container, habits) {
    const total = logic.getOverallSummary(habits);
    container.innerHTML = `
      <div class="summary-card">
        <strong>Weekly Summary:</strong> ${total} total check-offs across all habits
      </div>
    `;
  },

  renderFilters(container, colors, currentFilters, onFilterChange) {
    container.innerHTML = '';
    const filterDiv = document.createElement('div');
    filterDiv.className = 'filters-container';

    const colorSelect = document.createElement('select');
    colorSelect.id = 'filter-color';
    colorSelect.innerHTML = `<option value="">All Colours</option>` + 
      colors.map(c => `<option value="${c}" ${currentFilters.color === c ? 'selected' : ''}>${this._colorToEmoji(c)}</option>`).join('');
    
    colorSelect.onchange = (e) => onFilterChange({ ...currentFilters, color: e.target.value });

    const behindToggleLabel = document.createElement('label');
    behindToggleLabel.className = 'toggle-label';
    
    const behindCheckbox = document.createElement('input');
    behindCheckbox.type = 'checkbox';
    behindCheckbox.id = 'filter-behind';
    behindCheckbox.checked = currentFilters.onlyBehind;
    behindCheckbox.onchange = (e) => onFilterChange({ ...currentFilters, onlyBehind: e.target.checked });

    behindToggleLabel.appendChild(behindCheckbox);
    behindToggleLabel.appendChild(document.createTextNode(' Show only behind target'));

    filterDiv.appendChild(colorSelect);
    filterDiv.appendChild(behindToggleLabel);
    container.appendChild(filterDiv);
  },

  _colorToEmoji(hex) {
    const map = {
      '#ef4444': '🔴',
      '#f97316': '🟠',
      '#f59e0b': '🟡',
      '#10b981': '🟢',
      '#3b82f6': '🔵',
      '#8b5cf6': '🟣',
      '#ec4899': '💗',
    };
    return map[hex] || '🎨';
  },

  renderHabitModal(overlay, habit = null, onError = null) {
    const content = document.getElementById('modal-content');
    content.innerHTML = '';

    const title = document.createElement('h2');
    title.textContent = habit ? 'Edit Habit' : 'Add New Habit';
    content.appendChild(title);

    const form = document.createElement('form');
    form.id = 'habit-form';

    const nameInput = document.createElement('div');
    nameInput.className = 'form-group';
    nameInput.innerHTML = `
      <label for="habit-name">Name</label>
      <input type="text" id="habit-name" value="${habit ? habit.name : ''}" required>
    `;
    form.appendChild(nameInput);

    const targetInput = document.createElement('div');
    targetInput.className = 'form-group';
    targetInput.innerHTML = `
      <label for="habit-target">Target days per week (1-7)</label>
      <input type="number" id="habit-target" min="1" max="7" value="${habit ? habit.targetDaysPerWeek : 1}" required>
    `;
    form.appendChild(targetInput);

    const colorInput = document.createElement('div');
    colorInput.className = 'form-group';
    colorInput.innerHTML = `
      <label>Colour</label>
      <div class="color-palette">
        ${COLORS.map(c => `<div class="color-option ${habit && habit.color === c ? 'selected' : ''}" data-color="${c}" style="background-color: ${c}"></div>`).join('')}
      </div>
    `;
    form.appendChild(colorInput);

    const errorDiv = document.createElement('div');
    errorDiv.id = 'form-error';
    errorDiv.className = 'error-message hidden';
    form.appendChild(errorDiv);

    const actions = document.createElement('div');
    actions.className = 'form-actions';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.onclick = () => overlay.classList.add('hidden');
    actions.appendChild(cancelBtn);

    const saveBtn = document.createElement('button');
    saveBtn.type = 'submit';
    saveBtn.textContent = habit ? 'Save' : 'Add';
    actions.appendChild(saveBtn);

    form.appendChild(actions);
    content.appendChild(form);

    // Color selection logic
    let selectedColor = habit ? habit.color : COLORS[0];
    colorInput.querySelectorAll('.color-option').forEach(opt => {
      opt.onclick = () => {
        colorInput.querySelectorAll('.color-option').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        selectedColor = opt.dataset.color;
      };
    });

    form.onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById('habit-name').value.trim();
      const target = parseInt(document.getElementById('habit-target').value, 10);
      
      // We'll pass this back to the caller via a callback or just return values
      // But since this is a modular UI, let's use a promise-like or just return an object if we can.
      // Actually, the simplest for this architecture is to have the form return values.
      // But the caller needs to handle validation.
      
      // Let's use a custom event or a callback.
      form.dispatchEvent(new CustomEvent('habit-submit', { 
        detail: { name, target, color: selectedColor } 
      }));
    };

    overlay.classList.remove('hidden');

    return {
      form,
      errorDiv,
      getName: () => document.getElementById('habit-name').value.trim(),
      getTarget: () => parseInt(document.getElementById('habit-target').value, 10),
      getColor: () => selectedColor,
      setError: (msg) => {
        errorDiv.textContent = msg;
        errorDiv.classList.remove('hidden');
      }
    };
  }
};

