import { storage } from './storage.js';
import { logic } from './logic.js';
import { ui } from './ui.js';
import { COLORS } from './constants.js';

class App {
  constructor() {
    this.habits = storage.getHabits();
    this.filters = {
      color: '',
      onlyBehind: false
    };
    this.theme = storage.getTheme();
    this.editingHabitId = null;

    // DOM elements
    this.habitListContainer = document.getElementById('habit-list');
    this.emptyState = document.getElementById('empty-state');
    this.summarySection = document.getElementById('summary-section');
    this.filtersSection = document.getElementById('filters-section');
    this.modalOverlay = document.getElementById('modal-overlay');
    this.themeToggle = document.getElementById('theme-toggle');
    this.addHabitBtnMain = document.getElementById('add-habit-btn-main');

    this.init();
  }

  init() {
    document.body.setAttribute('data-theme', this.theme);

    this.themeToggle.addEventListener('click', () => this.toggleTheme());
    this.addHabitBtnMain.addEventListener('click', () => this.openAddModal());
    
    this.modalOverlay.addEventListener('habit-submit', (e) => this.handleHabitSubmit(e.detail));

    this.render();
  }

  toggleTheme() {
    this.theme = this.theme === 'light' ? 'dark' : 'light';
    document.body.setAttribute('data-theme', this.theme);
    storage.saveTheme(this.theme);
  }

  render() {
    if (this.habits.length === 0) {
      this.emptyState.classList.remove('hidden');
      this.habitListContainer.innerHTML = '';
      this.summarySection.innerHTML = '';
      this.filtersSection.innerHTML = '';
    } else {
      this.emptyState.classList.add('hidden');
      ui.renderSummary(this.summarySection, this.habits);
      ui.renderFilters(this.filtersSection, COLORS, this.filters, (newFilters) => {
        this.filters = newFilters;
        this.render();
      });
      ui.renderHabits(
        this.habitListContainer,
        this.habits,
        (id, date) => this.toggleHabit(id, date),
        (habit) => this.openEditModal(habit),
        (id) => this.deleteHabit(id),
        this.filters
      );
    }
  }

  openAddModal() {
    this.editingHabitId = null;
    ui.renderHabitModal(this.modalOverlay);
  }

  openEditModal(habit) {
    this.editingHabitId = habit.id;
    ui.renderHabitModal(this.modalOverlay, habit);
  }

  handleHabitSubmit(details) {
    let validation;
    if (this.editingHabitId) {
      // For edit, we don't want to reject if the name is the same as the current habit
      const currentHabit = this.habits.find(h => h.id === this.editingHabitId);
      // Temporarily remove current habit from check to allow same name
      const otherHabits = this.habits.filter(h => h.id !== this.editingHabitId);
      validation = logic.validateHabit(details.name, details.target, otherHabits);
    } else {
      validation = logic.validateHabit(details.name, details.target, this.habits);
    }

    if (!validation.valid) {
      // We need a way to access the error div from the modal
      // Since we don't have a direct reference to the modal helper, 
      // we'll search for it or use a better way.
      // For now, let's assume the modal has a way to show errors.
      // Let's find the error div in the DOM.
      const errorDiv = document.getElementById('form-error');
      if (errorDiv) {
        errorDiv.textContent = validation.error;
        errorDiv.classList.remove('hidden');
      }
      return;
    }

    if (this.editingHabitId) {
      const habit = this.habits.find(h => h.id === this.editingHabitId);
      habit.name = details.name;
      habit.targetDaysPerWeek = validation.target;
      habit.color = details.color;
    } else {
      const newHabit = {
        id: crypto.randomUUID(),
        name: details.name,
        targetDaysPerWeek: validation.target,
        color: details.color,
        history: {}
      };
      this.habits.push(newHabit);
    }

    storage.saveHabits(this.habits);
    this.editingHabitId = null;
    this.modalOverlay.classList.add('hidden');
    this.render();
  }

  toggleHabit(habitId, dateStr) {
    const habit = this.habits.find(h => h.id === habitId);
    if (habit) {
      if (habit.history[dateStr]) {
        delete habit.history[dateStr];
      } else {
        habit.history[dateStr] = true;
      }
      storage.saveHabits(this.habits);
      this.render();
    }
  }

  deleteHabit(habitId) {
    if (confirm('Are you sure you want to delete this habit? This will remove all its history.')) {
      this.habits = this.habits.filter(h => h.id !== habitId);
      storage.saveHabits(this.habits);
      this.render();
    }
  }
}

new App();
