const App = (() => {
  let habits = [];
  let selectedColour = null;
  let editSelectedColour = null;
  let activeColourFilter = null;
  let showBehindOnly = false;

  // Generate a unique ID
  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
  }

  // Validate habit name
  function validateName(name) {
    if (!name || name.trim().length === 0) {
      return 'Name is required.';
    }
    // Check for duplicates (case-insensitive)
    const lower = name.trim().toLowerCase();
    const duplicate = habits.find(h => h.name.toLowerCase() === lower);
    if (duplicate) {
      return 'A habit with this name already exists.';
    }
    return '';
  }

  // Validate target
  function validateTarget(target) {
    if (!Number.isInteger(target) || target < 1 || target > 7) {
      return 'Target must be an integer between 1 and 7.';
    }
    return '';
  }

  // Show error message in a specific element
  function showError(elementId, message) {
    const el = document.getElementById(elementId);
    if (el) el.textContent = message;
  }

  // Clear error
  function clearError(elementId) {
    const el = document.getElementById(elementId);
    if (el) el.textContent = '';
  }

  // Add habit
  function addHabit(name, colour, target) {
    const nameError = validateName(name);
    if (nameError) {
      showError('name-error', nameError);
      return;
    }

    if (!colour) {
      showError('colour-error', 'Please select a colour.');
      return;
    }

    const targetError = validateTarget(target);
    if (targetError) {
      showError('target-error', targetError);
      return;
    }

    const habit = {
      id: generateId(),
      name: name.trim(),
      colour: colour,
      target: target,
      doneDates: []
    };

    habits.push(habit);
    Storage.saveHabits(habits);
    refreshUI();

    // Reset form
    document.getElementById('habit-name').value = '';
    document.getElementById('habit-target').value = '5';
    selectedColour = null;
    document.querySelectorAll('#colour-palette .colour-swatch').forEach(s => s.classList.remove('selected'));
    clearError('colour-error');
    clearError('name-error');
    clearError('target-error');
  }

  // Toggle a habit's done status for a specific date
  function toggleDate(habitId, dateStr) {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    if (!habit.doneDates) {
      habit.doneDates = [];
    }

    const idx = habit.doneDates.indexOf(dateStr);
    if (idx >= 0) {
      habit.doneDates.splice(idx, 1);
    } else {
      habit.doneDates.push(dateStr);
    }

    Storage.saveHabits(habits);
    refreshUI();
  }

  // Open edit modal
  function openEditModal(habit) {
    document.getElementById('edit-habit-id').value = habit.id;
    document.getElementById('edit-habit-name').value = habit.name;
    document.getElementById('edit-habit-target').value = habit.target;
    editSelectedColour = habit.colour;

    // Render colour palette for edit form
    Render.renderColourPalette('edit-colour-palette', editSelectedColour, colour => {
      editSelectedColour = colour;
      document.querySelectorAll('#edit-colour-palette .colour-swatch').forEach(s => {
        s.classList.toggle('selected', s.dataset.colour === colour);
      });
      clearError('edit-colour-error');
    });

    clearError('edit-name-error');
    clearError('edit-colour-error');
    clearError('edit-target-error');

    document.getElementById('edit-modal').classList.remove('hidden');
  }

  // Save edited habit
  function saveEdit(habitId, name, colour, target) {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    // Validate: check name uniqueness against other habits
    const nameTrimmed = name.trim();
    const existingDuplicate = habits.find(h =>
      h.id !== habitId && h.name.toLowerCase() === nameTrimmed.toLowerCase()
    );

    if (!nameTrimmed) {
      showError('edit-name-error', 'Name is required.');
      return;
    }

    if (existingDuplicate) {
      showError('edit-name-error', 'A habit with this name already exists.');
      return;
    }

    if (!colour) {
      showError('edit-colour-error', 'Please select a colour.');
      return;
    }

    if (!Number.isInteger(target) || target < 1 || target > 7) {
      showError('edit-target-error', 'Target must be between 1 and 7.');
      return;
    }

    habit.name = nameTrimmed;
    habit.colour = colour;
    habit.target = target;

    Storage.saveHabits(habits);
    closeEditModal();
    refreshUI();
  }

  function closeEditModal() {
    document.getElementById('edit-modal').classList.add('hidden');
  }

  // Delete habit with confirmation
  function deleteHabit(habitId) {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    const overlay = document.createElement('div');
    overlay.className = 'confirm-overlay';

    const dialog = document.createElement('div');
    dialog.className = 'confirm-dialog';
    dialog.innerHTML = `
      <p>Are you sure you want to delete "<strong>${escapeHTML(habit.name)}</strong>"? This will remove all its history.</p>
      <div class="modal-actions">
        <button class="btn btn-secondary" id="confirm-no">Cancel</button>
        <button class="btn btn-danger" id="confirm-yes">Delete</button>
      </div>
    `;

    overlay.appendChild(dialog);
    document.body.appendChild(overlay);

    document.getElementById('confirm-no').addEventListener('click', () => {
      document.body.removeChild(overlay);
    });

    document.getElementById('confirm-yes').addEventListener('click', () => {
      habits = habits.filter(h => h.id !== habitId);
      Storage.saveHabits(habits);
      document.body.removeChild(overlay);
      refreshUI();
    });

    // Close on overlay click
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        document.body.removeChild(overlay);
      }
    });
  }

  // Apply filters and render
  function refreshUI() {
    const filtered = Filters.applyFilters(habits, activeColourFilter, showBehindOnly);
    Render.renderHabits(filtered, toggleDate, openEditModal, deleteHabit);
    Render.renderSummary(habits);
  }

  // Apply filters from UI state
  function applyFilters() {
    refreshUI();
  }

  // Toggle theme
  function toggleAppTheme() {
    const theme = Storage.toggleTheme();
    document.documentElement.setAttribute('data-theme', theme);
    Render.updateThemeIcon(theme);
  }

  // Escape HTML to prevent XSS
  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Initialize
  function init() {
    // Load theme
    const theme = Storage.getTheme();
    document.documentElement.setAttribute('data-theme', theme);
    Render.updateThemeIcon(theme);

    // Load habits
    habits = Storage.getHabits();

    // Render add form
    Render.renderAddForm(addHabit);

    // Render filters
    Render.renderFilters(onColourFilter, onBehindFilter);

    // Theme toggle
    document.getElementById('theme-toggle').addEventListener('click', toggleAppTheme);

    // Edit cancel
    document.getElementById('edit-cancel').addEventListener('click', closeEditModal);

    // Edit form submit
    document.getElementById('edit-habit-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const habitId = document.getElementById('edit-habit-id').value;
      const name = document.getElementById('edit-habit-name').value;
      const target = parseInt(document.getElementById('edit-habit-target').value, 10);
      saveEdit(habitId, name, editSelectedColour, target);
    });

    // Close modal on overlay click
    document.getElementById('edit-modal').addEventListener('click', (e) => {
      if (e.target.id === 'edit-modal') {
        closeEditModal();
      }
    });

    // Initial render
    refreshUI();
  }

  // Expose for event handlers
  function onColourFilter(colour) {
    activeColourFilter = colour;
    applyFilters();
  }

  function onBehindFilter(behind) {
    showBehindOnly = behind;
    applyFilters();
  }

  return {
    init,
    // Exposed for inline event handlers (via window)
    addHabit,
    toggleDate,
    deleteHabit,
    openEditModal,
    saveEdit
  };
})();

// Make App functions available globally for inline event handling
window.App = App;

// Start the app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', App.init);
} else {
  App.init();
}
