document.addEventListener('DOMContentLoaded', () => {
  renderAll();
  initAddHabitForm();
  initThemeToggle();
  initGridClicks();
  initFilters();
  initEditModal();
  initDeleteModal();
});

function initAddHabitForm() {
  let selectedColour = COLOUR_PALETTE[0].value;
  renderColourPalette('colour-palette', selectedColour, (colour) => {
    selectedColour = colour;
  });

  const form = document.getElementById('add-habit-form');
  const errorEl = document.getElementById('add-habit-error');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    errorEl.textContent = '';

    const nameInput = document.getElementById('habit-name');
    const targetInput = document.getElementById('habit-target');
    const name = nameInput.value.trim();
    const target = parseInt(targetInput.value, 10);
    const habits = loadHabits();

    if (!name) {
      errorEl.textContent = 'Please enter a habit name.';
      nameInput.focus();
      return;
    }

    if (habits.some((h) => h.name.toLowerCase() === name.toLowerCase())) {
      errorEl.textContent = 'A habit with this name already exists.';
      nameInput.focus();
      return;
    }

    if (isNaN(target) || target < 1 || target > 7) {
      errorEl.textContent = 'Target must be between 1 and 7 days per week.';
      targetInput.focus();
      return;
    }

    habits.push(createHabit(name, selectedColour, target));
    saveHabits(habits);

    nameInput.value = '';
    targetInput.value = '1';
    renderAll();
  });
}

function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  btn.addEventListener('click', () => {
    const current = loadTheme();
    const next = current === 'dark' ? 'light' : 'dark';
    saveTheme(next);
    renderThemeToggle();
  });
}

function initGridClicks() {
  document.getElementById('habit-rows').addEventListener('click', (e) => {
    const cb = e.target.closest('.check-cell input[type="checkbox"]');
    if (!cb || cb.disabled) return;

    const habitId = cb.dataset.habitId;
    const dateStr = cb.dataset.date;
    const habits = loadHabits();
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;

    toggleCompletion(habit, dateStr);
    saveHabits(habits);
    renderAll();
  });

  document.getElementById('habit-rows').addEventListener('click', (e) => {
    const editBtn = e.target.closest('.edit-btn');
    if (editBtn) {
      openEditModal(editBtn.dataset.id);
      return;
    }

    const deleteBtn = e.target.closest('.delete-btn');
    if (deleteBtn) {
      openDeleteModal(deleteBtn.dataset.id);
    }
  });
}

function initFilters() {
  const behindCheckbox = document.getElementById('behind-target-filter');
  behindCheckbox.addEventListener('change', () => {
    setActiveFilters({ behindTarget: behindCheckbox.checked });
    renderAll();
  });
}

function initEditModal() {
  const modal = document.getElementById('edit-modal');
  const form = document.getElementById('edit-habit-form');
  const cancelBtn = document.getElementById('cancel-edit-btn');
  const errorEl = document.getElementById('edit-habit-error');

  cancelBtn.addEventListener('click', () => closeModal(modal));
  modal.querySelector('.modal-overlay').addEventListener('click', () => closeModal(modal));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    errorEl.textContent = '';

    const id = document.getElementById('edit-habit-id').value;
    const name = document.getElementById('edit-habit-name').value.trim();
    const colour = document.getElementById('edit-habit-colour').value;
    const target = parseInt(document.getElementById('edit-habit-target').value, 10);
    const habits = loadHabits();
    const habit = habits.find((h) => h.id === id);
    if (!habit) return;

    if (!name) {
      errorEl.textContent = 'Please enter a habit name.';
      return;
    }

    const duplicate = habits.find(
      (h) => h.id !== id && h.name.toLowerCase() === name.toLowerCase()
    );
    if (duplicate) {
      errorEl.textContent = 'A habit with this name already exists.';
      return;
    }

    if (isNaN(target) || target < 1 || target > 7) {
      errorEl.textContent = 'Target must be between 1 and 7 days per week.';
      return;
    }

    habit.name = name;
    habit.colour = colour;
    habit.target = target;
    saveHabits(habits);
    closeModal(modal);
    renderAll();
  });
}

function openEditModal(habitId) {
  const habits = loadHabits();
  const habit = habits.find((h) => h.id === habitId);
  if (!habit) return;

  document.getElementById('edit-habit-id').value = habit.id;
  document.getElementById('edit-habit-name').value = habit.name;
  document.getElementById('edit-habit-target').value = habit.target;
  document.getElementById('edit-habit-error').textContent = '';

  renderColourPalette('edit-colour-palette', habit.colour, (colour) => {
    document.getElementById('edit-habit-colour').value = colour;
  });
  document.getElementById('edit-habit-colour').value = habit.colour;

  const modal = document.getElementById('edit-modal');
  modal.classList.add('visible');
  document.getElementById('edit-habit-name').focus();
}

function initDeleteModal() {
  const modal = document.getElementById('delete-modal');
  const cancelBtn = document.getElementById('cancel-delete-btn');
  const confirmBtn = document.getElementById('confirm-delete-btn');

  cancelBtn.addEventListener('click', () => closeModal(modal));
  modal.querySelector('.modal-overlay').addEventListener('click', () => closeModal(modal));

  confirmBtn.addEventListener('click', () => {
    const habitId = modal.dataset.habitId;
    const habits = loadHabits().filter((h) => h.id !== habitId);
    saveHabits(habits);
    closeModal(modal);
    renderAll();
  });
}

function openDeleteModal(habitId) {
  const habits = loadHabits();
  const habit = habits.find((h) => h.id === habitId);
  if (!habit) return;

  document.getElementById('delete-message').textContent =
    `Are you sure you want to delete "${habit.name}"? This will also remove all its history.`;

  const modal = document.getElementById('delete-modal');
  modal.dataset.habitId = habitId;
  modal.classList.add('visible');
}

function closeModal(modal) {
  modal.classList.remove('visible');
}
